import type { Metadata } from "next";
import {
  about,
  competitions,
  education,
  experience,
  faqs,
  learning,
  nav,
  projects,
  published,
  site,
  skills,
  socials,
  tools,
  type Project,
} from "./data";

type Json = Record<string, unknown>;


export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.rizkymp.my.id").replace(/\/+$/, "");

export const abs = (path = "/"): string => (/^https?:\/\//.test(path) ? path : `${SITE_URL}${path}`);

export const LAST_MODIFIED = "2026-12-17";

const unique = <T>(list: T[]): T[] => [...new Set(list)];
const strip = (handle: string) => handle.replace(/^@/, "");

export function clip(text: string, max = 158): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,;:.\-]+$/, "")}…`;
}

export const ID = {
  person: `${SITE_URL}/#person`,
  website: `${SITE_URL}/#website`,
  place: `${SITE_URL}/#place`,
  nav: `${SITE_URL}/#navigation`,
};

const city = site.geo.city;
const region = site.geo.region;
const country = site.geo.country;
const skillNames = unique(skills.flatMap((g) => g.items.map((i) => i.name)));
const toolNames = unique(tools.map((t) => t.name));
const xHandle = socials.find((s) => s.label === "X")?.handle;
const wiki = (name: string) => `https://en.wikipedia.org/wiki/${encodeURIComponent(name.trim().replace(/\s+/g, "_"))}`;
const detailPath = (p: Project) => `/projects/${p.slug}`;
const [firstName, ...restName] = site.name.split(" ");


export const ogUrl = (key: string) => abs(`/og/${key}`);
export const OG_IMAGE = ogUrl("home");
const OG_ALT = `${site.name}, ${site.roles[0]} from ${city}, ${country}`;
export const OG_IMAGES = [{ url: OG_IMAGE, width: 1200, height: 630, alt: OG_ALT }];

const ogImagesFor = (key: string, alt: string) => [{ url: ogUrl(key), width: 1200, height: 630, alt }];


export const keywords: string[] = unique([
  site.name,
  `${site.name} ${city}`,
  site.github,
  strip(site.handle),
  "rizkymp",
  ...site.roles,
  ...site.roles.map((r) => `${r} ${city}`),
  `${site.roles[0]} ${country}`,
  `${site.roles[1]} ${country}`,
  "portfolio",
  ...["React", "Next.js", "Laravel", "TypeScript", "Supabase"].filter((n) => skillNames.includes(n)).map((n) => `${n} developer`),
  ...["Godot", "Unity"].filter((n) => toolNames.includes(n)).map((n) => `${n} game developer`),
  "Minecraft mod Fabric Forge NeoForge",
  "JKT48 fan website",
  "Software Engineering student Indonesia",
  `pembuat website ${city}`,
  `web developer ${city}`,
  `programmer ${city}`,
  `game developer ${country}`,
  "pembuat mod Minecraft",
  "portofolio web developer pelajar SMK RPL",
]);


export type PageKey = "home" | "about" | "projects" | "skills" | "experience" | "contact";

type PageInfo = { path: string; name: string; title: string; ogTitle: string; description: string };

const label = (path: string, fallback: string) => nav.find((n) => n.href === path)?.label ?? fallback;

