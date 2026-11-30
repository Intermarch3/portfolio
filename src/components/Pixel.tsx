/**
 * Tiny pixel-art ornaments drawn as crisp SVG (one path per glyph), so they
 * rotate cleanly and do not depend on a licensed pixel font.
 */
const GLYPHS = {
  sun: [
    "......#......",
    "......#......",
    "..#.......#..",
    "...#.....#...",
    ".....###.....",
    "....#####....",
    "##..#####..##",
    "....#####....",
    ".....###.....",
    "...#.....#...",
    "..#.......#..",
    "......#......",
    "......#......",
  ],
  ring: [
    "......#......",
    "......#......",
    "..#.......#..",
    "...#.....#...",
    ".....###.....",
    "....#...#....",
    "##..#...#..##",
    "....#...#....",
    ".....###.....",
    "...#.....#...",
    "..#.......#..",
    "......#......",
    "......#......",
  ],
  sparkle: [
    "....#....",
    "....#....",
    "...###...",
    "..#####..",
    "#########",
    "..#####..",
    "...###...",
    "....#....",
    "....#....",
  ],
  block: [
    ".....##.....",
    "...##..##...",
    ".##......##.",
    "#.##....##.#",
    "#...####...#",
    "#....##....#",
    "#....##....#",
    "#....##....#",
    ".##..##..##.",
    "...####.##..",
    ".....##.....",
  ],
} as const;

export type PixelGlyph = keyof typeof GLYPHS;

export function Pixel({ glyph, className }: { glyph: PixelGlyph; className?: string }) {
  const rows = GLYPHS[glyph];
  let d = "";
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) if (row[x] === "#") d += `M${x} ${y}h1v1h-1z`;
  });
  return (
    <svg
      className={className ? `pixel-glyph ${className}` : "pixel-glyph"}
      viewBox={`0 0 ${rows[0].length} ${rows.length}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      <path d={d} />
    </svg>
  );
}
