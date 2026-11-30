/* eslint-disable @next/next/no-img-element */
import type { Ledger } from "@/lib/content";

/**
 * A table-like list: one button row per item (hover fills it, click opens it),
 * with rules and cells that draw in when the row enters the viewport.
 * Images use data-src and load the first time their row opens or is previewed.
 */
export function LedgerList({ ledger }: { ledger: Ledger }) {
  const count = String(ledger.items.length).padStart(2, "0");
  const last = ledger.columns.length;
  return (
    <section
      className="ledger"
      id={ledger.id}
      data-ledger
      data-has-preview={ledger.withPreview ? "" : undefined}
      aria-labelledby={`${ledger.id}-title`}
    >
      <div className="ledger__head">
        <h2 className="ledger__title" id={`${ledger.id}-title`}>
          {ledger.title}
          <span className="ledger__count">({count})</span>
        </h2>
        {ledger.columns.map((column, i) => (
          <span key={column} className={i === last - 1 ? "ledger__end" : "ledger__wide"} aria-hidden="true">
            {column}
          </span>
        ))}
      </div>

      <div className="ledger__rows" data-rows>
        {ledger.items.map((item, index) => {
          const bodyId = `${ledger.id}-${index}`;
          return (
            <article className="item" data-item key={item.cells[0]}>
              <button
                className="row"
                type="button"
                aria-expanded="false"
                aria-controls={bodyId}
                data-row
                data-index={index}
              >
                <span className="row__bg" aria-hidden="true" />
                {item.cells.map((cell, c) => (
                  <span
                    key={c}
                    className={`cell${c === item.cells.length - 1 ? " cell--end" : c > 0 ? " ledger__wide" : ""}`}
                    style={{ "--i": c } as React.CSSProperties}
                  >
                    <span className="cell__text">{cell}</span>
                  </span>
                ))}
              </button>
              <div className="item__body" id={bodyId} data-body inert>
                <div className="item__inner">
                  <p className="item__desc">{item.description}</p>
                  {(item.details || item.links) && (
                    <p className="item__meta">
                      {item.details && <span>{item.details}</span>}
                      {item.links?.map((link) => (
                        <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">
                          {link.label}
                        </a>
                      ))}
                    </p>
                  )}
                  {item.images && (
                    <div className={`item__images item__images--${Math.min(item.images.length, 3)}`}>
                      {item.images.map((src) => (
                        <img key={src} data-src={src} alt="" width={1200} height={750} decoding="async" />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {ledger.withPreview && (
        <div className="preview" data-preview aria-hidden="true">
          <div className="preview__frame">
            <div className="preview__track" data-preview-track>
              {ledger.items.map((item) => (
                <div className="preview__slide" key={item.cells[0]}>
                  {item.preview ? <img data-src={item.preview} alt="" decoding="async" /> : <span>{item.cells[0]}</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
