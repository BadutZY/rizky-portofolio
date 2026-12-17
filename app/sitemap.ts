import type { MetadataRoute } from "next";
import { projects } from "@/lib/data";
import { LAST_MODIFIED, abs, pages, type PageKey } from "@/lib/seo";

const lastModified = new Date(LAST_MODIFIED);

const priority: Record<PageKey, number> = {
  home: 1,
  projects: 0.9,
  about: 0.8,
  skills: 0.7,
  experience: 0.7,
  contact: 0.6,
};

const images = (p: (typeof projects)[number]) =>
  [p.image, ...(p.images ?? [])].filter((x): x is string => Boolean(x)).map((x) => abs(x));

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages = (Object.keys(pages) as PageKey[]).map((key) => ({
    url: abs(pages[key].path),
    lastModified,
    changeFrequency: (key === "home" || key === "projects" ? "weekly" : "monthly") as "weekly" | "monthly",
    priority: priority[key],
  }));

  const caseStudies = projects.map((p) => ({
    url: abs(`/projects/${p.slug}`),
    lastModified,
    changeFrequency: "monthly" as const,
    priority: p.featured ? 0.8 : 0.6,
    ...(images(p).length ? { images: images(p) } : {}),
  }));

  return [...staticPages, ...caseStudies];
}
