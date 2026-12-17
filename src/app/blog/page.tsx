import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import { ArrowRight } from "@/components/Icons";
import { formatDate, getPosts } from "@/lib/blog";

export const metadata: Metadata = { title: "Blog", description: "Blog posts by Nishad Aherrao." };

export default function BlogPage() {
  const posts = getPosts();
  return (
    <div className="wrap">
      <header className="page-head">
        <Reveal><span className="eyebrow">Blog</span></Reveal>
        <Reveal delay={60}><h1>Writing</h1></Reveal>
        <Reveal delay={120}><p className="lead">Notes on things I build and learn along the way.</p></Reveal>
      </header>
      <div className="post-list">
        {posts.map((p, i) => (
          <Reveal key={p.slug} delay={i * 80}>
            <Link href={`/blog/${p.slug}`} className="card lift post-item">
              <div className="meta">
                <time dateTime={p.date}>Posted {formatDate(p.date)}</time><span className="dot" /><span>{p.readingMinutes} min read</span>
                {p.tags.map((t) => (<span className="chip" key={t}>{t}</span>))}
              </div>
              <h2>{p.title}</h2>
              <span className="arrow"><ArrowRight /></span>
              <p>{p.summary}</p>
            </Link>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
