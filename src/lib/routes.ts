import { projects } from "@content/projects";
import { getPosts } from "@/lib/blog";

/**
 * The site's route inventory, built once from the content modules. The
 * visit log uses it to recognise real pages and the stats page uses it to
 * label them — previously each kept its own copy of the static route list,
 * and the sitemap a third.
 */
export const STATIC_TITLES: Record<string, string> = {
  "/": "Home",
  "/projects": "Projects",
  "/experience": "Experience",
  "/homelab": "Homelab",
  "/blog": "Blog",
  "/social": "Social",
};

/** Every page path on the site, mapped to the title the stats page shows. */
export function routeTitles(): Record<string, string> {
  const titles: Record<string, string> = { ...STATIC_TITLES };
  for (const p of projects) titles[`/projects/${p.slug}`] = `Project: ${p.name}`;
  for (const p of getPosts()) titles[`/blog/${p.slug}`] = `Post: ${p.title}`;
  return titles;
}

/** Every page path on the site, as a set. */
export function knownPaths(): Set<string> {
  return new Set(Object.keys(routeTitles()));
}
