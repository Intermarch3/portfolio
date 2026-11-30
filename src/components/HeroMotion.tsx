"use client";

import { useEffect } from "react";
import {
  bindSun,
  type Cleanup,
  ease,
  LENIS_READY,
  listen,
  prefersReducedMotion,
  rollText,
  sleep,
  turnSun,
} from "@/lib/motion";

/**
 * Hero behaviour:
 *  - intro: the name sits small and centred with the two notes under its
 *    ends, then everything slides (FLIP) to the final layout while the other
 *    lines rise from their masks;
 *  - suns: theme switches that turn half a revolution on hover and as the
 *    title opens;
 *  - pixel grid: the cell under the pointer flashes, leaving a short trail;
 *  - the hero fades out as the page scrolls over it;
 *  - notes: live Ethereum block height and Paris time.
 */

const GRID_COLUMNS = 20;
const INTRO_HOLD_MS = 1000;
const FLIP_MS = 1200;
const RPC_URL = "https://ethereum-rpc.publicnode.com";
const BLOCK_TIME_MS = 12_000;
// Starting point for the block estimate until (or if) the RPC answers.
const REFERENCE_BLOCK = { number: 26_525_645, time: 1_796_012_279_000 };

export function HeroMotion() {
  useEffect(() => {
    const hero = document.querySelector<HTMLElement>("[data-hero]");
    if (!hero) return;

    const reduced = prefersReducedMotion();
    // The page already loaded once in this tab (coming back from a post): skip the intro.
    const returning = document.documentElement.classList.contains("is-loaded");
    const suns = Array.from(hero.querySelectorAll<HTMLElement>("[data-sun]"));
    const grid = setupPixelGrid(hero);
    const notes = setupLiveNotes(hero);
    const cleanups: Cleanup[] = [...suns.map(bindSun), grid.cleanup, notes.cleanup, setupScrollFade(hero)];

    let cancelled = false;
    const start = async () => {
      if (!returning) {
        await Promise.race([document.fonts.ready, sleep(3000)]);
        await Promise.race([notes.firstSync, sleep(600)]);
      }
      if (cancelled) return;
      document.documentElement.classList.add("is-loaded");
      notes.start(!reduced);
      grid.build();

      // Coming back, arriving mid-page or asking for less motion: show it settled.
      if (returning || reduced || window.scrollY > window.innerHeight * 0.3 || location.hash) {
        hero.classList.add("is-done");
        hero.querySelectorAll(".line").forEach((line) => line.classList.add("is-in"));
        return;
      }
      await playIntro(hero, suns, () => cancelled);
    };
    start();

    return () => {
      cancelled = true;
      cleanups.forEach((cleanup) => cleanup());
    };
  }, []);

  return null;
}

/** Reveals masked lines, each one a little after the previous. */
function reveal(lines: Element[], delay: number, stagger: number) {
  lines.forEach((line, i) => {
    const inner = line.querySelector<HTMLElement>(".line__inner");
    if (inner) inner.style.transitionDelay = `${delay + i * stagger}ms`;
    line.classList.add("is-in");
  });
}

