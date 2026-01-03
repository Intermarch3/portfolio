import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import ThemeToggle from "@/components/ThemeToggle";
import { LanguageProvider } from "@/context/LanguageContext";
import LanguageToggle from "@/components/LanguageToggle";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Lucas Leclerc | Portfolio",
  description: "Blockchain Developer & President of PoC Innovation",
  icons: [
    { rel: "icon", url: "/favicon_black.ico", media: "(prefers-color-scheme: light)" },
    { rel: "icon", url: "/favicon_white.ico", media: "(prefers-color-scheme: dark)" },
  ],
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAFAFA" },
    { media: "(prefers-color-scheme: dark)", color: "#0A0A0A" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <LanguageProvider>
          <LanguageToggle />
          <ThemeToggle />
          <main className="container">
            {children}
          </main>
        </LanguageProvider>
      </body>
    </html>
  );
}
