import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import Reveal from "@/components/Reveal";
import ProjectArt from "@/components/ProjectArt";
import { ArrowRight, ArrowUpRight } from "@/components/Icons";
import { moreRepos, projects } from "@content/projects";
import { socials } from "@content/site";

export const metadata: Metadata = {
  title: "Projects",
  description: "Personal projects by Nishad Aherrao: what each one does, how it works, and a few you can try in the browser.",
};

export default function ProjectsPage() {
  const github = socials.find((s) => s.id === "github")!;
  return (
    <div className="wrap">
      <header className="page-head">
        <Reveal><span className="eyebrow">Projects</span></Reveal>
        <Reveal delay={60}><h1>Things I&apos;ve built</h1></Reveal>
        <Reveal delay={120}>
          <p className="lead">Personal projects from university to now. Each one has its own page with a write-up of what it does and how it works, and some have a playground you can try right in the browser.</p>
        </Reveal>
      </header>

      <ul className="prows">
        {projects.map((p) => (
          <li key={p.slug}>
            <Reveal>
              <article className="card prow" id={p.slug}>
                <Link className="prow-art" href={`/projects/${p.slug}`} tabIndex={-1} aria-hidden="true">
                  {p.image ? (
                    <Image src={p.image} alt="" width={1600} height={1000} sizes="(max-width: 860px) 110px, 220px" />
                  ) : (
                    <ProjectArt kind={p.art} />
                  )}
                </Link>
                <div className="prow-body">
                  <div className="prow-top">
                    <h2><Link href={`/projects/${p.slug}`}>{p.name}</Link></h2>
                    <span className="year">{p.year}</span>
                  </div>
                  <p>{p.summary}</p>
                  <div className="chips">
                    {p.status ? <span className="chip accent">{p.status}</span> : null}
                    {p.demo ? (
                      <span className={`chip ${p.demo.kind === "real" ? "accent" : "mockchip"}`}>
                        {p.demo.kind === "real" ? p.demo.label ? "Playground, mock fallback" : "Playground" : "Mock walkthrough"}
                      </span>
                    ) : null}
                    {p.tags.map((t) => (<span className="chip" key={t}>{t}</span>))}
                  </div>
                </div>
                <div className="prow-go">
                  <Link className="btn" href={`/projects/${p.slug}`} aria-label={`Read more about ${p.name}`}>Read more <ArrowRight /></Link>
                  {p.live ? (
                    <a className="tlink live" href={p.live.url} target="_blank" rel="noopener noreferrer">{p.live.label} <ArrowUpRight /></a>
                  ) : null}
                </div>
              </article>
            </Reveal>
          </li>
        ))}
      </ul>

      <section className="section">
        <Reveal>
          <div className="section-head">
            <div><span className="eyebrow">Also on GitHub</span><h2>Smaller repos</h2></div>
            <a className="more" href={github.url} target="_blank" rel="noopener noreferrer">Everything on GitHub <ArrowUpRight className="i" /></a>
          </div>
        </Reveal>
        <Reveal>
          <ul className="repo-list">
            {moreRepos.map((r) => (
              <li key={r.name}>
                <a href={r.url} target="_blank" rel="noopener noreferrer">
                  <span className="n">{r.name}</span>
                  <ArrowUpRight />
                  <span className="t">{r.note}</span>
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>
    </div>
  );
}
