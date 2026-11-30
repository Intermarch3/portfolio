import { THEME_KEY } from "./motion";

/**
 * Inline script run in <head> before first paint:
 *  - applies the theme saved by the sun switches (no light flash on dark visits);
 *  - keeps the favicon on the site's theme. The icon links carry a
 *    prefers-color-scheme media query, so without JavaScript they follow the
 *    system; when the site's theme is set explicitly, the script turns on the
 *    matching links and turns off the others (only `media` changes: the hrefs
 *    stay as rendered so React keeps recognising the links).
 * Kept as a real function for readability; it is serialised into the page.
 */
function boot(storageKey: string) {
  const root = document.documentElement;
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === "light" || saved === "dark") root.dataset.theme = saved;
  } catch {
    // storage unavailable: follow the system theme
  }
  const syncFavicon = () => {
    const forced = root.dataset.theme;
    document.querySelectorAll<HTMLLinkElement>("link[data-favicon]").forEach((link) => {
      const own = link.dataset.favicon!;
      link.media = forced ? (forced === own ? "all" : "not all") : `(prefers-color-scheme: ${own})`;
    });
  };
  syncFavicon();
  // The links render after this script; catch them as soon as the head is parsed.
  document.addEventListener("DOMContentLoaded", syncFavicon);
  new MutationObserver(syncFavicon).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
}

export const themeScript = `(${boot.toString()})(${JSON.stringify(THEME_KEY)})`;
