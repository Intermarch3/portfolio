"use client";

import { useEffect } from "react";
import { type Cleanup, listen, prefersReducedMotion } from "@/lib/motion";

/**
 * Behaviour for every [data-ledger] list on the page:
 *  - rows draw in (rule, then staggered cells) as they enter the viewport;
 *  - hover fills a row from the side the pointer came in, and leaves the same way;
 *  - clicking a row with a body opens it, one at a time;
 *  - lists with a [data-preview] get a floating image that trails the pointer.
 */
export function LedgerMotion() {
  useEffect(() => {
    const hover = matchMedia("(hover: hover)").matches;
    const cleanups: Cleanup[] = [revealOnScroll()];
    document.querySelectorAll<HTMLElement>("[data-ledger]").forEach((ledger) => {
      const items = Array.from(ledger.querySelectorAll<HTMLElement>("[data-item]"));
      cleanups.push(setupAccordion(items));
      if (hover) cleanups.push(...items.map(setupDirectionalHover), setupPreview(ledger, items));
    });
    return () => cleanups.forEach((cleanup) => cleanup());
  }, []);

  return null;
}

/** Images wait in data-src until their row is opened or previewed. */
function loadImages(root: Element) {
  root.querySelectorAll<HTMLImageElement>("img[data-src]").forEach((img) => {
    img.src = img.dataset.src!;
    img.removeAttribute("data-src");
  });
}

function revealOnScroll(): Cleanup {
  const onEnter: IntersectionObserverCallback = (entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("is-in");
      observer.unobserve(entry.target);
    }
  };
  // Rows wait until they are a little way into the screen…
  const rows = new IntersectionObserver(onEnter, { rootMargin: "0px 0px -10% 0px" });
  document.querySelectorAll("[data-item], .ledger__head").forEach((el) => rows.observe(el));
  // …but the footer sits at the very bottom of the page, so it appears as soon as it shows.
  const footer = new IntersectionObserver(onEnter);
  document.querySelectorAll("[data-reveal]").forEach((el) => footer.observe(el));
  return () => {
    rows.disconnect();
    footer.disconnect();
  };
}

// Matches the open/close transition of .item__body (0.5s), with a little slack.
const FOLLOW_MS = 600;
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

/**
 * Phones: glides an opening row to `targetTop` while the row above it
 * collapses. Every frame the scroll absorbs the height change, so the row
 * moves once, smoothly, instead of jumping and being corrected afterwards.
 * Touching or scrolling stops it.
 */
function followRow(row: HTMLElement, targetTop: number): Cleanup {
  const startTop = row.getBoundingClientRect().top;
  const scrollBy = (delta: number) => {
    const y = window.scrollY + delta;
    if (window.lenis) window.lenis.scrollTo(y, { immediate: true, force: true });
    else window.scrollTo(0, y);
  };
  if (prefersReducedMotion()) {
    // No transition to follow: the layout is already final.
    scrollBy(row.getBoundingClientRect().top - targetTop);
    return () => {};
  }

  const start = performance.now();
  let frame = 0;
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / FOLLOW_MS);
    const wanted = startTop + (targetTop - startTop) * easeOutCubic(t);
    const delta = row.getBoundingClientRect().top - wanted;
    if (Math.abs(delta) > 0.5) scrollBy(delta);
    frame = t < 1 ? requestAnimationFrame(step) : 0;
    if (!frame) stop();
  };
  const offs = (["wheel", "touchstart", "keydown"] as const).map((type) =>
    listen(window, type, () => stop(), { passive: true, once: true }),
  );
  const stop = () => {
    cancelAnimationFrame(frame);
    offs.forEach((off) => off());
  };
  frame = requestAnimationFrame(step);
  return stop;
}

