import fs from "node:fs";
import path from "node:path";
import GithubSlugger from "github-slugger";
import type { Element, ElementContent, Parents, Root } from "hast";
import { toString } from "hast-util-to-string";
import { imageSize } from "image-size";
import rehypeRaw from "rehype-raw";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { bundledLanguages, createCssVariablesTheme, createHighlighter, type Highlighter } from "shiki";
import { unified, type Plugin } from "unified";
import { visit } from "unist-util-visit";

/**
 * Turns a post's README into the HTML shown on the site.
 *
 * Plain GitHub-flavoured Markdown, plus the HTML people put in READMEs:
 *  - relative links and images resolve next to the README (public/blog/<slug>/);
 *  - an image alone on its line becomes a figure, its title becomes the caption;
 *  - align="left|right|center" (on <img>, <p>, <div>) positions things like GitHub does;
 *  - fenced code is highlighted at build time (monochrome, coloured through CSS variables);
 *  - h1–h3 get ids and feed the post's contents list.
 */

export type Heading = { id: string; text: string; depth: number };

export async function renderMarkdown(markdown: string, options: { base: string; title: string }) {
  const headings: Heading[] = [];
  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeKeepCodeMeta)
    .use(rehypeRaw)
    .use(rehypePost, { ...options, headings })
    .use(rehypeStringify)
    .process(markdown);
  return { html: String(file), headings };
}

/* ------------------------------------------------------------- hast utils */

const isElement = (node: unknown, tag?: string): node is Element =>
  !!node && (node as Element).type === "element" && (!tag || (node as Element).tagName === tag);

const isBlank = (node: ElementContent) => node.type === "text" && !node.value.trim();

const meaningfulChildren = (node: Element) => node.children.filter((child) => !isBlank(child));

const text = (value: string): ElementContent => ({ type: "text", value });

const h = (tagName: string, properties: Element["properties"] = {}, children: ElementContent[] = []): Element => ({
  type: "element",
  tagName,
  properties,
  children,
});

function classesOf(node: Element): string[] {
  const value = node.properties.className ?? node.properties.class;
  if (value == null) return [];
  return Array.isArray(value) ? value.map(String) : String(value).split(" ");
}

function addClass(node: Element, name: string) {
  node.properties.className = [...classesOf(node), name];
}

/** Removes a GitHub-style align attribute and returns its value. */
function takeAlign(node: Element): "left" | "right" | "center" | null {
  const value = String(node.properties.align ?? "").toLowerCase();
  delete node.properties.align;
  return value === "left" || value === "right" || value === "center" ? value : null;
}

/* ------------------------------------------------------------------- plugins */

/** rehype-raw drops node data, so keep a code fence's meta (```ts title="x.ts") as a property. */
const rehypeKeepCodeMeta: Plugin<[], Root> = () => (tree) => {
  visit(tree, "element", (node) => {
    const meta = (node.data as { meta?: string } | undefined)?.meta;
    if (node.tagName === "code" && meta) node.properties.dataMeta = meta;
  });
};

type PostOptions = { base: string; title: string; headings: Heading[] };

const rehypePost: Plugin<[PostOptions], Root> = ({ base, title, headings }) => async (tree) => {
  dropRepeatedTitle(tree, title);

  const slugger = new GithubSlugger();
  const codeBlocks: { pre: Element; parent: Parents }[] = [];
  const tables: { table: Element; parent: Parents }[] = [];

  visit(tree, "element", (node, index, parent) => {
    if (!parent || index === undefined) return;

    // Authored HTML is trusted (it is your own README), but keep scripts and inline handlers out.
    if (node.tagName === "script") {
      parent.children.splice(index, 1);
      return index;
    }
    for (const key of Object.keys(node.properties)) if (/^on/i.test(key)) delete node.properties[key];

    switch (node.tagName) {
      case "h1":
      case "h2":
      case "h3":
      case "h4":
      case "h5":
      case "h6":
        return void collectHeading(node, slugger, headings);
      case "a":
        return void prepareLink(node, base);
      case "img":
        return void prepareImage(node, base);
      case "p":
      case "div": {
        const figure = prepareBlock(node, base);
        if (!figure) return;
        parent.children[index] = figure;
        return "skip";
      }
      case "pre":
        if (!isElement(node.children[0], "code")) return;
        codeBlocks.push({ pre: node, parent });
        return "skip";
      case "table":
        tables.push({ table: node, parent });
    }
  });

  // Wide tables scroll inside their own box.
  for (const { table, parent } of tables) replaceChild(parent, table, h("div", { className: ["table"] }, [table]));

  if (codeBlocks.length) {
    const highlighter = await getHighlighter();
    for (const { pre, parent } of codeBlocks) replaceChild(parent, pre, await codeFigure(pre, highlighter));
  }
};

