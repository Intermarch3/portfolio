import type { MetadataRoute } from "next";
import { site } from "@/lib/content";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.title,
    short_name: site.name,
    description: site.description,
    start_url: "/",
    display: "browser",
    background_color: "#ebebeb",
    theme_color: "#ebebeb",
    icons: [
      { src: "/favicon/favicon-light-192.png", sizes: "192x192", type: "image/png" },
      { src: "/favicon/favicon-light-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
