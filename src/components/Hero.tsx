import { sections } from "@/lib/content";
import { HeroMotion } from "./HeroMotion";
import { Pixel } from "./Pixel";
import { Sun } from "./Sun";

function Line({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={className ? `line ${className}` : "line"}>
      <span className="line__inner">{children}</span>
    </span>
  );
}

export function Hero() {
  return (
    <section className="hero" data-hero>
      <nav className="hero__nav" aria-label="Primary">
        <ul className="hero__links">
          {sections.map((section) => (
            <li key={section.id}>
              <a className="line" href={`#${section.id}`}>
                <span className="line__inner">{section.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="hero__grid" data-grid aria-hidden="true" />

      <div className="hero__center">
        <h1 className="hero__title">
          <span className="line hero__name" data-flip="name">
            <span className="line__inner">
              <span className="script">L</span>ucas <span className="script">L</span>eclerc
            </span>
          </span>
          <Line className="hero__rest">Blockchain &amp; DeFi</Line>
          <Line className="hero__rest">
            <span className="pixel">
              <Sun variant="a" />
              Engineer
              <Sun variant="b" />
            </span>
          </Line>
          <Line className="hero__rest">Based in France</Line>
          <Line className="hero__rest">
            Folio©2026
            <span className="pixel pixel--ornaments" aria-hidden="true">
              <Pixel glyph="block" />
              <Pixel glyph="sparkle" />
            </span>
          </Line>
        </h1>
      </div>

      <p className="hero__meta hero__meta--left" data-flip="left">
        <Line>Block</Line>
        <Line>
          <span className="ticker" data-block aria-live="off">
            26 525 645
          </span>
        </Line>
      </p>
      <p className="hero__meta hero__meta--right" data-flip="right">
        <Line>Paris</Line>
        <Line>
          <span className="ticker" data-clock>
            00:00
          </span>
        </Line>
      </p>

      <HeroMotion />
    </section>
  );
}
