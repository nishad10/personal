import type { MetadataRoute } from "next";
import { projects } from "@content/projects";
import { getPosts } from "@/lib/blog";
import { STATIC_TITLES } from "@/lib/routes";

// Same origin as metadataBase in layout.tsx.
const BASE = "https://nishad10.vercel.app";

/**
 * Derived from the same content modules that render the pages, so a new
 * project or post appears here automatically — there is no hand-maintained
 * sitemap.xml to drift out of date.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = Object.keys(STATIC_TITLES).map((path) => ({
    url: `${BASE}${path === "/" ? "" : path}`,
  }));
  for (const p of projects) entries.push({ url: `${BASE}/projects/${p.slug}` });
  for (const post of getPosts()) {
    entries.push({ url: `${BASE}/blog/${post.slug}`, lastModified: post.date });
  }
  return entries;
}
