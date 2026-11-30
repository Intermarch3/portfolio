"use client";

import { useEffect } from "react";
import { bindSun, type Cleanup, listen, PAGE_REVEAL, sleep, turnSun } from "@/lib/motion";

/**
 * Post page behaviour: the entrance (when the curtain lifts, or once fonts
 * are ready on a direct visit), the contents list that follows the reading
 * position (its links are plain anchors, scrolled by SmoothScroll), copy
 * buttons on code blocks, and the theme sun.
 */
export function PostMotion() {
  useEffect(() => {
    const post = document.querySelector<HTMLElement>("[data-post]");
    if (!post) return;
    const sun = post.querySelector<HTMLElement>("[data-sun]");
    const cleanups: Cleanup[] = [setupContents(post), setupCopyButtons(post)];
    if (sun) cleanups.push(bindSun(sun));

    let cancelled = false;
    const enter = () => {
      if (cancelled) return;
      document.documentElement.classList.add("is-loaded");
      post.classList.add("is-in");
      post.querySelectorAll(".post__head .line, .post__bar .line, [data-meta]").forEach((el) => el.classList.add("is-in"));
      if (sun) window.setTimeout(() => turnSun(sun), 400);
      post.querySelector<HTMLElement>("[data-post-title]")?.focus({ preventScroll: true });
    };
    if (document.documentElement.dataset.curtain) cleanups.push(listen(window, PAGE_REVEAL, enter, { once: true }));
    else Promise.race([document.fonts.ready, sleep(3000)]).then(enter);

    return () => {
      cancelled = true;
      cleanups.forEach((cleanup) => cleanup());
    };
  }, []);

  return null;
}

/** Marks the section being read: the last heading above 30% of the viewport. */
function setupContents(post: HTMLElement): Cleanup {
  const links = Array.from(post.querySelectorAll<HTMLAnchorElement>("[data-toc] a[data-toc-link]"));
  if (!links.length) return () => {};
  const headings = links.map((link) => document.getElementById(decodeURIComponent(link.hash.slice(1))));

  let active = -2;
  const update = () => {
    const readingLine = window.innerHeight * 0.3;
    const current = headings.findLastIndex((heading) => !!heading && heading.getBoundingClientRect().top <= readingLine);
    if (current === active) return;
    active = current;
    links.forEach((link, i) => {
      link.classList.toggle("is-active", i === active);
      if (i === active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  };

  update();
  const offs = [listen(window, "scroll", update, { passive: true }), listen(window, "resize", update)];
  return () => offs.forEach((off) => off());
}

function setupCopyButtons(post: HTMLElement): Cleanup {
  const prose = post.querySelector<HTMLElement>("[data-prose]");
  if (!prose) return () => {};
  return listen(prose, "click", async (event) => {
    const button = (event.target as Element).closest<HTMLButtonElement>("[data-copy]");
    const code = button?.closest("[data-code]")?.querySelector("pre");
    if (!button || !code) return;
    try {
      await navigator.clipboard.writeText(code.textContent ?? "");
      button.textContent = "Copied";
    } catch {
      button.textContent = "Select and copy";
    }
    window.setTimeout(() => (button.textContent = "Copy"), 1600);
  });
}
