import { projects, site } from "@/lib/data";
import { renderOg } from "@/lib/og";
import { SITE_URL, pages, type PageKey } from "@/lib/seo";

export const dynamic = "force-static";
export const dynamicParams = false;

const place = `${site.geo.city.toUpperCase()}, ${site.geo.country.toUpperCase()}`;

const PROJECT_PREFIX = "project-";

export function generateStaticParams() {
  return [
    ...(Object.keys(pages) as PageKey[]).map((key) => ({ key })),
    ...projects.map((p) => ({ key: `${PROJECT_PREFIX}${p.slug}` })),
  ];
}

export async function GET(_req: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;

  if (key.startsWith(PROJECT_PREFIX)) {
    const p = projects.find((x) => x.slug === key.slice(PROJECT_PREFIX.length));
    if (p) {
      return renderOg({
        eyebrow: `PROJECT / ${p.kind.toUpperCase()} / ${p.year}`,
        title: p.title,
        subtitle: p.desc.length > 120 ? `${p.desc.slice(0, 117).replace(/\s+\S*$/, "")}...` : p.desc,
        chips: p.stack,
        footer: `${site.name}  |  ${new URL(SITE_URL).host}`,
      });
    }
  }

  if (key === "home" || !(key in pages)) {
    return renderOg({
      eyebrow: `PORTFOLIO / ${place}`,
      title: site.name,
      subtitle: site.roles.join("  /  "),
      footer: "Websites, games and Minecraft mods",
    });
  }

  const page = pages[key as PageKey];
  return renderOg({
    eyebrow: `PORTFOLIO / ${page.name.toUpperCase()}`,
    title: page.ogTitle,
    subtitle: site.name,
    footer: `${site.geo.city}, ${site.geo.country}`,
  });
}
