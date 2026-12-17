import type { MetadataRoute } from "next";
import { site } from "@/lib/data";
import { pages } from "@/lib/seo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: `${site.name} | Web & Game Developer`,
    short_name: site.short,
    description: pages.home.description,
    lang: "en",
    dir: "ltr",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#000000",
    theme_color: "#000000",
    categories: ["portfolio", "technology", "personalization"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Projects", short_name: "Projects", url: "/projects", description: "Websites, games and apps I've built" },
      { name: "Contact", short_name: "Contact", url: "/contact", description: "Collaborate on a project" },
    ],
  };
}