function replaceChild(parent: Parents, child: Element, replacement: Element) {
  const i = parent.children.indexOf(child);
  if (i >= 0) parent.children[i] = replacement;
}

/** The page prints the title itself; a leading h1 that only repeats it goes. */
function dropRepeatedTitle(tree: Root, title: string) {
  const normalize = (value: string) => value.toLowerCase().replace(/\s+/g, " ").trim();
  const first = tree.children.find((node) => node.type === "element");
  if (isElement(first, "h1") && normalize(toString(first)) === normalize(title)) {
    tree.children.splice(tree.children.indexOf(first), 1);
  }
}

function collectHeading(node: Element, slugger: GithubSlugger, headings: Heading[]) {
  if (node.properties.id === "footnote-label") return;
  const label = toString(node).trim();
  const id = String(node.properties.id ?? "") || slugger.slug(label);
  node.properties.id = id;
  const depth = Number(node.tagName[1]);
  if (depth <= 3 && label) headings.push({ id, text: label, depth });
}

/* -------------------------------------------------------------- links/images */

const PUBLIC_DIR = path.join(process.cwd(), "public");

/** Resolves a README-relative URL against the post folder (absolute and external URLs pass through). */
function resolveUrl(url: string, base: string) {
  if (!url || /^([a-z][a-z0-9+.-]*:|\/\/|#|\/)/i.test(url)) return url;
  const resolved = new URL(url, `https://local${base}`);
  // A link to another post's README opens that post.
  const readme = resolved.pathname.match(/^\/blog\/([^/]+)\/(?:readme\.md|index\.md)?$/i);
  const pathname = readme ? `/blog/${readme[1]}` : resolved.pathname;
  return pathname + resolved.search + resolved.hash;
}

function prepareLink(link: Element, base: string) {
  if (typeof link.properties.href !== "string") return;
  const href = resolveUrl(link.properties.href, base);
  link.properties.href = href;
  if (/^(https?:)?\/\//i.test(href)) {
    link.properties.target = "_blank";
    link.properties.rel = ["noopener", "noreferrer"];
  } else if (/^\/blog\/[^/.]+$/.test(href)) {
    link.properties.dataTransition = ""; // another post: open it with the page transition
  }
}

/** Intrinsic size of a local image, so the page can reserve its space before it loads. */
function measure(src: string): { width: number; height: number } | null {
  if (!src.startsWith("/")) return null;
  const file = path.join(PUBLIC_DIR, decodeURIComponent(src.split(/[?#]/)[0]));
  if (!file.startsWith(PUBLIC_DIR)) return null;
  try {
    const { width, height } = imageSize(fs.readFileSync(file));
    return width && height ? { width, height } : null;
  } catch {
    return null;
  }
}

function prepareImage(img: Element, base: string) {
  const src = resolveUrl(String(img.properties.src ?? ""), base);
  Object.assign(img.properties, { src, loading: "lazy", decoding: "async" });

  // Fill in the missing dimension(s) from the file, keeping the authored ones.
  const size = measure(src);
  const widthAttr = String(img.properties.width ?? "");
  const width = Number.parseFloat(widthAttr);
  const height = Number.parseFloat(String(img.properties.height ?? ""));
  if (size && !width && !height) {
    Object.assign(img.properties, { width: size.width, height: size.height });
  } else if (size && width && !height && !widthAttr.includes("%")) {
    img.properties.height = Math.round((width * size.height) / size.width);
  } else if (size && height && !width) {
    img.properties.width = Math.round((height * size.width) / size.height);
  }

  const align = takeAlign(img);
  if (align) addClass(img, `media-${align}`);
}

/** The single image (optionally wrapped in a link) a paragraph holds, if that is all it holds. */
function loneImage(p: Element): { img: Element; wrapper: Element } | null {
  const [only, ...rest] = meaningfulChildren(p);
  if (rest.length || !isElement(only)) return null;
  if (only.tagName === "img") return { img: only, wrapper: only };
  const [inner, ...others] = only.tagName === "a" ? meaningfulChildren(only) : [];
  return !others.length && isElement(inner, "img") ? { img: inner, wrapper: only } : null;
}

function holdsOnlyImages(node: Element) {
  const kids = meaningfulChildren(node).filter((kid): boolean => !isElement(kid, "br"));
  const isPicture = (kid: ElementContent) =>
    kid.type === "element" &&
    (kid.tagName === "img" || (kid.tagName === "a" && kid.children.some((c) => isElement(c, "img"))));
  return kids.length > 1 && kids.every(isPicture);
}

/**
 * Paragraphs and divs: a lone image becomes a captioned figure (returned, to
 * replace the node), a row of images becomes a gallery, align becomes a class.
 */
function prepareBlock(node: Element, base: string): Element | null {
  const align = takeAlign(node);
  const lone = node.tagName === "p" ? loneImage(node) : null;
  if (lone) {
    prepareImage(lone.img, base);
    const caption = lone.img.properties.title;
    delete lone.img.properties.title;
    const figure = h("figure", { className: ["figure"] }, [lone.wrapper]);
    const imageAlign = classesOf(lone.img).find((name) => name.startsWith("media-"));
    if (imageAlign || align) addClass(figure, imageAlign ?? `media-${align}`);
    if (typeof caption === "string" && caption) figure.children.push(h("figcaption", {}, [text(caption)]));
    return figure;
  }
  if (holdsOnlyImages(node)) {
    node.tagName = "div";
    addClass(node, "gallery");
  }
  if (align) addClass(node, `text-${align}`);
  return null;
}

/* ---------------------------------------------------------------------- code */

const LANG_ALIASES: Record<string, string> = { sol: "solidity", sh: "bash", zsh: "bash", console: "bash", yml: "yaml" };

// Token colours come from --code-* custom properties (see .prose in globals.css).
const theme = createCssVariablesTheme({ name: "css-variables", variablePrefix: "--code-", fontStyle: true });
let highlighter: Promise<Highlighter> | undefined;
const getHighlighter = () => (highlighter ??= createHighlighter({ themes: [theme], langs: [] }));

/** The label shown above a code block: its title="…" or file name, else the language. */
function codeLabel(code: Element, lang: string | null) {
  const meta = String(code.properties.dataMeta ?? "");
  const title = meta.match(/title=["']([^"']+)["']/)?.[1] ?? meta.split(/\s+/).find((part) => /\.\w+$/.test(part));
  return title ?? lang ?? "";
}

async function codeFigure(pre: Element, highlighter: Highlighter): Promise<Element> {
  const code = pre.children[0] as Element;
  const requested =
    classesOf(code)
      .find((name) => name.startsWith("language-"))
      ?.slice("language-".length)
      .toLowerCase() ?? null;
  const lang = requested ? (LANG_ALIASES[requested] ?? requested) : null;
  const source = toString(code).replace(/\n$/, "");

  let block = h("pre", { className: ["shiki"] }, [h("code", {}, [text(source)])]);
  if (lang && lang in bundledLanguages) {
    await highlighter.loadLanguage(lang as keyof typeof bundledLanguages);
    const highlighted = highlighter.codeToHast(source, { lang, theme: theme.name! });
    if (isElement(highlighted.children[0], "pre")) block = highlighted.children[0];
    // Shiki tags every line with class "line", which the site already uses for its masked reveals.
    visit(block, "element", (node) => {
      if (node.tagName === "span" && classesOf(node).join(" ") === "line") {
        delete node.properties.class;
        delete node.properties.className;
      }
    });
  }
  delete block.properties.tabindex;
  block.properties.tabIndex = 0; // scrollable, so reachable by keyboard

  return h("figure", { className: ["code"], dataCode: "" }, [
    h("figcaption", { className: ["code__bar"] }, [
      h("span", {}, [text(codeLabel(code, requested))]),
      h("button", { type: "button", className: ["code__copy"], dataCopy: "" }, [text("Copy")]),
    ]),
    block,
  ]);
}
