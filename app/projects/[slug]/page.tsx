import type { Metadata } from "next";
import { notFound } from "next/navigation";
import JsonLd from "@/components/seo/JsonLd";
import PageHero from "@/components/pages/PageHero";
import Reveal from "@/components/ui/Reveal";
import Icon from "@/components/ui/Icon";
import CoverImage from "@/components/ui/CoverImage";
import StackTag from "@/components/ui/StackTag";
import TransitionLink from "@/components/layout/TransitionLink";
import { getProject, projects, type Project } from "@/lib/data";
import { imageSize } from "@/lib/image-size";
import { projectGraph, projectMeta } from "@/lib/seo";
import "./project.css";

export const dynamicParams = false;

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  return p ? projectMeta(p) : {};
}

type Shot = { src: string; caption?: string };

const shotsOf = (p: Project): Shot[] =>
  (p.gallery ?? []).map((g) => (typeof g === "string" ? { src: g } : g));

/** Projects that share the most technologies with this one. */
function related(p: Project, count = 3): Project[] {
  const mine = new Set(p.stack);
  return projects
    .filter((x) => x.slug !== p.slug)
    .map((x) => ({ x, score: x.stack.filter((s) => mine.has(s)).length + (x.kind === p.kind ? 2 : 0) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .map((r) => r.x);
}

export default async function ProjectPage({ params }: Params) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();

  const i = projects.indexOf(p);
  const prev = projects[(i + projects.length - 1) % projects.length];
  const next = projects[(i + 1) % projects.length];
  const shots = shotsOf(p);
  const more = related(p);
  const editions = p.links && p.links.length > 0 ? p.links : p.link ? [{ label: "Visit website", href: p.link }] : [];

  return (
    <div className="pd">
      <JsonLd data={projectGraph(p)} />

      <div className="pd-hero">
        <PageHero
          index={String(i + 1).padStart(2, "0")}
          bg="projects"
          title={p.title}
          lead={p.desc}
          crumb={[{ label: "Projects", href: "/projects" }, { label: p.title }]}
          meta={[
            { icon: "layout", text: p.kind },
            { icon: "clock", text: p.year },
            { icon: "code", text: p.role },
          ]}
        />
      </div>

      <article className="sec-sm">
        <div className="wrap pd-body">
          <Reveal variant="scale">
            <div className="pm-cover pd-cover">
              <CoverImage p={p} lazy={false} />
            </div>
          </Reveal>

          {(editions.length > 0 || p.repo) && (
            <Reveal>
              <div className="pm-links">
                {editions.map((l, k) => (
                  <a key={l.href} className={k === 0 ? "btn btn-solid" : "btn"} href={l.href} target="_blank" rel="noopener noreferrer">
                    {l.label} <Icon name="arrow-up-right" size={18} />
                  </a>
                ))}
                {p.repo && (
                  <a className="btn" href={p.repo} target="_blank" rel="noopener noreferrer">
                    <Icon name="github" size={18} /> Source code
                  </a>
                )}
              </div>
            </Reveal>
          )}

          <Reveal>
            <dl className="pm-meta">
              {p.client && (
                <div>
                  <dt>Client</dt>
                  <dd>{p.client}</dd>
                </div>
              )}
              <div>
                <dt>Type</dt>
                <dd>{p.kind}</dd>
              </div>
              <div>
                <dt>Year</dt>
                <dd>{p.year}</dd>
              </div>
              <div>
                <dt>Role</dt>
                <dd>{p.role}</dd>
              </div>
              <div>
                <dt>Duration</dt>
                <dd>{p.duration}</dd>
              </div>
              <div>
                <dt>Team</dt>
                <dd>{p.team}</dd>
              </div>
            </dl>
          </Reveal>

          <Reveal>
            <section className="pm-sec">
              <h2 className="pm-h">Overview</h2>
              <p className="pm-text pd-overview">{p.overview}</p>
            </section>
          </Reveal>

          <div className="pm-two">
            <Reveal>
              <section className="pm-sec">
                <h2 className="pm-h">The challenge</h2>
                <p className="pm-text pm-mut">{p.challenge}</p>
              </section>
            </Reveal>
            <Reveal delay={120}>
              <section className="pm-sec">
                <h2 className="pm-h">The solution</h2>
                <p className="pm-text pm-mut">{p.solution}</p>
              </section>
            </Reveal>
          </div>

          {p.results.length > 0 && (
            <Reveal>
              <ul className="pm-results">
                {p.results.map((r) => (
                  <li key={r.label}>
                    <b>
                      {r.value}
                      {r.suffix}
                    </b>
                    <span>{r.label}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          )}

          <Reveal>
            <section className="pm-sec">
              <h2 className="pm-h">Highlights</h2>
              <ul className="pm-hl">
                {p.highlights.map((h) => (
                  <li key={h}>
                    <Icon name="check" size={16} /> {h}
                  </li>
                ))}
              </ul>
            </section>
          </Reveal>

          <Reveal>
            <section className="pm-sec">
              <h2 className="pm-h">Tech stack</h2>
              <ul className="tags">
                {p.stack.map((s) => (
                  <StackTag key={s} name={s} />
                ))}
              </ul>
            </section>
          </Reveal>

          {shots.length > 0 && (
            <Reveal>
              <section className="pm-sec">
                <h2 className="pm-h">Gallery</h2>
                <div className="pd-gallery">
                  {shots.map((s, k) => {
                    const dim = imageSize(s.src);
                    return (
                      <figure key={`${s.src}-${k}`} className="pd-shot">
                        <img
                          src={s.src}
                          alt={s.caption ? `${p.title}, ${s.caption}` : `${p.title} screenshot ${k + 1}`}
                          width={dim?.width}
                          height={dim?.height}
                          loading="lazy"
                          decoding="async"
                        />
                        {s.caption && <figcaption>{s.caption}</figcaption>}
                      </figure>
                    );
                  })}
                </div>
              </section>
            </Reveal>
          )}

          <Reveal>
            <nav className="pm-nav" aria-label="More projects">
              <TransitionLink href={`/projects/${prev.slug}`} className="pm-nav-a" rel="prev">
                <Icon name="arrow-left" size={18} />
                <span>
                  Previous<b>{prev.title}</b>
                </span>
              </TransitionLink>
              <TransitionLink href={`/projects/${next.slug}`} className="pm-nav-a right" rel="next">
                <span>
                  Next<b>{next.title}</b>
                </span>
                <Icon name="arrow-right" size={18} />
              </TransitionLink>
            </nav>
          </Reveal>

          {more.length > 0 && (
            <Reveal>
              <section className="pm-sec">
                <h2 className="pm-h">Related projects</h2>
                <ul className="tags tags-lg">
                  {more.map((x) => (
                    <li key={x.slug}>
                      <TransitionLink href={`/projects/${x.slug}`}>{x.title}</TransitionLink>
                    </li>
                  ))}
                  <li>
                    <TransitionLink href="/projects">All projects</TransitionLink>
                  </li>
                </ul>
              </section>
            </Reveal>
          )}
        </div>
      </article>
    </div>
  );
}
