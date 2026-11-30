import { ImageResponse } from "next/og";
import { getPost, getPosts } from "@/lib/blog";
import { site } from "@/lib/content";
import { OgLabel, OgPixel, ogColors, ogFonts, ogSize } from "@/lib/og";

// Social preview of a post: its title, and the same metadata row as the page.
export const alt = `A post from ${site.name}'s blog`;
export const size = ogSize;
export const contentType = "image/png";

// One image per post, rendered at build time like the posts themselves.
export function generateStaticParams() {
  return getPosts().map((post) => ({ slug: post.slug }));
}

export default async function Image(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const post = await getPost(slug);
  const title = post?.title ?? site.name;
  const titleSize = title.length > 40 ? 88 : title.length > 22 ? 112 : 136;
  const meta = post
    ? [
        { label: "Published", value: post.dateLong },
        { label: "Topic", value: post.tag },
        { label: "Read", value: `${post.readingTime} min` },
      ]
    : [];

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
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <OgLabel>{site.name}</OgLabel>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <OgLabel>Blog</OgLabel>
            <OgPixel glyph="sun" size={22} />
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flex: 1,
            alignItems: "center",
            maxWidth: 1000,
            fontFamily: "Serif",
            fontSize: titleSize,
            lineHeight: 0.92,
            letterSpacing: "-0.02em",
            textTransform: "uppercase",
          }}
        >
          {title}
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", paddingBottom: 10, borderBottom: `2px solid ${ogColors.rule}` }}>
            {meta.map((item) => (
              <div key={item.label} style={{ display: "flex", flex: 1 }}>
                <OgLabel color={ogColors.muted}>{item.label}</OgLabel>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", paddingTop: 14, fontFamily: "Sans", fontSize: 26 }}>
            {meta.map((item) => (
              <div key={item.label} style={{ display: "flex", flex: 1 }}>
                {item.value}
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
