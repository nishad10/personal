import { createHash, timingSafeEqual } from "node:crypto";
import { flush, readStats } from "@/lib/visits";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const headers = { "cache-control": "no-store", "x-robots-tag": "noindex" };
const digest = (s: string) => createHash("sha256").update(s).digest();

/** The key lives only in the STATS_KEY environment variable on Vercel, never in this repository. */
function allowed(request: Request): "ok" | "unset" | "denied" {
  const key = process.env.STATS_KEY;
  if (!key || key.length < 16) return "unset";
  const given = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  return given && timingSafeEqual(digest(given), digest(key)) ? "ok" : "denied";
}

function refuse(state: "unset" | "denied") {
  return state === "unset"
    ? Response.json({ error: "Stats are not set up yet: the STATS_KEY environment variable is missing." }, { status: 503, headers })
    : Response.json({ error: "Wrong key." }, { status: 401, headers });
}

/** Totals for the private /stats page. */
export async function GET(request: Request) {
  const state = allowed(request);
  if (state !== "ok") return refuse(state);
  const fresh = new URL(request.url).searchParams.get("fresh") === "1";
  return Response.json(await readStats(fresh), { headers });
}

/** "Save now": write buffered visits to the store without waiting for the hourly write. */
export async function POST(request: Request) {
  const state = allowed(request);
  if (state !== "ok") return refuse(state);
  return Response.json(await flush(false, true), { headers });
}
