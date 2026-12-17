import { waitUntil } from "@vercel/functions";
import { flush, isBot, normalisePath, recordVisit, referrerHost, viewsOf } from "@/lib/visits";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

/**
 * Called once per page view by the VisitBeacon component.
 * Reads the IP only to compute the daily visitor hash; the IP itself is never stored or logged.
 */
export async function POST(request: Request) {
  const h = request.headers;
  const host = (h.get("x-forwarded-host") ?? h.get("host") ?? "").split(":")[0];

  // Only accept calls made by this site's own pages.
  const site = h.get("sec-fetch-site");
  const origin = h.get("origin");
  if ((site && site !== "same-origin") || (origin && safeHost(origin) !== host)) return json({ ok: false }, 403);

  let body: { p?: unknown; r?: unknown; own?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return json({ ok: false }, 400);
  }
  const path = normalisePath(body.p);
  if (!path) return json({ ok: false }, 400);

  const userAgent = h.get("user-agent");
  if (isBot(userAgent)) return json({ ok: true, counted: false, views: null });

  try {
    // Do Not Track, Global Privacy Control, and the site owner's own browser: never logged.
    const optedOut = h.get("dnt") === "1" || h.get("sec-gpc") === "1" || body.own === true;
    if (optedOut) return json({ ok: true, counted: false, views: await viewsOf(path) });

    const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "unknown";
    const country = (h.get("x-vercel-ip-country") ?? "").toUpperCase();
    const result = await recordVisit({
      path,
      referrer: referrerHost(body.r, host),
      country: /^[A-Z]{2}$/.test(country) ? country : "",
      userAgent: userAgent as string,
      ip,
    });
    if (result.due) waitUntil(flush().catch(() => undefined));
    return json({ ok: true, counted: true, views: result.views });
  } catch (err) {
    console.error("visit log: record failed", err instanceof Error ? err.message : "unknown error");
    return json({ ok: false, views: null });
  }
}

function safeHost(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return "";
  }
}
