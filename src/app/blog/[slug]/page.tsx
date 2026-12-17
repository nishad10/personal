import ViewCount from "@/components/ViewCount";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight } from "@/components/Icons";
import { formatDate, getPost, getPosts } from "@/lib/blog";
import { projects } from "@content/projects";

export const dynamicParams = false;

export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  return post ? { title: post.title, description: post.summary, openGraph: { title: post.title, description: post.summary, type: "article", publishedTime: post.date } } : {};
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  const project = post.project ? projects.find((p) => p.slug === post.project) : undefined;

  return (
    <div className="wrap">
      <article className="post">
        <Link className="more post-back" href="/blog">← All posts</Link>
        <h1>{post.title}</h1>
        <div className="meta">
          <time dateTime={post.date}>Posted {formatDate(post.date)}</time><span className="dot" /><span>{post.readingMinutes} min read</span>
          <ViewCount path={`/blog/${post.slug}`} />
          {post.tags.map((t) => (<span className="chip" key={t}>{t}</span>))}
        </div>
        {post.originalUrl ? (
          <a className="post-origin" href={post.originalUrl} target="_blank" rel="noopener noreferrer">
            Originally published on DEV <ArrowUpRight />
          </a>
        ) : null}
        {post.edited ? (
          <p className="post-edited"><strong>Edited {post.edited}.</strong> {post.editNote ?? "Tidied up for grammar and clarity."}</p>
        ) : null}
        {post.cover ? (
          <div className="post-cover">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={post.cover} alt={post.coverAlt ?? ""} width={600} height={240} />
          </div>
        ) : null}
        <div className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />
        {project ? (
          <aside className="card related">
            <span className="k">The project behind this post</span>
            <h3>{project.name}</h3>
            <p>{project.summary}</p>
            <Link className="btn" href={`/projects/${project.slug}`}>See the project <ArrowRight /></Link>
          </aside>
        ) : null}
      </article>
    </div>
  );
}
