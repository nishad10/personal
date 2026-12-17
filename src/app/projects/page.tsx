import type { Metadata } from "next";
import Reveal from "@/components/Reveal";
import ProjectCard from "@/components/ProjectCard";
import { ArrowUpRight } from "@/components/Icons";
import { moreRepos, projects } from "@content/projects";
import { socials } from "@content/site";

export const metadata: Metadata = {
  title: "Projects",
  description: "Personal projects by Nishad Aherrao: what each one does and where to find it.",
};

export default function ProjectsPage() {
  const github = socials.find((s) => s.id === "github")!;
  return (
    <div className="wrap">
      <header className="page-head">
        <Reveal><span className="eyebrow">Projects</span></Reveal>
        <Reveal delay={60}><h1>Things I&apos;ve built</h1></Reveal>
        <Reveal delay={120}>
          <p className="lead">Personal projects from university to now: what each one does, how it works and where the code lives.</p>
        </Reveal>
      </header>

      <div className="grid-2">
        {projects.map((p, i) => (
          <Reveal key={p.slug} delay={(i % 2) * 80}><ProjectCard project={p} full /></Reveal>
        ))}
      </div>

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
