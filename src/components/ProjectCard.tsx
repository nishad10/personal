import Link from "next/link";
import type { Project } from "@content/projects";
import { ArrowRight, ArrowUpRight, GitHubIcon } from "./Icons";
import ProjectArt from "./ProjectArt";

export default function ProjectCard({ project, full = false }: { project: Project; full?: boolean }) {
  const p = project;
  return (
    <article className="card lift project" id={p.slug}>
      <div className="project-art">
        {p.status ? (
          <div className="status"><span className="chip accent">{p.status}</span></div>
        ) : null}
        {p.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.image} alt={`${p.name} screenshot`} loading="lazy" />
        ) : (
          <ProjectArt kind={p.art} />
        )}
      </div>
      <div className="card-body">
        <div className="project-top">
          {full ? <h2>{p.name}</h2> : <h3>{p.name}</h3>}
          <span className="year">{p.year}</span>
        </div>
        <p>{p.summary}</p>
        {full ? (
          <div className="details">
            {p.details.map((d) => (
              <p key={d}>{d}</p>
            ))}
          </div>
        ) : null}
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
          {p.repos?.map((r) => (
            <a className="tlink" key={r.url} href={r.url} target="_blank" rel="noopener noreferrer">
              <GitHubIcon /> {r.label}
            </a>
          ))}
          {p.post ? (
            <Link className="tlink" href={`/blog/${p.post}`}>
              Read the write-up <ArrowRight />
            </Link>
          ) : null}
          {!full ? (
            <Link className="tlink" href={`/projects#${p.slug}`} aria-label={`More about ${p.name}`}>
              Details <ArrowRight />
            </Link>
          ) : null}
        </div>
      </div>
    </article>
  );
}
