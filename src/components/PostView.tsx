import Link from "next/link";
import { Fragment } from "react";
import type { Post } from "@/lib/blog";
import { sections } from "@/lib/content";
import { PostMotion } from "./PostMotion";
import { Sun } from "./Sun";

export function PostView({ post }: { post: Post }) {
  const words = post.title.split(/\s+/);
  const minDepth = Math.min(...post.headings.map((heading) => heading.depth));
  const meta = [
    { label: "Published", value: <time dateTime={post.date}>{post.dateLong}</time> },
    { label: "Topic", value: post.tag },
    { label: "Post", value: `${String(post.number).padStart(2, "0")} / ${String(post.total).padStart(2, "0")}` },
    { label: "Read", value: `${post.readingTime} min` },
  ];

  return (
    <div className="post" data-post>
      <header className="post__bar">
        <Link className="post__back line" href="/#blog" data-transition="back" data-return>
          <span className="line__inner">← Back</span>
        </Link>
        <nav className="post__nav" aria-label="Primary">
          <ul className="hero__links">
            {sections.map((section) => (
              <li key={section.id}>
                <Link className="line" href={`/#${section.id}`} data-transition="back">
                  <span className="line__inner">{section.label}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Sun className="post__sun" />
        </nav>
      </header>

      <header className="post__head">
        <h1 className="post__title" tabIndex={-1} data-post-title>
          {words.map((word, i) => (
            <Fragment key={i}>
              <span className="line" style={{ "--w": i } as React.CSSProperties}>
                <span className="line__inner">{word}</span>
              </span>
              {i < words.length - 1 ? " " : null}
            </Fragment>
          ))}
        </h1>

        <div className="post__labels" aria-hidden="true">
          {meta.map((item, i) => (
            <span key={item.label} className={i === meta.length - 1 ? "ledger__end" : i > 0 ? "ledger__wide" : undefined}>
              {item.label}
            </span>
          ))}
        </div>
        <dl className="post__meta item" data-meta>
          {meta.map((item, i) => (
            <div
              key={item.label}
              className={`cell${i === meta.length - 1 ? " cell--end" : i > 0 ? " ledger__wide" : ""}`}
              style={{ "--i": i } as React.CSSProperties}
            >
              <dt className="sr-only">{item.label}</dt>
              <dd className="cell__text">{item.value}</dd>
            </div>
          ))}
        </dl>
      </header>

      <div className="post__layout">
        {post.headings.length > 0 && (
          <nav className="toc" aria-labelledby="toc-title" data-toc>
            <p className="toc__title" id="toc-title">
              Contents
            </p>
            <ol>
              {post.headings.map((heading) => (
                <li key={heading.id} data-depth={heading.depth - minDepth}>
                  <a href={`#${heading.id}`} data-toc-link>
                    {heading.text}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}
        <article className="prose" data-prose dangerouslySetInnerHTML={{ __html: post.html }} />
      </div>

      <footer className="colophon post__foot is-in">
        <Link href="/#blog" data-transition="back" data-return>
          Back to index
        </Link>
        <span className="colophon__mid">© 2026 Lucas Leclerc</span>
        <a href="#top">Back to top</a>
      </footer>

      <PostMotion />
    </div>
  );
}
