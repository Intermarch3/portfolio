# Lucas Leclerc — portfolio

Personal site: selected work, experience, a blog and contact, in a monochrome
editorial layout. Built with Next.js (App Router), React and TypeScript; smooth
scrolling with [Lenis](https://lenis.darkroom.engineering/).

```sh
pnpm install
pnpm dev        # http://localhost:3000
```

```sh
pnpm typecheck
pnpm lint
pnpm build && pnpm start
```

## Layout

| Path | What lives there |
| --- | --- |
| `src/lib/content.ts` | Projects, experience and contact links shown on the home page |
| `src/app/` | Routes: the home page and `blog/[slug]` |
| `src/components/` | Page sections (`Hero`, `LedgerList`, `BlogList`, `PostView`…) and their client behaviour (`*Motion`, `PageTransition`, `SmoothScroll`) |
| `src/lib/blog.ts`, `src/lib/markdown.ts` | Reads the posts and renders their Markdown |
| `src/app/globals.css`, `src/styles/` | Design tokens and styles, one file per area |
| `public/folio/` | Project screenshots and previews |
| `public/blog/` | Blog posts |

## Writing a post

A post is a folder in `public/blog/` holding a `README.md` and its images; the
folder name is the URL (`public/blog/hello-world/` → `/blog/hello-world`).
The README starts with a short header:

```yaml
---
title: Hello world
date: 2026-11-30
tag: Notes
summary: Optional, used as the page description.
draft: true # optional, hides the post from production builds
---
```

The rest is GitHub-flavoured Markdown. Relative links and images resolve next
to the README, an image alone on its line becomes a figure captioned by its
title (`![alt](./shot.webp "Caption")`), and `align="left|right|center"` on
`<img>` or `<p>` positions images as on GitHub. Code fences are highlighted at
build time; ```` ```ts title="file.ts" ```` shows a file name. H1–H3 headings
make up the post's contents list.

## Sharing

Social previews (Open Graph / X cards) are generated at build time in the
site's style: `src/app/opengraph-image.tsx` for the home page and
`src/app/blog/[slug]/opengraph-image.tsx` for each post. Set `SITE_URL` (for
example `SITE_URL=https://example.com`) when building for production so the
preview links are absolute; on Vercel the production URL is used by default.
