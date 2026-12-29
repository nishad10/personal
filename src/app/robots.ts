import type { MetadataRoute } from "next";

// Same origin as metadataBase in layout.tsx.
const BASE = "https://nishad10.vercel.app";

/** Everything public is crawlable; the stats page and APIs are not content. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/stats", "/api/"] }],
    sitemap: `${BASE}/sitemap.xml`,
  };
}
