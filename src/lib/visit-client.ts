"use client";
/**
 * Browser side of the visit log. One request per page view, no cookies and nothing
 * stored in the visitor's browser. The response carries the page's view count, which
 * the blog post page shows.
 */
export const OWNER_KEY = "nishad10-stats-key";

const sent = new Map<string, Promise<number | null>>();

function isOwner(): boolean {
  // The site owner's browser (the one holding the stats key) is not counted.
  try {
    return Boolean(window.localStorage.getItem(OWNER_KEY));
  } catch {
    return false;
  }
}

/** Report a view of `path` (once per page load and path) and resolve to its view count. */
export function reportView(path: string): Promise<number | null> {
  const existing = sent.get(path);
  if (existing) return existing;
  const request = fetch("/api/visit", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ p: path, r: document.referrer || "", own: isOwner() }),
    keepalive: true,
    credentials: "omit",
  })
    .then((res) => (res.ok ? res.json() : null))
    .then((data: { views?: unknown } | null) => (data && typeof data.views === "number" ? data.views : null))
    .catch(() => null);
  sent.set(path, request);
  return request;
}
