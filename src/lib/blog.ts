import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";
import { assetOr } from "./assets";

const BLOG_DIR = path.join(process.cwd(), "content", "blog");

export type PostMeta = {
  slug: string;
  title: string;
  date: string;
  summary: string;
  originalUrl?: string;
  /** e.g. "Dec 2026". Shows an "Edited" note under the title. */
  edited?: string;
  editNote?: string;
  cover?: string;
  coverAlt?: string;
  project?: string;
  tags: string[];
  readingMinutes: number;
};

export type Post = PostMeta & { html: string };

function load(file: string): Post {
  const slug = file.replace(/\.mdx?$/, "");
  const raw = fs.readFileSync(path.join(BLOG_DIR, file), "utf8");
  const { data, content } = matter(raw);
  const fallbacks: Record<string, string> = data.imageFallbacks ?? {};

  let html = marked.parse(content, { async: false, gfm: true }) as string;
  // Local images fall back to their original URL when the file is not in /public.
  html = html.replace(/<img src="([^"]+)"/g, (_m, src: string) => {
    const resolved = fallbacks[src] ? assetOr(src, fallbacks[src]) : src;
    return `<img loading="lazy" decoding="async" src="${resolved}"`;
  });
  // Headings get ids so posts can link to their own sections.
  html = html.replace(/<h([23])>(.*?)<\/h\1>/g, (_m, lvl: string, inner: string) => {
    const id = inner.replace(/<[^>]+>/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    return `<h${lvl} id="${id}">${inner}</h${lvl}>`;
  });
  // External links open in a new tab.
  html = html.replace(/<a href="(https?:\/\/[^"]+)"/g, '<a target="_blank" rel="noopener noreferrer" href="$1"');

  const words = content.split(/\s+/).filter(Boolean).length;
  const cover = data.cover
    ? data.coverFallback
      ? assetOr(data.cover, data.coverFallback)
      : data.cover
    : undefined;

  return {
    slug,
    title: String(data.title ?? slug),
    date: String(data.date ?? ""),
    summary: String(data.summary ?? ""),
    originalUrl: data.originalUrl,
    edited: data.edited ? String(data.edited) : undefined,
    editNote: data.editNote ? String(data.editNote) : undefined,
    cover,
    coverAlt: data.coverAlt,
    project: data.project,
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    readingMinutes: Math.max(1, Math.round(words / 220)),
    html,
  };
}

export function getPosts(): Post[] {
  if (!fs.existsSync(BLOG_DIR)) return [];
  return fs
    .readdirSync(BLOG_DIR)
    .filter((f) => /\.mdx?$/.test(f))
    .map(load)
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getPost(slug: string): Post | undefined {
  return getPosts().find((p) => p.slug === slug);
}

export function formatDate(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}