export const pages: Record<PageKey, PageInfo> = {
  home: {
    path: "/",
    name: "Home",
    title: `${site.name} | Web & Game Developer from ${city}`,
    ogTitle: site.name,
    description: clip(
      `Official website of ${site.name}, a vibe coder, web developer, game developer and Minecraft modder from ${city}, ${country}. ${site.status}.`,
    ),
  },
  about: {
    path: "/about",
    name: label("/about", "About"),
    title: `About Me, ${site.roles[0]} from ${city}`,
    ogTitle: "About me",
    description: clip(
      `About ${site.name}, a ${site.roles[0].toLowerCase()} from ${city}, ${country} studying ${about.heroMeta[1].text.split(",")[0]}. ${about.heroMeta[2].text}: story, journey, interests and music.`,
    ),
  },
  projects: {
    path: "/projects",
    name: label("/projects", "Projects"),
    title: "Projects: Websites, Web Games and Apps",
    ogTitle: "Projects",
    description: clip(
      `${projects.length} projects by ${site.name}: websites, web apps, a 3D web experience and web games built with React, TypeScript and Supabase. Read every case study.`,
    ),
  },
  skills: {
    path: "/skills",
    name: label("/skills", "Skills"),
    title: "Skills and Tech Stack",
    ogTitle: "Skills and tech stack",
    description: clip(
      `The tech stack of ${site.name}: ${skillNames.length} technologies in ${skills.length} categories, from React, Next.js and Laravel to Supabase, Kotlin and Godot, plus daily tools.`,
    ),
  },
  experience: {
    path: "/experience",
    name: label("/experience", "Experience"),
    title: "Experience and Education",
    ogTitle: "Experience and education",
    description: clip(
      `The learning path of ${site.name}: from a first HTML website in 2023 to full-stack and game projects, school, competitions and Minecraft mods.`,
    ),
  },
  contact: {
    path: "/contact",
    name: label("/contact", "Contact"),
    title: "Contact and Collaboration",
    ogTitle: "Contact",
    description: clip(
      `Contact ${site.name} in ${city}, ${country} to collaborate on a website, game or mod. Reach out on Instagram, X or GitHub. Usually replies within a day.`,
    ),
  },
};


const ALTERNATE_TYPES = {
  "text/plain": [
    { url: "/llms.txt", title: "llms.txt (summary for AI assistants)" },
    { url: "/llms-full.txt", title: "llms-full.txt (complete content for AI assistants)" },
  ],
  "application/json": [{ url: "/profile.json", title: "Machine-readable profile" }],
};

const languages = (url: string) => ({ en: url, "x-default": url });

export function pageMeta(key: PageKey): Metadata {
  const p = pages[key];
  const url = abs(p.path);
  const shareTitle = key === "home" ? p.title : `${p.title} | ${site.name}`;
  const creator = xHandle ? { creator: xHandle, site: xHandle } : {};
  const alt = key === "home" ? OG_ALT : `${p.ogTitle} | ${site.name}`;

  return {
    title: key === "home" ? { absolute: p.title } : p.title,
    description: p.description,
    alternates: { canonical: url, languages: languages(url), types: ALTERNATE_TYPES },
    openGraph: {
      type: key === "about" ? "profile" : "website",
      url,
      siteName: site.name,
      locale: "en_US",
      title: shareTitle,
      description: p.description,
      images: ogImagesFor(key, alt),
      ...(key === "about" ? { firstName, lastName: restName.join(" "), username: site.github } : {}),
    } as Metadata["openGraph"],
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description: p.description,
      images: [{ url: ogUrl(key), alt }],
      ...creator,
    },
  };
}

