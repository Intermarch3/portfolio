import type Lenis from "lenis";

/** Client-side helpers shared by the animated components. */

declare global {
  interface Window {
    lenis?: Lenis;
  }
  interface WindowEventMap {
    "lenis:ready": Event;
    "page:reveal": CustomEvent<{ direction: "forward" | "back" }>;
  }
}

export const ease = {
  out: "cubic-bezier(.16, 1, .3, 1)",
  inOut: "cubic-bezier(.7, 0, .13, 1)",
};

/** Fired on window once Lenis is running. */
export const LENIS_READY = "lenis:ready";
/** Fired on window when a page transition starts uncovering the new page. */
export const PAGE_REVEAL = "page:reveal";

export const THEME_KEY = "theme";

export type Cleanup = () => void;

export const sleep = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

export const prefersReducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** addEventListener that hands back its own removal. */
export function listen<K extends keyof WindowEventMap>(
  target: Window,
  type: K,
  handler: (event: WindowEventMap[K]) => void,
  options?: AddEventListenerOptions,
): Cleanup;
export function listen<K extends keyof DocumentEventMap>(
  target: Document,
  type: K,
  handler: (event: DocumentEventMap[K]) => void,
  options?: AddEventListenerOptions,
): Cleanup;
export function listen<K extends keyof HTMLElementEventMap>(
  target: HTMLElement,
  type: K,
  handler: (event: HTMLElementEventMap[K]) => void,
  options?: AddEventListenerOptions,
): Cleanup;
export function listen(target: EventTarget, type: string, handler: (event: never) => void, options?: AddEventListenerOptions) {
  const fn = handler as EventListener;
  target.addEventListener(type, fn, options);
  return () => target.removeEventListener(type, fn, options);
}

/** Plain left click, without a modifier that asks for a new tab or window. */
export const isPlainClick = (event: MouseEvent) =>
  !event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

/* ------------------------------------------------------------------ theme */

export function currentTheme(): "light" | "dark" {
  const set = document.documentElement.dataset.theme;
  if (set === "light" || set === "dark") return set;
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function toggleTheme() {
  const next = currentTheme() === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    // Storage can be unavailable (private mode); the theme still applies for this visit.
  }
}

/** The sun buttons turn half a revolution on hover and switch the theme on click. */
export function turnSun(sun: HTMLElement) {
  const turns = Number(sun.dataset.turns ?? 0) + 1;
  sun.dataset.turns = String(turns);
  sun.style.rotate = `${turns * 180}deg`;
}

export function bindSun(sun: HTMLElement): Cleanup {
  const offEnter = listen(sun, "pointerenter", () => {
    if (matchMedia("(hover: hover)").matches) turnSun(sun);
  });
  const offClick = listen(sun, "click", toggleTheme);
  return () => {
    offEnter();
    offClick();
  };
}

/* --------------------------------------------------------------- odometer */

/**
 * Odometer-style text: each character lives in its own clipped slot and
 * changed characters roll up, rightmost first.
 */
export function rollText(el: HTMLElement, text: string, animate: boolean) {
  const chars = Array.from(text);
  if (!el.dataset.rolling) {
    el.dataset.rolling = "1";
    el.textContent = "";
  }
  el.setAttribute("aria-label", text);

  while (el.children.length < chars.length) {
    const slot = document.createElement("span");
    slot.className = "ticker__slot";
    slot.setAttribute("aria-hidden", "true");
    slot.appendChild(document.createElement("span"));
    el.appendChild(slot);
  }
  while (el.children.length > chars.length) el.lastElementChild?.remove();

  chars.forEach((char, i) => {
    const slot = el.children[i] as HTMLElement;
    const current = slot.lastElementChild as HTMLElement;
    if (current.textContent === char) return;
    if (!animate || !current.textContent) {
      current.textContent = char;
      return;
    }
    const next = document.createElement("span");
    next.textContent = char;
    slot.appendChild(next);
    const timing = { duration: 650, delay: (chars.length - 1 - i) * 45, easing: ease.out };
    current
      .animate([{ transform: "translateY(0)" }, { transform: "translateY(-105%)" }], { ...timing, fill: "forwards" })
      .finished.catch(() => undefined)
      .then(() => current.remove());
    next.animate([{ transform: "translateY(105%)" }, { transform: "translateY(0)" }], { ...timing, fill: "backwards" });
  });
}
