import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProjectArt from "@/components/ProjectArt";
import Demo from "@/components/playgrounds/Demo";
import { ArrowRight, ArrowUpRight, GitHubIcon } from "@/components/Icons";
import { getPost } from "@/lib/blog";
import { projects } from "@content/projects";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  return p ? { title: p.name, description: p.summary, openGraph: { title: p.name, description: p.summary, type: "article" } } : {};
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const i = projects.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const p = projects[i];
  const next = projects[(i + 1) % projects.length];
  const post = p.post ? getPost(p.post) : undefined;

  return (
    <div className="wrap">
      <article className="pd">
        <Link className="more post-back" href="/projects">← All projects</Link>
        <header className="pd-head">
          <div>
            <div className="meta">
              <span>{p.year}</span>
              {p.status ? <span className="chip accent">{p.status}</span> : null}
            </div>
            <h1>{p.name}</h1>
            <p className="lead">{p.summary}</p>
            <div className="chips">{p.tags.map((t) => (<span className="chip" key={t}>{t}</span>))}</div>
            <div className="btn-row">
              {p.live ? (
                <a className="btn primary" href={p.live.url} target="_blank" rel="noopener noreferrer">{p.live.label} <ArrowUpRight /></a>
              ) : null}
              {p.repos?.map((r) => (
                <a className="btn" key={r.url} href={r.url} target="_blank" rel="noopener noreferrer"><GitHubIcon /> {r.label}</a>
              ))}
              {post ? (<Link className="btn" href={`/blog/${post.slug}`}>Read the blog post <ArrowRight /></Link>) : null}
            </div>
          </div>
          <div className="pd-art card" aria-hidden="true">
            {p.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.image} alt="" />
            ) : (
              <ProjectArt kind={p.art} />
            )}
          </div>
        </header>

        {p.demo ? <Demo demo={p.demo} /> : null}

        <div className="pd-body">
          {p.sections.map((s) => (
            <section key={s.title}>
              <h2>{s.title}</h2>
              {s.list ? (<ol className="steps">{s.list.map((x) => (<li key={x}>{x}</li>))}</ol>) : null}
              {s.body?.map((x) => (<p key={x}>{x}</p>))}
            </section>
          ))}
          {p.revamp ? (
            <section className="card revamp">
              <span className="k">December 2026</span>
              <h2>What the cleanup fixed</h2>
              {p.revamp.intro ? <p>{p.revamp.intro}</p> : null}
              <ul>{p.revamp.items.map((x) => (<li key={x}>{x}</li>))}</ul>
              {p.revamp.note ? <p className="note">{p.revamp.note}</p> : null}
            </section>
          ) : null}
        </div>

        <nav className="pd-next" aria-label="More projects">
          <Link className="more" href="/projects">← All projects</Link>
          <Link className="more" href={`/projects/${next.slug}`}>Next: {next.name} <ArrowRight className="i" /></Link>
        </nav>
      </article>
    </div>
  );
}