async function playIntro(hero: HTMLElement, suns: HTMLElement[], isCancelled: () => boolean) {
  const name = hero.querySelector<HTMLElement>('[data-flip="name"]')!;
  const left = hero.querySelector<HTMLElement>('[data-flip="left"]')!;
  const right = hero.querySelector<HTMLElement>('[data-flip="right"]')!;

  // First state: the notes sit right under the ends of the name.
  hero.classList.add("is-intro");
  const placeNotes = () => {
    const box = hero.getBoundingClientRect();
    const nameBox = name.getBoundingClientRect();
    const top = nameBox.bottom - parseFloat(getComputedStyle(name).paddingBottom) + 10 - box.top;
    left.style.setProperty("--x", `${nameBox.left + nameBox.width * 0.03 - box.left}px`);
    left.style.setProperty("--y", `${top}px`);
    const rightWidth = right.getBoundingClientRect().width;
    right.style.setProperty("--x", `${nameBox.right - nameBox.width * 0.02 - rightWidth - box.left}px`);
    right.style.setProperty("--y", `${top}px`);
  };
  placeNotes();
  const offResize = listen(window, "resize", placeNotes);
  reveal([name], 0, 0);
  reveal([...left.querySelectorAll(".line"), ...right.querySelectorAll(".line")], 150, 70);
  await sleep(INTRO_HOLD_MS);
  offResize();
  if (isCancelled()) return;

  // Then the title opens.
  reveal(Array.from(hero.querySelectorAll(".hero__rest")), 500, 70);
  reveal(Array.from(hero.querySelectorAll(".hero__nav .line")), 600, 70);
  window.setTimeout(() => suns.forEach(turnSun), 520);

  const targets = [name, left, right];
  const before = targets.map((el) => el.getBoundingClientRect());
  hero.classList.remove("is-intro");
  const after = targets.map((el) => el.getBoundingClientRect());
  targets.forEach((el, i) => {
    const dx = before[i].left - after[i].left;
    const dy = before[i].top - after[i].top;
    const scale = el === name ? before[i].width / after[i].width : 1;
    el.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${scale})` }, { transform: "none" }], {
      duration: FLIP_MS,
      easing: ease.inOut,
    });
  });
}

/** Square cells over the hero; the one under the pointer flashes (difference blend). */
function setupPixelGrid(hero: HTMLElement) {
  const grid = hero.querySelector<HTMLElement>("[data-grid]");
  const build = () => {
    if (!grid || getComputedStyle(grid).display === "none") return;
    const count = Math.ceil(grid.clientHeight / (window.innerWidth / GRID_COLUMNS)) * GRID_COLUMNS;
    if (grid.childElementCount !== count) {
      grid.replaceChildren(...Array.from({ length: count }, () => document.createElement("div")));
    }
  };

  let lastCell = -1;
  const flash = (event: PointerEvent) => {
    if (!grid?.childElementCount) return;
    const rect = grid.getBoundingClientRect();
    const size = rect.width / GRID_COLUMNS;
    const x = Math.floor((event.clientX - rect.left) / size);
    const y = Math.floor((event.clientY - rect.top) / size);
    const index = y * GRID_COLUMNS + x;
    if (index === lastCell || x < 0 || x >= GRID_COLUMNS || y < 0) return;
    lastCell = index;
    const cell = grid.children[index];
    if (!cell) return;
    cell.classList.remove("is-lit");
    void (cell as HTMLElement).offsetWidth; // restart the animation
    cell.classList.add("is-lit");
  };

  build();
  const offs = [
    listen(window, "resize", build, { passive: true }),
    listen(hero, "pointermove", flash),
    listen(hero, "pointerleave", () => (lastCell = -1)),
  ];
  return { build, cleanup: () => offs.forEach((off) => off()) };
}

/** The hero stays pinned while the lists scroll over it, fading out over half a screen. */
function setupScrollFade(hero: HTMLElement): Cleanup {
  const fade = (y: number) => {
    const opacity = Math.max(0, 1 - y / (window.innerHeight * 0.5));
    hero.style.opacity = String(opacity);
    hero.style.visibility = opacity === 0 ? "hidden" : "";
  };

  let off: Cleanup = () => {};
  const attach = () => {
    const lenis = window.lenis;
    if (lenis) {
      const onScroll = ({ scroll }: { scroll: number }) => fade(scroll);
      lenis.on("scroll", onScroll);
      off = () => lenis.off("scroll", onScroll);
      fade(lenis.scroll);
    } else {
      off = listen(window, "scroll", () => fade(window.scrollY), { passive: true });
      fade(window.scrollY);
    }
  };

  if (window.lenis || prefersReducedMotion()) {
    attach();
    return () => off();
  }
  const offReady = listen(window, LENIS_READY, attach, { once: true });
  return () => {
    offReady();
    off();
  };
}

/** Block height (estimated between RPC syncs) and Paris time, rolling like an odometer. */
function setupLiveNotes(hero: HTMLElement) {
  const blockEl = hero.querySelector<HTMLElement>("[data-block]");
  const clockEl = hero.querySelector<HTMLElement>("[data-clock]");
  const clock = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" });
  const formatBlock = (n: number) => n.toLocaleString("en-US").replace(/,/g, " ");

  let anchor = { ...REFERENCE_BLOCK };
  const currentBlock = () => anchor.number + Math.floor((Date.now() - anchor.time) / BLOCK_TIME_MS);

  const sync = async () => {
    try {
      const response = await fetch(RPC_URL, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_blockNumber", params: [] }),
        signal: AbortSignal.timeout(5000),
      });
      const { result } = (await response.json()) as { result?: string };
      const number = result ? parseInt(result, 16) : NaN;
      if (number > 0) anchor = { number, time: Date.now() };
    } catch {
      // Offline or rate-limited: keep estimating from the last anchor.
    }
  };

  const render = (animate: boolean) => {
    if (blockEl) rollText(blockEl, formatBlock(currentBlock()), animate);
    if (clockEl) rollText(clockEl, clock.format(new Date()), animate);
  };

  const timers: number[] = [];
  const start = (animate: boolean) => {
    render(false);
    timers.push(
      window.setInterval(() => !document.hidden && render(animate), 1000),
      window.setInterval(() => !document.hidden && sync(), 60_000),
    );
  };

  return { firstSync: sync(), start, cleanup: () => timers.forEach(clearInterval) };
}
