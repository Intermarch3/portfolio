"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { ease, isPlainClick, PAGE_REVEAL, prefersReducedMotion } from "@/lib/motion";

/**
 * Curtain transition between the index and the posts, for links marked
 * data-transition (same-page anchors are left to SmoothScroll).
 *
 * Forward (opening a post): the clicked row's fill grows until it covers the
 * screen, the post mounts underneath, then the curtain lifts upwards.
 * Back (data-transition="back"): the curtain drops from the top, the index
 * comes back where it was left (links with data-return) or at the link's
 * hash, and the curtain falls away.
 *
 * While it runs, <html> carries data-curtain; pages wait for PAGE_REVEAL to
 * start their own entrance.
 */

type Direction = "forward" | "back";
type Pending = { direction: Direction; scrollTo: () => number; timeout: number };

const COVER_MS = 750;
const REVEAL_MS = 950;
// If the destination never renders, uncover anyway rather than leave a black screen.
const GIVE_UP_MS = 8000;
const HASH_OFFSET = 32;
const FULL = "inset(0 0 0 0)";

// Module state: it outlives the pages, which unmount on every navigation.
let origin: { path: string; y: number; inHistory: boolean } | null = null;
let pending: Pending | null = null;
let running = false;
let lastPath: string | null = null;

const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

function hashTop(hash: string) {
  const target = hash && hash !== "#top" ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
  return target ? target.getBoundingClientRect().top + window.scrollY - HASH_OFFSET : 0;
}

function jumpTo(y: number) {
  const lenis = window.lenis;
  if (!lenis) return window.scrollTo(0, y);
  lenis.start();
  lenis.resize(); // the new page has a different height
  lenis.scrollTo(y, { immediate: true, force: true });
}

/** Clip-path inset that matches an element's box, relative to the full-screen curtain. */
function insetOf(el: Element, curtain: HTMLElement) {
  const r = el.getBoundingClientRect();
  const box = curtain.getBoundingClientRect();
  const px = (n: number) => `${Math.max(0, n)}px`;
  return `inset(${px(r.top)} ${px(box.width - r.right)} ${px(box.height - r.bottom)} ${px(r.left)})`;
}

export function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const curtainRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const curtain = curtainRef.current!;

    const cover = async (from: string) => {
      if (prefersReducedMotion()) return; // no curtain, the page simply changes
      curtain.getAnimations().forEach((animation) => animation.cancel());
      curtain.style.clipPath = FULL;
      await curtain
        .animate([{ clipPath: from }, { clipPath: FULL }], { duration: COVER_MS, easing: ease.inOut })
        .finished.catch(() => undefined);
    };

    const navigate = async (url: URL, link: HTMLAnchorElement) => {
      running = true;
      const direction: Direction = link.dataset.transition === "back" ? "back" : "forward";
      const returning = direction === "back" && origin?.path === url.pathname;
      const savedY = returning && link.hasAttribute("data-return") ? origin!.y : null;
      if (direction === "forward") {
        // router.back() can only restore an entry the app router created.
        const state = window.history.state as { __NA?: boolean } | null;
        origin = { path: location.pathname, y: window.scrollY, inHistory: !!state?.__NA };
      }

      window.lenis?.stop();
      document.documentElement.dataset.curtain = "cover";
      await cover(direction === "forward" ? insetOf(link, curtain) : "inset(0 0 100% 0)");

      pending = {
        direction,
        scrollTo: () => savedY ?? hashTop(url.hash),
        timeout: window.setTimeout(reveal, GIVE_UP_MS),
      };
      if (returning && origin?.inHistory) router.back();
      else router.push(url.pathname + url.search + url.hash, { scroll: false });
    };

    const onClick = (event: MouseEvent) => {
      if (!isPlainClick(event)) return;
      const link = (event.target as Element | null)?.closest<HTMLAnchorElement>("a[data-transition]");
      if (!link || (link.target && link.target !== "_self")) return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      event.preventDefault();
      event.stopPropagation();
      if (!running) navigate(url, link);
    };

    // Capture phase, so it runs before next/link's own navigation.
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  // The destination has rendered.
  useEffect(() => {
    const previous = lastPath;
    lastPath = pathname;
    if (pending) {
      reveal();
      return;
    }
    if (previous === null || previous === pathname) return;
    // Browser back/forward: the index returns to where it was left, a post opens at the top.
    const y = origin && pathname === origin.path ? origin.y : 0;
    nextFrame().then(() => jumpTo(y));
  }, [pathname]);

  // Warm up the routes this page links to.
  useEffect(() => {
    document.querySelectorAll<HTMLAnchorElement>("a[data-transition]").forEach((link) => {
      const url = new URL(link.href, location.href);
      if (url.origin === location.origin && url.pathname !== location.pathname) router.prefetch(url.pathname);
    });
  }, [pathname, router]);

  return <div className="curtain" ref={curtainRef} aria-hidden="true" />;
}

async function reveal() {
  const job = pending;
  pending = null;
  if (!job) return;
  clearTimeout(job.timeout);
  const html = document.documentElement;
  const curtain = document.querySelector<HTMLElement>(".curtain");

  // Let the new page lay out before measuring where to scroll.
  await nextFrame();
  await nextFrame();
  jumpTo(Math.max(0, job.scrollTo()));

  html.dataset.curtain = "reveal";
  window.dispatchEvent(new CustomEvent(PAGE_REVEAL, { detail: { direction: job.direction } }));

  if (curtain?.style.clipPath) {
    const away = job.direction === "forward" ? "inset(0 0 100% 0)" : "inset(100% 0 0 0)";
    const lift = curtain.animate([{ clipPath: FULL }, { clipPath: away }], {
      duration: REVEAL_MS,
      easing: ease.inOut,
      fill: "forwards",
    });
    await lift.finished.catch(() => undefined);
    curtain.style.clipPath = "";
    lift.cancel();
  }
  delete html.dataset.curtain;
  running = false;
}
