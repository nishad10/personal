import Link from "next/link";
import Image from "next/image";
import type { Project } from "@content/projects";
import { ArrowRight, ArrowUpRight } from "./Icons";
import ProjectArt from "./ProjectArt";

/** The compact card used on the home page. The full write-up lives at /projects/<slug>. */
export default function ProjectCard({ project }: { project: Project }) {
  const p = project;
  return (
    <article className="card lift project">
      <div className="project-art">
        {p.status ? (
          <div className="status"><span className="chip accent">{p.status}</span></div>
        ) : null}
        {p.image ? (
          <Image src={p.image} alt={`${p.name} screenshot`} width={1600} height={1000} sizes="(max-width: 680px) 100vw, 400px" />
        ) : (
          <ProjectArt kind={p.art} />
        )}
      </div>
      <div className="card-body">
        <div className="project-top">
          <h3>{p.name}</h3>
          <span className="year">{p.year}</span>
        </div>
        <p>{p.summary}</p>
        <div className="chips">
          {p.tags.map((t) => (
            <span className="chip" key={t}>{t}</span>
          ))}
        </div>
        <div className="project-links">
          {p.live ? (
            <a className="tlink live" href={p.live.url} target="_blank" rel="noopener noreferrer">
              {p.live.label} <ArrowUpRight />
            </a>
          ) : null}
          <Link className="tlink" href={`/projects/${p.slug}`} aria-label={`Read more about ${p.name}`}>
            Read more <ArrowRight />
          </Link>
        </div>
      </div>
    </article>
  );
}
