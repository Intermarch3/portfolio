import fs from "node:fs";
import path from "node:path";

/**
 * The site is designed for Pangram Pangram typefaces, which are licensed and
 * therefore not committed: drop the files (trial or purchased) into
 * public/fonts/pp/ (git-ignored) and this emits @font-face rules for
 * whatever it finds. Without them the page falls back to free
 * look-alikes (Instrument Serif, Geist, Geist Mono); the pixel word simply
 * stays in the serif until PP Mondwest is present.
 */
const FAMILIES = [
  { family: "PP Editorial New", className: "pp-editorial", match: /editorial[\s_-]*new/i },
  { family: "Neue Montreal", className: "pp-montreal", match: /neue[\s_-]*montreal/i },
  { family: "PP Supply Mono", className: "pp-supply", match: /supply[\s_-]*mono/i },
  { family: "PP Mondwest", className: "pp-mondwest", match: /mondwest/i },
];

const WEIGHTS: [RegExp, number][] = [
  [/thin|hairline/i, 100],
  [/ultra[\s_-]*light|extra[\s_-]*light/i, 200],
  [/light/i, 300],
  [/medium/i, 500],
  [/semi[\s_-]*bold/i, 600],
  [/ultra[\s_-]*bold|extra[\s_-]*bold/i, 800],
  [/bold/i, 700],
  [/black|heavy/i, 900],
];

const FORMATS: Record<string, string> = { ".woff2": "woff2", ".woff": "woff", ".otf": "opentype", ".ttf": "truetype" };
const PRIORITY = [".woff2", ".woff", ".otf", ".ttf"];

export function ppFontFaces(): { css: string; classes: string[] } {
  const dir = path.join(process.cwd(), "public", "fonts", "pp");
  let files: string[] = [];
  try {
    files = fs.readdirSync(dir).filter((file) => path.extname(file).toLowerCase() in FORMATS);
  } catch {
    return { css: "", classes: [] };
  }
  const faces = new Map<string, { family: string; weight: number; style: string; file: string }>();
  for (const file of files) {
    const family = FAMILIES.find((f) => f.match.test(file));
    if (!family) continue;
    const stem = path.basename(file, path.extname(file));
    const style = /italic/i.test(stem) ? "italic" : "normal";
    const weight = WEIGHTS.find(([pattern]) => pattern.test(stem.replace(/italic/i, "")))?.[1] ?? 400;
    const key = `${family.family}|${weight}|${style}`;
    const existing = faces.get(key);
    const rank = (f: string) => PRIORITY.indexOf(path.extname(f).toLowerCase());
    if (!existing || rank(file) < rank(existing.file)) faces.set(key, { family: family.family, weight, style, file });
  }
  const css = Array.from(faces.values())
    .map(
      ({ family, weight, style, file }) =>
        `@font-face{font-family:"${family}";src:url("/fonts/pp/${encodeURIComponent(file)}") format("${FORMATS[path.extname(file).toLowerCase()]}");font-weight:${weight};font-style:${style};font-display:swap}`,
    )
    .join("\n");
  // e.g. "has-pp-mondwest": lets CSS switch to the pixel face only when it is really there.
  const present = new Set(Array.from(faces.values(), (face) => face.family));
  const classes = FAMILIES.filter((f) => present.has(f.family)).map((f) => `has-${f.className}`);
  return { css, classes };
}
