import { ImageResponse } from "next/og";
import { sections, site } from "@/lib/content";
import { OgLabel, OgPixel, ogColors, ogFonts, ogSize } from "@/lib/og";

// Social preview of the home page: the hero title as it appears on the site.
export const alt = site.title;
export const size = ogSize;
export const contentType = "image/png";

const TITLE_SIZE = 76;

function TitleLine({ children, gap = 0 }: { children: React.ReactNode; gap?: number }) {
  return <div style={{ display: "flex", alignItems: "center", gap, height: TITLE_SIZE * 1.08 }}>{children}</div>;
}

/** Swashed script capital, like the initials of the name in the hero. */
function Initial({ children }: { children: string }) {
  return (
    <span style={{ fontFamily: "Script", fontSize: TITLE_SIZE * 1.22, textTransform: "none", marginRight: -6 }}>
      {children}
    </span>
  );
}

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100%",
          padding: 40,
          background: ogColors.paper,
          color: ogColors.ink,
        }}
      >
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 28 }}>
          {sections.map((section) => (
            <OgLabel key={section.id}>{section.label}</OgLabel>
          ))}
        </div>

        <div
          style={{
            display: "flex",
            flex: 1,
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "Serif",
            fontSize: TITLE_SIZE,
            letterSpacing: "-0.015em",
            textTransform: "uppercase",
          }}
        >
          <TitleLine>
            <Initial>L</Initial>
            <span>ucas</span>
            <span style={{ width: TITLE_SIZE * 0.2 }} />
            <Initial>L</Initial>
            <span>eclerc</span>
          </TitleLine>
          <TitleLine>
            <span>Blockchain</span>
            {/* the ampersand has a wide left side bearing in this face */}
            <span style={{ margin: `0 ${TITLE_SIZE * 0.2}px 0 ${TITLE_SIZE * 0.1}px` }}>{"&"}</span>
            <span>DeFi</span>
          </TitleLine>
          <TitleLine gap={14}>
            <OgPixel glyph="sun" size={TITLE_SIZE * 0.62} />
            <span>Engineer</span>
            <OgPixel glyph="sun" size={TITLE_SIZE * 0.62} />
          </TitleLine>
          <TitleLine>{"Based in France"}</TitleLine>
          <TitleLine gap={12}>
            <span>{"Folio©2026"}</span>
            <OgPixel glyph="block" size={TITLE_SIZE * 0.5} />
            <OgPixel glyph="sparkle" size={TITLE_SIZE * 0.5} />
          </TitleLine>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <OgLabel color={ogColors.muted}>{"Selected work, experience & notes"}</OgLabel>
          <OgLabel color={ogColors.muted}>{site.url ? new URL(site.url).host : site.name}</OgLabel>
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
