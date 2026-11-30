"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { isPlainClick, LENIS_READY, listen, prefersReducedMotion } from "@/lib/motion";

/**
 * Lenis smooth scrolling (off when the visitor prefers reduced motion), and
 * in-page anchors: they scroll to the target, honouring scroll-margin-top, and
 * update the hash in place. A native fragment jump would push history entries
 * the app router cannot restore, which breaks the back button.
 */
export function SmoothScroll() {
  useEffect(() => {
    const reduced = prefersReducedMotion();
    const lenis = reduced ? null : new Lenis({ autoRaf: true, lerp: 0.1 });
    if (lenis) {
      window.lenis = lenis;
      window.dispatchEvent(new Event(LENIS_READY));
    }

    const offClick = listen(document, "click", (event) => {
      if (!isPlainClick(event)) return;
      const link = (event.target as Element | null)?.closest<HTMLAnchorElement>("a[href*='#']");
      if (!link || (link.target && link.target !== "_self")) return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return;

      const id = decodeURIComponent(url.hash.slice(1));
      const target = id === "top" ? null : document.getElementById(id);
      if (id !== "top" && !target) return;
      event.preventDefault();

      const behavior = reduced ? "auto" : "smooth";
      if (lenis) {
        const margin = target ? parseFloat(getComputedStyle(target).scrollMarginTop) || 0 : 0;
        lenis.scrollTo(target ?? 0, { offset: -margin });
      } else if (target) target.scrollIntoView({ behavior });
      else window.scrollTo({ top: 0, behavior });
      history.replaceState(history.state, "", id === "top" ? location.pathname + location.search : url.hash);
    });

    return () => {
      offClick();
      lenis?.destroy();
      if (window.lenis === lenis) delete window.lenis;
    };
  }, []);

  return null;
}
