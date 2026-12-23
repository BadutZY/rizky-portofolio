import type { Metadata } from "next";
import JsonLd from "@/components/seo/JsonLd";
import { projectsGraph, pageMeta } from "@/lib/seo";
import PageHero from "@/components/pages/PageHero";
import ProjectsExplorer from "@/components/pages/ProjectsExplorer";
import ProjectsStats from "@/components/pages/ProjectsStats";
import ModVaultBanner from "@/components/pages/ModVaultBanner";
import TransitionLink from "@/components/layout/TransitionLink";
import SectionHead from "@/components/pages/SectionHead";
import { projects } from "@/lib/data";
import "./projects.css";

export const metadata: Metadata = pageMeta("projects");

export default function ProjectsPage() {
  return (
    <>
      <JsonLd data={projectsGraph()} />
      <PageHero
        index="02" bg="projects"
        title="Projects"
        lead="A selection of websites, apps and experiments. Search, filter or tap any card to see the full details."
      />
      <ProjectsStats />
      <ModVaultBanner />
      <section className="sec-sm pj-main">
        <ProjectsExplorer />
      </section>
      <section className="sec-sm">
        <div className="wrap">
          <SectionHead index="01" title="Case studies" sub="Every project, one page each" />
          <ul className="tags tags-lg">
            {projects.map((p) => (
              <li key={p.slug}>
                <TransitionLink href={`/projects/${p.slug}`}>{p.title}</TransitionLink>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}