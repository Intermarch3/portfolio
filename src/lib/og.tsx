import { readFile } from "node:fs/promises";
import path from "node:path";
import { pixelGlyph, type PixelGlyph } from "./pixels";

/**
 * Shared pieces of the social preview images (app/opengraph-image.tsx and
 * app/blog/[slug]/opengraph-image.tsx): same paper, ink and type as the site.
 * The image renderer only reads TTF/OTF, so TTF copies of the site's fonts
 * live in src/assets/fonts/.
 */

export const ogSize = { width: 1200, height: 630 };

export const ogColors = { paper: "#ebebeb", ink: "#111111", muted: "#7d7d7d", rule: "#b0b0b0" };

const font = (file: string) => readFile(path.join(process.cwd(), "src/assets/fonts", file));

export async function ogFonts() {
  const [serif, sans, mono, script] = await Promise.all([
    font("InstrumentSerif-Regular.ttf"),
    font("Geist-Regular.ttf"),
    font("GeistMono-Regular.ttf"),
    font("GreatVibes-Regular.ttf"),
  ]);
  return [
    { name: "Serif", data: serif, weight: 400 as const, style: "normal" as const },
    { name: "Sans", data: sans, weight: 400 as const, style: "normal" as const },
    { name: "Mono", data: mono, weight: 400 as const, style: "normal" as const },
    { name: "Script", data: script, weight: 400 as const, style: "normal" as const },
  ];
}

/** A pixel glyph as an <img>, `size` px tall. */
export function OgPixel({ glyph, size }: { glyph: PixelGlyph; size: number }) {
  const { width, height, path: d } = pixelGlyph(glyph);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges"><path fill="${ogColors.ink}" d="${d}"/></svg>`;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      alt=""
      src={`data:image/svg+xml;utf8,${encodeURIComponent(svg)}`}
      width={(size * width) / height}
      height={size}
    />
  );
}

/** Small uppercase monospace label, like the list headers on the site. */
export function OgLabel({ children, color = ogColors.ink }: { children: React.ReactNode; color?: string }) {
  return (
    <div style={{ display: "flex", fontFamily: "Mono", fontSize: 18, letterSpacing: "0.02em", textTransform: "uppercase", color }}>
      {children}
    </div>
  );
}
