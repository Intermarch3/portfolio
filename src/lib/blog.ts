import fs from "node:fs";
import path from "node:path";
import { cache } from "react";
import YAML from "yaml";
import { renderMarkdown, type Heading } from "./markdown";

/**
 * A post is a folder in public/blog/ holding a README.md (and its images).
 * The folder name is the URL: public/blog/hello-world/README.md → /blog/hello-world.
 *
 * The README starts with a small header read for the list:
 *
 *   ---
 *   title: Hello world
 *   date: 2026-11-30
 *   tag: Notes
 *   summary: Optional, used for the page description.
 *   draft: true        # optional, hides the post from production builds
 *   ---
 */

const ROOT = path.join(process.cwd(), "public", "blog");
const README = /^(readme|index)\.md$/i;
const FRONT_MATTER = /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/;
const WORDS_PER_MINUTE = 200;

export type PostMeta = {
  slug: string;
  title: string;
  /** ISO day, e.g. 2026-11-30 */
  date: string;
  dateLong: string;
  dateShort: string;
  tag: string;
  summary?: string;
  readingTime: number;
  /** Position in publishing order, 1 = oldest. */
  number: number;
  total: number;
};

export type Post = PostMeta & { html: string; headings: Heading[] };

const longDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const shortDate = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });

/** A trimmed, non-empty string from a front-matter value, if it holds one. */
const field = (value: unknown) =>
  typeof value === "string" || typeof value === "number" ? String(value).trim() || undefined : undefined;

function readSource(slug: string): { raw: string; modified: Date } | null {
  try {
    const name = fs.readdirSync(path.join(ROOT, slug)).find((entry) => README.test(entry));
    if (!name) return null;
    return {
      raw: fs.readFileSync(path.join(ROOT, slug, name), "utf8"),
      modified: fs.statSync(path.join(ROOT, slug, name)).mtime,
    };
  } catch {
    return null;
  }
}

function splitFrontMatter(raw: string) {
  const match = raw.match(FRONT_MATTER);
  if (!match) return { data: {} as Record<string, unknown>, body: raw };
  const data = YAML.parse(match[1]);
  return { data: (data && typeof data === "object" ? data : {}) as Record<string, unknown>, body: raw.slice(match[0].length) };
}

function countWords(markdown: string) {
  return markdown
    .replace(/<[^>]+>/g, " ")
    .replace(/[#*_>`|[\]()!~-]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
}

type Source = { meta: Omit<PostMeta, "number" | "total">; draft: boolean; body: string };

function readPost(slug: string): Source | null {
  const source = readSource(slug);
  if (!source) return null;
  const { data, body } = splitFrontMatter(source.raw);
  const title = field(data.title) ?? body.match(/^#\s+(.+)$/m)?.[1]?.trim() ?? slug.replace(/-/g, " ");
  const rawDate = data.date instanceof Date ? data.date.toISOString().slice(0, 10) : field(data.date);
  const date =
    rawDate && !Number.isNaN(Date.parse(rawDate))
      ? new Date(rawDate).toISOString().slice(0, 10)
      : source.modified.toISOString().slice(0, 10);
  const tags = data.tags ?? data.tag ?? data.topic ?? data.subject;
  const tag = (Array.isArray(tags) ? tags.map(String).join(", ") : field(tags)) || "Notes";
  const day = new Date(`${date}T00:00:00Z`);
  const meta = {
    slug,
    title,
    date,
    dateLong: longDate.format(day),
    dateShort: shortDate.format(day),
    tag,
    summary: field(data.summary) ?? field(data.description),
    readingTime: Math.max(1, Math.round(countWords(body) / WORDS_PER_MINUTE)),
  };
  return { meta, draft: data.draft === true, body };
}

/** Every published post, newest first. */
export function getPosts(): PostMeta[] {
  let slugs: string[] = [];
  try {
    slugs = fs
      .readdirSync(ROOT, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && !entry.name.startsWith(".") && !entry.name.startsWith("_"))
      .map((entry) => entry.name);
  } catch {
    return [];
  }
  const hideDrafts = process.env.NODE_ENV === "production";
  const posts = slugs
    .map(readPost)
    .filter((post): post is Source => !!post && !(hideDrafts && post.draft))
    .map((post) => post.meta)
    .sort((a, b) => a.date.localeCompare(b.date) || a.slug.localeCompare(b.slug));
  return posts.map((meta, i) => ({ ...meta, number: i + 1, total: posts.length })).reverse();
}

export const getPost = cache(async (slug: string): Promise<Post | null> => {
  const meta = getPosts().find((post) => post.slug === slug);
  const source = meta && readPost(slug);
  if (!meta || !source) return null;
  const { html, headings } = await renderMarkdown(source.body, { base: `/blog/${slug}/`, title: meta.title });
  return { ...meta, html, headings };
});