export function projectMeta(p: Project): Metadata {
  const url = abs(detailPath(p));
  const title = [`${p.title}: ${p.kind} (${p.year})`, `${p.title} (${p.year})`].find((t) => t.length <= 38) ?? p.title;
  const suffix = " Case study with stack, challenge and results.";
  const description = p.desc.length + suffix.length <= 158 ? `${p.desc}${suffix}` : clip(p.desc);
  const alt = `${p.title}, ${p.kind.toLowerCase()} project by ${site.name}`;
  const key = `project-${p.slug}`;
  return {
    title,
    description,
    keywords: unique([p.title, ...p.stack, p.kind, `${site.name} ${p.title}`]),
    alternates: { canonical: url, languages: languages(url) },
    openGraph: {
      type: "article",
      url,
      siteName: site.name,
      locale: "en_US",
      title: `${title} | ${site.name}`,
      description,
      images: ogImagesFor(key, alt),
      authors: [abs("/about")],
      tags: p.stack,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${site.name}`,
      description,
      images: [{ url: ogUrl(key), alt }],
      ...(xHandle ? { creator: xHandle, site: xHandle } : {}),
    },
  };
}

export function siteMeta(): Metadata {
  const home = pages.home;
  const { lat, lon } = site.geo;
  const verification: NonNullable<Metadata["verification"]> = {
    google: "I_4_fX2KLHYeWVqfJ2Lx2dOebJxxnKu39YE_y2vzr0w",
  };
  if (process.env.NEXT_PUBLIC_BING_VERIFICATION) verification.other = { "msvalidate.01": process.env.NEXT_PUBLIC_BING_VERIFICATION };
  if (process.env.NEXT_PUBLIC_YANDEX_VERIFICATION) verification.yandex = process.env.NEXT_PUBLIC_YANDEX_VERIFICATION;

  return {
    metadataBase: new URL(SITE_URL),
    applicationName: site.name,
    title: { default: home.title, template: `%s | ${site.name}` },
    description: home.description,
    keywords,
    authors: [{ name: site.name, url: SITE_URL }],
    creator: site.name,
    publisher: site.name,
    category: "technology",
    referrer: "origin-when-cross-origin",
    formatDetection: { email: false, address: false, telephone: false },
    appleWebApp: { title: site.name },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    },
    verification,
    alternates: { types: ALTERNATE_TYPES },
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: "en_US",
      title: home.title,
      description: home.description,
      images: OG_IMAGES,
    },
    twitter: {
      card: "summary_large_image",
      title: home.title,
      description: home.description,
      images: [{ url: OG_IMAGE, alt: OG_ALT }],
      ...(xHandle ? { creator: xHandle, site: xHandle } : {}),
    },
    other: {
      "geo.region": "ID-JB",
      "geo.placename": `${city}, ${region}, ${country}`,
      "geo.position": `${lat};${lon}`,
      ICBM: `${lat}, ${lon}`,
    },
  };
}


const graph = (...nodes: Json[]): Json => ({ "@context": "https://schema.org", "@graph": nodes });

const imageObject = (path: string, caption?: string): Json => ({
  "@type": "ImageObject",
  url: abs(path),
  contentUrl: abs(path),
  ...(caption ? { caption } : {}),
});

function placeNode(): Json {
  return {
    "@type": "City",
    "@id": ID.place,
    name: city,
    sameAs: wiki(city),
    geo: { "@type": "GeoCoordinates", latitude: site.geo.lat, longitude: site.geo.lon },
    containedInPlace: {
      "@type": "AdministrativeArea",
      name: region,
      sameAs: wiki(region),
      containedInPlace: { "@type": "Country", name: country, sameAs: wiki(country) },
    },
  };
}

const OFFERS = [
  {
    name: "Website development",
    description: "Custom websites and web apps built with React, Next.js, TypeScript and Supabase.",
  },
  {
    name: "Game development",
    description: "Web games and 2D or 3D games built with Godot, Unity and modern web technologies.",
  },
  {
    name: "Minecraft mod development",
    description: "Minecraft mods for Fabric, Forge and NeoForge, published on Modrinth and CurseForge.",
  },
  {
    name: "Mobile app development",
    description: "Simple mobile apps built with React Native and Kotlin.",
  },
];

function personNode(): Json {
  const interests = about.interests.filter((i) => !/^playing games$/i.test(i));
  const born = about.facts.find((f) => f.k === "Born in")?.v;
  const school = education[0];
  const idOf = (name: string) => socials.find((s) => s.label === name);

  return {
    "@type": "Person",
    "@id": ID.person,
    name: site.name,
    alternateName: unique([site.short, site.github, strip(site.handle), ...(xHandle ? [strip(xHandle)] : [])]),
    url: abs("/"),
    mainEntityOfPage: abs("/about"),
    description: about.statement,
    disambiguatingDescription: `${site.roles.join(", ")} from ${city}, ${region}, ${country}`,
    jobTitle: site.roles[0],
    hasOccupation: site.roles.map((name) => ({
      "@type": "Occupation",
      name,
      occupationLocation: { "@id": ID.place },
    })),
    ...(born ? { birthPlace: { "@type": "Place", name: born } } : {}),
    address: {
      "@type": "PostalAddress",
      addressLocality: city,
      addressRegion: region,
      addressCountry: "ID",
    },
    homeLocation: { "@id": ID.place },
    ...(school
      ? {
          affiliation: {
            "@type": "EducationalOrganization",
            name: school.org,
            address: { "@type": "PostalAddress", addressLocality: school.place ?? city, addressCountry: "ID" },
          },
        }
      : {}),
    sameAs: socials.map((s) => s.href),
    identifier: ["GitHub", "Instagram", "X"]
      .map(idOf)
      .filter((s): s is NonNullable<typeof s> => Boolean(s))
      .map((s) => ({ "@type": "PropertyValue", propertyID: s.label, value: strip(s.handle), url: s.href })),
    knowsAbout: unique([...site.roles, ...learning, ...interests, ...skillNames]),
    makesOffer: OFFERS.map((o) => ({
      "@type": "Offer",
      availability: "https://schema.org/LimitedAvailability",
      itemOffered: { "@type": "Service", name: o.name, serviceType: o.name, description: o.description, provider: { "@id": ID.person } },
    })),
    ...(site.email ? { email: site.email } : {}),
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "collaboration and website requests",
      url: abs("/contact"),
      ...(site.email ? { email: site.email } : {}),
    },
  };
}

function websiteNode(): Json {
  return {
    "@type": "WebSite",
    "@id": ID.website,
    url: abs("/"),
    name: site.name,
    alternateName: unique(["rizkymp", site.short, `${site.name} Portfolio`]),
    description: site.intro,
    inLanguage: "en",
    publisher: { "@id": ID.person },
    author: { "@id": ID.person },
    copyrightHolder: { "@id": ID.person },
  };
}

function navigationNode(): Json {
  const items = [{ label: "Home", href: "/", blurb: pages.home.description }, ...nav];
  return {
    "@type": "ItemList",
    "@id": ID.nav,
    name: "Main navigation",
    itemListElement: items.map((n, i) => ({
      "@type": "SiteNavigationElement",
      position: i + 1,
      name: n.label,
      description: n.blurb,
      url: abs(n.href),
    })),
  };
}

function breadcrumb(key: PageKey): Json {
  const home = pages.home;
  const crumbs = key === "home" ? [home] : [home, pages[key]];
  return {
    "@type": "BreadcrumbList",
    "@id": `${abs(pages[key].path)}#breadcrumb`,
    itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: abs(c.path) })),
  };
}

