import type { Metadata } from "next";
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
import { THEME_KEY } from "@/lib/motion";
import { ppFontFaces } from "@/lib/pp-fonts";

// Free stand-ins, used until the Pangram Pangram files are dropped into public/fonts/pp/.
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
  title: "Lucas Leclerc — Blockchain engineer",
  description:
    "Blockchain engineer focused on DeFi, protocol integrations, and onchain data. Selected work and experience.",
  icons: { icon: "/icon.svg" },
};

// Applies the saved theme before first paint, so a dark visit never flashes light.
const themeBoot = `try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const pp = ppFontFaces();
  const classes = [instrument, geist, geistMono, script].map((f) => f.variable).concat(pp.classes).join(" ");
  return (
    <html lang="en" className={classes} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBoot }} />
        {pp.css && <style dangerouslySetInnerHTML={{ __html: pp.css }} />}
      </head>
      <body>
        <SmoothScroll />
        {children}
        <PageTransition />
      </body>
    </html>
  );
}
