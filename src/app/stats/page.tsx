import type { Metadata } from "next";
import StatsView from "@/components/StatsView";
import { projects } from "@content/projects";
import { getPosts } from "@/lib/blog";

export const metadata: Metadata = { title: "Stats", robots: { index: false, follow: false } };

/** Private page: it shows nothing until the stats key is entered. Not linked from anywhere. */
export default function StatsPage() {
  const titles: Record<string, string> = {
    "/": "Home", "/projects": "Projects", "/experience": "Experience", "/homelab": "Homelab", "/blog": "Blog", "/social": "Social",
  };
  for (const p of projects) titles[`/projects/${p.slug}`] = `Project: ${p.name}`;
  for (const p of getPosts()) titles[`/blog/${p.slug}`] = `Post: ${p.title}`;
  return (
    <div className="wrap">
      <header className="page-head">
        <span className="eyebrow">Private</span>
        <h1>Visit stats</h1>
      </header>
      <StatsView titles={titles} />
    </div>
  );
}