function webPage(key: PageKey, type: string = "WebPage", extra: Json = {}): Json {
  const p = pages[key];
  return {
    "@type": type,
    "@id": `${abs(p.path)}#webpage`,
    url: abs(p.path),
    name: p.title,
    description: p.description,
    inLanguage: "en",
    isPartOf: { "@id": ID.website },
    about: { "@id": ID.person },
    breadcrumb: { "@id": `${abs(p.path)}#breadcrumb` },
    primaryImageOfPage: { "@type": "ImageObject", url: ogUrl(key), width: 1200, height: 630 },
    dateModified: LAST_MODIFIED,
    isAccessibleForFree: true,
    ...(key === "home" ? {} : { speakable: { "@type": "SpeakableSpecification", cssSelector: [".phero-title", ".phero-lead"] } }),
    ...extra,
  };
}


function projectImages(p: Project): string[] {
  const gallery = (p.gallery ?? []).map((g) => (typeof g === "string" ? g : g.src));
  return unique([...(p.image ? [p.image] : []), ...(p.images ?? []), ...gallery]);
}

function projectNode(p: Project, detailed = false): Json {
  const type = p.kind === "Web Game" ? "VideoGame" : p.kind === "Website" ? "CreativeWork" : "WebApplication";
  const appCategory = p.kind === "Web 3D" ? "3D web experience" : "Web application";
  const kindProps: Json =
    type === "VideoGame"
      ? { applicationCategory: "Game", gamePlatform: "Web browser" }
      : type === "WebApplication"
        ? { applicationCategory: appCategory, operatingSystem: "Web browser" }
        : { genre: p.kind };
  const editions = p.links && p.links.length > 1 ? p.links : null;
  const detail = abs(detailPath(p));
  const images = projectImages(p);

  return {
    "@type": type,
    "@id": `${detail}#project`,
    name: p.title,
    description: p.desc,
    url: p.link ?? detail,
    mainEntityOfPage: detail,
    ...(images.length ? { image: images.map((i) => abs(i)), thumbnailUrl: abs(images[0]) } : {}),
    dateCreated: p.year,
    datePublished: p.year,
    inLanguage: "en",
    isAccessibleForFree: true,
    keywords: p.stack.join(", "),
    creator: { "@id": ID.person },
    author: { "@id": ID.person },
    ...kindProps,
    ...(detailed
      ? {
          abstract: p.overview,
          ...(type === "WebApplication" && images.length ? { screenshot: images.map((i) => imageObject(i, `${p.title} screenshot`)) } : {}),
          ...(type !== "CreativeWork" && p.highlights.length ? { featureList: p.highlights } : {}),
        }
      : {}),
    ...(editions
      ? { workExample: editions.map((l) => ({ "@type": type, name: l.label, url: l.href, ...kindProps })) }
      : {}),
    ...(p.repo
      ? {
          subjectOf: {
            "@type": "SoftwareSourceCode",
            name: `${p.title} source code`,
            codeRepository: p.repo,
            programmingLanguage: p.stack,
            author: { "@id": ID.person },
          },
        }
      : {}),
  };
}

