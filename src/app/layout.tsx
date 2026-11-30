import type { Metadata } from "next";
import { Fragment } from "react";
import { Geist, Geist_Mono, Great_Vibes } from "next/font/google";
import localFont from "next/font/local";
import "lenis/dist/lenis.css";
import "./globals.css";
import "@/styles/hero.css";
import "@/styles/lists.css";
import "@/styles/post.css";
import "@/styles/prose.css";
import { PageTransition } from "@/components/PageTransition";
import { SmoothScroll } from "@/components/SmoothScroll";
import { site } from "@/lib/content";
import { themeScript } from "@/lib/theme-script";

// Serif titles, sans text, mono labels, and the script for the initials.
const instrument = localFont({
  src: "../../public/fonts/instrument-serif-latin-400-normal.woff2",
  variable: "--font-instrument",
  weight: "400",
  display: "swap",
});
const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });
const script = Great_Vibes({ subsets: ["latin"], weight: "400", variable: "--font-great-vibes", display: "swap" });

export const metadata: Metadata = {
  metadataBase: site.url ? new URL(site.url) : undefined,
  title: { default: site.title, template: `%s — ${site.name}` },
  description: site.description,
  applicationName: site.name,
  // The tab icons are rendered below so the theme script can switch them.
  icons: { apple: "/favicon/favicon-light-180.png" },
  openGraph: { type: "website", siteName: site.name, title: site.title, description: site.description, locale: "en_GB" },
  twitter: { card: "summary_large_image", title: site.title, description: site.description },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const classes = [instrument, geist, geistMono, script].map((f) => f.variable).join(" ");
  return (
    <html lang="en" className={classes} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* themeScript rewrites `media` to follow the site's theme switch */}
        {(["light", "dark"] as const).map((theme) => (
          <Fragment key={theme}>
            <link
              rel="icon"
              href={`/favicon/favicon-${theme}.ico`}
              sizes="32x32"
              media={`(prefers-color-scheme: ${theme})`}
              data-favicon={theme}
              suppressHydrationWarning
            />
            <link
              rel="icon"
              href={`/favicon/favicon-${theme}.svg`}
              type="image/svg+xml"
              media={`(prefers-color-scheme: ${theme})`}
              data-favicon={theme}
              suppressHydrationWarning
            />
          </Fragment>
        ))}
      </head>
      <body>
        <SmoothScroll />
        {children}
        <PageTransition />
      </body>
    </html>
  );
}
