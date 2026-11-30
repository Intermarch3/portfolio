import { pixelGlyph, type PixelGlyph } from "@/lib/pixels";

/** Small pixel-art ornament (sun, arrow, heart…), so it rotates cleanly and needs no pixel font. */
export function Pixel({ glyph, className }: { glyph: PixelGlyph; className?: string }) {
  const { width, height, path } = pixelGlyph(glyph);
  return (
    <svg
      className={className ? `pixel-glyph ${className}` : "pixel-glyph"}
      viewBox={`0 0 ${width} ${height}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      <path d={path} />
    </svg>
  );
}
