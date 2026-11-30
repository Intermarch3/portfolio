/**
 * Pixel-art glyphs (# = filled), drawn as one crisp SVG path each. Shared by
 * the <Pixel> component and the generated social images.
 */
export const GLYPHS = {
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
  // north-east arrow, for links that leave the site
  arrow: [
    "...#####",
    "......##",
    ".....#.#",
    "....#..#",
    "...#...#",
    "..#.....",
    ".#......",
    "#.......",
  ],
  heart: [
    ".##...##.",
    "####.####",
    "#########",
    "#########",
    ".#######.",
    "..#####..",
    "...###...",
    "....#....",
  ],
} as const;

export type PixelGlyph = keyof typeof GLYPHS;

/** SVG viewBox size and path data for a glyph: one 1×1 square per filled cell. */
export function pixelGlyph(glyph: PixelGlyph) {
  const rows = GLYPHS[glyph];
  let path = "";
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) if (row[x] === "#") path += `M${x} ${y}h1v1h-1z`;
  });
  return { width: rows[0].length, height: rows.length, path };
}
