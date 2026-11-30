import { contact } from "@/lib/content";
import { MadeWith } from "./MadeWith";
import { Pixel } from "./Pixel";

export function Contact() {
  return (
    <>
      <section className="ledger ledger--contact" id="contact" data-ledger aria-labelledby="contact-title">
        <div className="ledger__head">
          <h2 className="ledger__title" id="contact-title">
            Contact
            <span className="ledger__count">({String(contact.length).padStart(2, "0")})</span>
          </h2>
          <span className="ledger__wide" aria-hidden="true">
            Handle
          </span>
          <span className="ledger__spacer" aria-hidden="true" />
          <span className="ledger__end" aria-hidden="true">
            Open
          </span>
        </div>
        <div className="ledger__rows" data-rows>
          {contact.map((entry) => (
            <div className="item" data-item key={entry.label}>
              <a
                className="row"
                href={entry.href}
                data-row
                {...(entry.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                <span className="row__bg" aria-hidden="true" />
                <span className="cell" style={{ "--i": 0 } as React.CSSProperties}>
                  <span className="cell__text">{entry.label}</span>
                </span>
                <span className="cell cell--handle" style={{ "--i": 1 } as React.CSSProperties}>
                  <span className="cell__text">{entry.value}</span>
                </span>
                <span className="cell ledger__spacer" aria-hidden="true" />
                <span className="cell cell--end" style={{ "--i": 2 } as React.CSSProperties} aria-hidden="true">
                  <span className="cell__text">
                    <Pixel glyph="arrow" className="link-arrow" />
                  </span>
                </span>
              </a>
            </div>
          ))}
        </div>
      </section>
      <footer className="colophon" data-reveal>
        <span>© 2026 Lucas Leclerc</span>
        <MadeWith />
        <a href="#top">Back to top</a>
      </footer>
    </>
  );
}