const projectList = (list: Project[], id: string, name: string): Json => ({
  "@type": "ItemList",
  "@id": id,
  name,
  numberOfItems: list.length,
  itemListElement: list.map((p, i) => ({
    "@type": "ListItem",
    position: i + 1,
    url: abs(detailPath(p)),
    name: p.title,
    ...(p.image ? { image: abs(p.image) } : {}),
  })),
});

export function projectGraph(p: Project): Json {
  const url = abs(detailPath(p));
  const home = pages.home;
  const list = pages.projects;
  return graph(
    {
      "@type": "ItemPage",
      "@id": `${url}#webpage`,
      url,
      name: `${p.title}: ${p.kind} project`,
      description: clip(p.desc),
      inLanguage: "en",
      isPartOf: { "@id": ID.website },
      about: { "@id": `${url}#project` },
      mainEntity: { "@id": `${url}#project` },
      breadcrumb: { "@id": `${url}#breadcrumb` },
      primaryImageOfPage: { "@type": "ImageObject", url: ogUrl(`project-${p.slug}`), width: 1200, height: 630 },
      dateModified: LAST_MODIFIED,
      isAccessibleForFree: true,
      speakable: { "@type": "SpeakableSpecification", cssSelector: [".phero-title", ".phero-lead", ".pd-overview"] },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: home.name, item: abs(home.path) },
        { "@type": "ListItem", position: 2, name: list.name, item: abs(list.path) },
        { "@type": "ListItem", position: 3, name: p.title, item: url },
      ],
    },
    projectNode(p, true),
  );
}


export function siteGraph(): Json {
  return graph(personNode(), websiteNode(), placeNode(), navigationNode());
}

export function homeGraph(): Json {
  const featured = projects.filter((p) => p.featured);
  return graph(
    webPage("home", "WebPage", { mainEntity: { "@id": ID.person } }),
    breadcrumb("home"),
    projectList(featured.length ? featured : projects.slice(0, 3), `${abs("/")}#featured`, "Featured projects"),
  );
}

export function aboutGraph(): Json {
  return graph(
    webPage("about", "ProfilePage", { mainEntity: { "@id": ID.person } }),
    breadcrumb("about"),
  );
}

export function projectsGraph(): Json {
  const id = `${abs("/projects")}#projects`;
  return graph(
    webPage("projects", "CollectionPage", { mainEntity: { "@id": id } }),
    breadcrumb("projects"),
    projectList(projects, id, `Projects by ${site.name}`),
  );
}

export function skillsGraph(): Json {
  const id = `${abs("/skills")}#stack`;
  const group = (name: string, items: string[]) => ({
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map((n, i) => ({ "@type": "ListItem", position: i + 1, name: n })),
  });
  const lists = [...skills.map((g) => group(g.group, g.items.map((i) => i.name))), group("Daily tools", toolNames)];
  return graph(
    webPage("skills", "CollectionPage", { mainEntity: { "@id": id } }),
    breadcrumb("skills"),
    {
      "@type": "ItemList",
      "@id": id,
      name: `Tech stack of ${site.name}`,
      numberOfItems: lists.length,
      itemListElement: lists.map((item, i) => ({ "@type": "ListItem", position: i + 1, item })),
    },
  );
}