function setupAccordion(items: HTMLElement[]): Cleanup {
  let open: HTMLElement | null = null;
  let stopFollowing: Cleanup = () => {};

  const setOpen = (item: HTMLElement, value: boolean) => {
    const body = item.querySelector<HTMLElement>("[data-body]")!;
    item.classList.toggle("is-open", value);
    item.querySelector("[data-row]")!.setAttribute("aria-expanded", String(value));
    body.toggleAttribute("inert", !value);
    if (value) loadImages(body);
  };

  const toggle = (item: HTMLElement) => {
    const opening = open !== item;
    if (open) setOpen(open, false);
    open = opening ? item : null;
    if (!opening) return;
    setOpen(item, true);
    // Phones only: bring the opened row to the top of the screen.
    if (window.innerWidth < 800) {
      stopFollowing();
      stopFollowing = followRow(item.querySelector<HTMLElement>("[data-row]")!, 24);
    }
  };

  // Rows without a body (blog posts, contact) are plain links.
  const offs = items
    .filter((item) => item.querySelector("[data-body]"))
    .map((item) => listen(item.querySelector<HTMLElement>("[data-row]")!, "click", () => toggle(item)));
  return () => {
    stopFollowing();
    offs.forEach((off) => off());
  };
}

function setupDirectionalHover(item: HTMLElement): Cleanup {
  const row = item.querySelector<HTMLElement>("[data-row]")!;
  const side = (event: MouseEvent) => {
    const rect = row.getBoundingClientRect();
    return event.clientY < rect.top + rect.height / 2 ? "-100%" : "100%";
  };
  const offEnter = listen(row, "mouseenter", (event) => {
    row.classList.remove("is-leaving");
    row.style.setProperty("--from", side(event));
    void row.offsetWidth; // start the fill from the new side
    row.classList.add("is-hovering");
  });
  const offLeave = listen(row, "mouseleave", (event) => {
    row.classList.remove("is-hovering");
    row.classList.add("is-leaving");
    row.style.setProperty("--from", side(event));
  });
  return () => {
    offEnter();
    offLeave();
  };
}

function setupPreview(ledger: HTMLElement, items: HTMLElement[]): Cleanup {
  const preview = ledger.querySelector<HTMLElement>("[data-preview]");
  const track = ledger.querySelector<HTMLElement>("[data-preview-track]");
  const rows = ledger.querySelector<HTMLElement>("[data-rows]");
  if (!preview || !track || !rows) return () => {};

  // The frame eases towards the pointer.
  const position = { x: 0, y: 0 };
  const target = { x: 0, y: 0 };
  let frame = 0;
  let visible = false;
  let loaded = false;

  const step = () => {
    position.x += (target.x - position.x) * 0.16;
    position.y += (target.y - position.y) * 0.16;
    preview.style.transform = `translate3d(${position.x}px, ${position.y}px, 0)`;
    const moving = Math.abs(target.x - position.x) + Math.abs(target.y - position.y) > 0.3;
    frame = visible || moving ? requestAnimationFrame(step) : 0;
  };
  const run = () => {
    if (!frame) frame = requestAnimationFrame(step);
  };

  const show = (index: number, event: MouseEvent) => {
    if (!loaded) {
      loadImages(preview);
      loaded = true;
    }
    if (!visible) {
      position.x = target.x = event.clientX;
      position.y = target.y = event.clientY;
    }
    visible = true;
    track.style.transform = `translateY(${-index * 100}%)`;
    preview.classList.add("is-visible");
  };
  const hide = () => {
    visible = false;
    preview.classList.remove("is-visible");
  };

  // Only closed rows show it: over an opened item it would cover the text being read.
  const offs = [
    listen(rows, "mousemove", (event) => {
      target.x = event.clientX;
      target.y = event.clientY;
      const row = (event.target as Element).closest("[data-row]");
      const index = row ? items.findIndex((item) => item.contains(row)) : -1;
      if (index >= 0 && !items[index].classList.contains("is-open")) show(index, event);
      else hide();
      run();
    }),
    listen(rows, "mouseleave", hide),
  ];
  return () => {
    offs.forEach((off) => off());
    cancelAnimationFrame(frame);
  };
}
