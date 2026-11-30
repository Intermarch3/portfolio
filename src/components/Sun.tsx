import { Pixel } from "./Pixel";

/**
 * Theme switch drawn as a pixel sun. Variant "a" shows the filled sun in light
 * mode and the outline in dark mode; "b" does the opposite, so a pair always
 * shows one of each. Behaviour comes from bindSun (src/lib/motion.ts).
 */
export function Sun({ variant = "a", className }: { variant?: "a" | "b"; className?: string }) {
  return (
    <button
      className={`sun sun--${variant}${className ? ` ${className}` : ""}`}
      type="button"
      data-sun
      aria-label="Switch between light and dark mode"
    >
      <Pixel glyph="sun" className="sun__filled" />
      <Pixel glyph="ring" className="sun__ring" />
    </button>
  );
}