export function experienceGraph(): Json {
  const timeline = [...experience, ...education];
  const mods = published.map((m) => ({
    "@type": "CreativeWork",
    name: m.title,
    description: m.org,
    genre: "Minecraft mod",
    dateCreated: m.year,
    creator: { "@id": ID.person },
  }));
  return graph(
    webPage("experience"),
    breadcrumb("experience"),
    {
      "@type": "ItemList",
      "@id": `${abs("/experience")}#timeline`,
      name: `Experience and education of ${site.name}`,
      numberOfItems: timeline.length,
      itemListElement: timeline.map((e, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: e.title,
        description: `${e.period}, ${e.org}. ${e.desc}`,
      })),
    },
    {
      "@type": "ItemList",
      "@id": `${abs("/experience")}#challenges`,
      name: "Competitions and exams",
      numberOfItems: competitions.length,
      itemListElement: competitions.map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: c.title,
        description: `${c.year}, ${c.org}`,
      })),
    },
    {
      "@type": "ItemList",
      "@id": `${abs("/experience")}#mods`,
      name: "Published Minecraft mods",
      numberOfItems: mods.length,
      itemListElement: mods.map((item, i) => ({ "@type": "ListItem", position: i + 1, item })),
    },
  );
}

export function contactGraph(): Json {
  return graph(
    webPage("contact", "ContactPage", { mainEntity: { "@id": ID.person } }),
    breadcrumb("contact"),
    {
      "@type": "FAQPage",
      "@id": `${abs("/contact")}#faq`,
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  );
}


const projectLine = (p: Project) => {
  const live = p.links && p.links.length > 1 ? p.links.map((l) => `${l.label}: ${l.href}`).join(", ") : p.link;
  return `- [${p.title}](${abs(detailPath(p))}): ${p.kind}, ${p.year}. ${p.desc} Stack: ${p.stack.join(", ")}.${live ? ` Live: ${live}.` : ""}${p.repo ? ` Source: ${p.repo}.` : ""}`;
};

const roleList = () => (site.roles.length > 1 ? `${site.roles.slice(0, -1).join(", ")} and ${site.roles[site.roles.length - 1]}` : site.roles[0]);

export function llmsTxt(): string {
  const line = (title: string, path: string, desc: string) => `- [${title}](${abs(path)}): ${desc}`;
  const out: string[] = [
    `# ${site.name}`,
    "",
    `> ${site.name} is a ${roleList()} from ${city}, ${region}, ${country}. ${site.intro} ${site.status}.`,
    "",
    about.paragraphs[0],
    "",
    `Canonical site: ${abs("/")}. Last updated: ${LAST_MODIFIED}. Language: English.`,
    "",
    "## Pages",
    ...(Object.keys(pages) as PageKey[]).map((k) => line(pages[k].name, pages[k].path, pages[k].description)),
    "",
    "## Projects",
    ...projects.map(projectLine),
    "",
    "## Skills",
    ...skills.map((g) => `- ${g.group}: ${g.items.map((i) => i.name).join(", ")}`),
    `- Daily tools: ${toolNames.join(", ")}`,
    "",
    "## Experience and education",
    ...[...experience, ...education].map((e) => `- ${e.title} (${e.period}, ${e.org}): ${e.desc}`),
    "",
    "## Competitions",
    ...competitions.map((c) => `- ${c.title} (${c.year}): ${c.org}`),
    "",
    "## Published Minecraft mods",
    ...published.map((m) => `- ${m.title} (${m.year}): ${m.org}`),
    "",
    "## FAQ",
    ...faqs.flatMap((f) => [`### ${f.q}`, f.a, ""]),
    "## Optional",
    line("Full content for LLMs", "/llms-full.txt", "Every page, case study, skill and timeline entry in one Markdown file."),
    line("Machine-readable profile", "/profile.json", "Structured JSON with the identity, location, skills, projects and contact links."),
    line("Sitemap", "/sitemap.xml", "All indexable URLs."),
    ...socials.map((s) => `- [${s.label}](${s.href}): ${s.handle}`),
  ];
  return `${out.join("\n").trim()}\n`;
}

export function llmsFullTxt(): string {
  const out: string[] = [
    `# ${site.name}`,
    "",
    `> ${site.intro} Based in ${city}, ${region}, ${country} (${site.timezone}). ${site.status}.`,
    "",
    `Canonical site: ${abs("/")}  `,
    `Last updated: ${LAST_MODIFIED}  `,
    `Short version: ${abs("/llms.txt")}`,
    "",
    "## Identity",
    `- Name: ${site.name} (also known as ${unique([site.short, site.github, strip(site.handle)]).join(", ")})`,
    `- Roles: ${site.roles.join(", ")}`,
    `- Location: ${city}, ${region}, ${country}`,
    ...about.facts.filter((f) => f.k !== "Oshi").map((f) => `- ${f.k}: ${f.v}`),
    `- Contact: ${site.email ? `${site.email}, ` : ""}${abs("/contact")}`,
    ...socials.map((s) => `- ${s.label}: ${s.href} (${s.handle})`),
    "",
    "## About",
    ...about.paragraphs.flatMap((t) => [t, ""]),
    "### Journey",
    ...about.journey.map((j) => `- ${j.year}, ${j.title}: ${j.text}`),
    "",
    `Interests: ${about.interests.join(", ")}.`,
    "",
    "## Projects",
    ...projects.flatMap((p) => [
      `### ${p.title}`,
      `- Page: ${abs(detailPath(p))}`,
      `- Type: ${p.kind}, ${p.year}. Role: ${p.role}. Team: ${p.team}. Duration: ${p.duration}.`,
      ...(p.client ? [`- Client: ${p.client}`] : []),
      `- Stack: ${p.stack.join(", ")}`,
      ...(p.links && p.links.length > 1
        ? p.links.map((l) => `- Live (${l.label}): ${l.href}`)
        : p.link
          ? [`- Live: ${p.link}`]
          : []),
      ...(p.repo ? [`- Source code: ${p.repo}`] : []),
      "",
      p.overview,
      "",
      `Challenge: ${p.challenge}`,
      "",
      `Solution: ${p.solution}`,
      "",
      "Highlights:",
      ...p.highlights.map((h) => `- ${h}`),
      ...(p.results.length ? ["", "Results:", ...p.results.map((r) => `- ${r.value}${r.suffix} ${r.label}`)] : []),
      "",
    ]),
    "## Skills",
    ...skills.map((g) => `- ${g.group}: ${g.items.map((i) => i.name).join(", ")}`),
    `- Daily tools: ${toolNames.join(", ")}`,
    `- Currently learning: ${learning.join(", ")}`,
    "",
    "## Experience",
    ...experience.flatMap((e) => [`### ${e.title} (${e.period})`, `${e.org}${e.place ? `, ${e.place}` : ""}. ${e.desc}`, ...(e.points ?? []).map((x) => `- ${x}`), ""]),
    "## Education",
    ...education.flatMap((e) => [`### ${e.title} (${e.period})`, `${e.org}${e.place ? `, ${e.place}` : ""}. ${e.desc}`, ...(e.points ?? []).map((x) => `- ${x}`), ""]),
    "## Competitions",
    ...competitions.map((c) => `- ${c.title} (${c.year}): ${c.org}`),
    "",
    "## Published Minecraft mods",
    ...published.map((m) => `- ${m.title} (${m.year}): ${m.org}`),
    "",
    "## FAQ",
    ...faqs.flatMap((f) => [`### ${f.q}`, f.a, ""]),
  ];
  return `${out.join("\n").trim()}\n`;
}

export function profileJson(): Json {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: abs("/profile.json"),
    inLanguage: "en",
    dateModified: LAST_MODIFIED,
    description: `Machine-readable profile of ${site.name}. Human-readable version: ${abs("/about")}. Plain text for LLMs: ${abs("/llms.txt")}.`,
    mainEntity: {
      ...personNode(),
      homeLocation: placeNode(),
    },
    hasPart: projects.map((p) => projectNode(p)),
  };
}
