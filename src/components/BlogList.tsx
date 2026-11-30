import type { PostMeta } from "@/lib/blog";

/** The blog index: same list as the others, but each row opens its post page. */
export function BlogList({ posts }: { posts: PostMeta[] }) {
  if (!posts.length) return null;
  return (
    <section className="ledger" id="blog" data-ledger aria-labelledby="blog-title">
      <div className="ledger__head">
        <h2 className="ledger__title" id="blog-title">
          Blog
          <span className="ledger__count">({String(posts.length).padStart(2, "0")})</span>
        </h2>
        <span className="ledger__wide" aria-hidden="true">
          Topic
        </span>
        <span className="ledger__wide" aria-hidden="true">
          Read
        </span>
        <span className="ledger__end" aria-hidden="true">
          Date
        </span>
      </div>
      <div className="ledger__rows" data-rows>
        {posts.map((post) => (
          <div className="item" data-item key={post.slug}>
            <a className="row" href={`/blog/${post.slug}`} data-row data-transition>
              <span className="row__bg" aria-hidden="true" />
              <span className="cell" style={{ "--i": 0 } as React.CSSProperties}>
                <span className="cell__text">{post.title}</span>
              </span>
              <span className="cell ledger__wide" style={{ "--i": 1 } as React.CSSProperties}>
                <span className="cell__text">{post.tag}</span>
              </span>
              <span className="cell ledger__wide" style={{ "--i": 2 } as React.CSSProperties}>
                <span className="cell__text">{post.readingTime} min</span>
              </span>
              <span className="cell cell--end" style={{ "--i": 3 } as React.CSSProperties}>
                <span className="cell__text">
                  <time dateTime={post.date}>{post.dateShort}</time>
                </span>
              </span>
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}
