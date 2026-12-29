/**
 * First-party visit log. Server only.
 *
 * What is kept per visit: time (to the second), page path, referrer host, country,
 * device class (desktop / mobile / tablet) and a visitor hash that changes every day.
 * What is never kept: IP addresses, cookies, full user agents.
 *
 * How it is stored, sized for Vercel's free tier:
 *  1. Each visit is appended to a small buffer in the Vercel Runtime Cache (cheap, fast).
 *  2. At most once an hour, and once a day from a cron job, the buffer is written to the
 *     store as (a) one raw log file, `log/YYYY/MM/<time>-<id>.ndjson`, and (b) an updated
 *     monthly summary, `agg/YYYY-MM.json`, with daily totals per page, country, referrer
 *     and device. Files are never deleted, so history is kept for as long as the store is.
 *
 * The daily visitor hash is sha256(random daily salt + IP + user agent). The salt lives
 * only in the runtime cache and is thrown away after two days, so a hash cannot be
 * turned back into an IP or linked from one day to the next.
 */
import { createHash, randomBytes } from "node:crypto";
import { getCache } from "@vercel/functions";
import { projects } from "@content/projects";
import { getPosts } from "@/lib/blog";
import { readText, storeKind, writeText } from "@/lib/visit-store";

// ---------- Types ----------

/** One logged visit. Short keys keep the raw log small. */
export type Visit = {
  /** Random id, so a line written twice after a failed flush can be spotted. */
  i: string;
  /** Time, ISO 8601 UTC, to the second. */
  t: string;
  /** Page path. */
  p: string;
  /** Referrer host ("" when there is none or it is this site). */
  r: string;
  /** Two-letter country code from Vercel ("" when unknown). */
  c: string;
  /** Device class. */
  d: "desktop" | "mobile" | "tablet";
  /** Daily visitor hash (16 hex characters). */
  h: string;
};

type Counts = Record<string, number>;

export type DaySummary = {
  views: number;
  /** Distinct daily visitor hashes. */
  visitors: number;
  /** Per page: v = views, u = distinct visitors that day. */
  paths: Record<string, { v: number; u: number }>;
  countries: Counts;
  referrers: Counts;
  devices: Counts;
  /** Working sets, only kept for today and yesterday so later flushes can de-duplicate. */
  _h?: string[];
  _hp?: string[];
  /** Ids of visits already counted in this day, so a re-flush never counts one twice. */
  _i?: string[];
};

export type MonthSummary = { month: string; updated: string; days: Record<string, DaySummary> };

type State = {
  v: 1;
  buf: Visit[];
  /** All-time views per page (flushed + buffered). null = not built yet. */
  totals: Counts | null;
  lastFlush: number;
  lastFail: number;
  salt: { day: string; value: string } | null;
  /** Last time each visitor hash + page was counted, to ignore quick reloads. Pruned after 10 s. */
  recent?: Record<string, number>;
  /** Store writes this month, to stay well inside the free allowance. */
  ops: { month: string; n: number };
};

// ---------- Settings ----------

/** First month that can contain data. */
const FIRST_MONTH = "2026-12";
const STATE_KEY = "nishad10-site:visitlog:state:v1";
const AGG_KEY = (m: string) => `nishad10-site:visitlog:agg:${m}`;
const CACHE_TTL = 60 * 60 * 24 * 30; // seconds
const FLUSH_EVERY_MS = 60 * 60 * 1000; // write to the store at most once an hour
const FLUSH_EVERY_SLOW_MS = 6 * 60 * 60 * 1000; // ...or every 6 hours once the month has been busy
const RETRY_AFTER_FAIL_MS = 10 * 60 * 1000;
const BUSY_MONTH_OPS = 1400; // Hobby allows 2,000 Blob writes a month
const MAX_BUFFER = 5000;
const MAX_PER_VISITOR_IN_BUFFER = 300;
const REPEAT_WINDOW_MS = 10 * 1000; // the same visitor reloading the same page within 10 s counts once

const BOT =
  /bot\b|bot\/|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|scrape|fetch|monitor|uptime|pingdom|statuscake|curl|wget|python|httpclient|okhttp|go-http|java\/|node|axios|postman|insomnia|facebookexternalhit|whatsapp|telegram|discord|slack|embedly|vercel|feed|rss|archive|scan|probe|check/i;

// ---------- Small helpers ----------

const cache = () => getCache();
const dayOf = (iso: string) => iso.slice(0, 10);
const monthOf = (iso: string) => iso.slice(0, 7);
const nowIso = () => new Date().toISOString().slice(0, 19) + "Z";
const bump = (o: Counts, k: string, n = 1) => { o[k] = (o[k] ?? 0) + n; };

export function isBot(userAgent: string | null): boolean {
  return !userAgent || userAgent.length < 20 || BOT.test(userAgent);
}

export function deviceClass(userAgent: string): Visit["d"] {
  if (/ipad|tablet|kindle|silk|playbook|android(?!.*mobi)/i.test(userAgent)) return "tablet";
  if (/mobi|iphone|ipod|android|windows phone/i.test(userAgent)) return "mobile";
  return "desktop";
}

let knownPaths: Set<string> | null = null;
/** Only real pages are logged; anything else is grouped as "(other)". */
export function normalisePath(input: unknown): string | null {
  if (typeof input !== "string" || !input.startsWith("/") || input.length > 200) return null;
  let p = input.split(/[?#]/)[0];
  if (p.length > 1 && p.endsWith("/")) p = p.slice(0, -1);
  if (p.startsWith("/stats") || p.startsWith("/api")) return null;
  if (!knownPaths) {
    knownPaths = new Set(["/", "/projects", "/experience", "/homelab", "/blog", "/social"]);
    for (const pr of projects) knownPaths.add(`/projects/${pr.slug}`);
    for (const po of getPosts()) knownPaths.add(`/blog/${po.slug}`);
  }
  return knownPaths.has(p) ? p : "(other)";
}

export function referrerHost(input: unknown, ownHost: string): string {
  if (typeof input !== "string" || !input) return "";
  try {
    const host = new URL(input).hostname.toLowerCase().replace(/^www\./, "");
    if (!host || host === ownHost.toLowerCase().replace(/^www\./, "") || host.length > 100) return "";
    return /^[a-z0-9.-]+$/.test(host) ? host : "";
  } catch {
    return "";
  }
}

async function loadState(): Promise<State> {
  const s = (await cache().get(STATE_KEY)) as State | null;
  if (s && s.v === 1 && Array.isArray(s.buf)) return s;
  return { v: 1, buf: [], totals: null, lastFlush: 0, lastFail: 0, salt: null, ops: { month: "", n: 0 } };
}

async function saveState(s: State): Promise<void> {
  await cache().set(STATE_KEY, s, { ttl: CACHE_TTL, name: "visit-log-state" });
}

function monthsSince(first: string, last: string): string[] {
  const out: string[] = [];
  let [y, m] = first.split("-").map(Number);
  const [ly, lm] = last.split("-").map(Number);
  while (y < ly || (y === ly && m <= lm)) {
    out.push(`${y}-${String(m).padStart(2, "0")}`);
    m += 1;
    if (m > 12) { m = 1; y += 1; }
  }
  return out;
}

async function loadMonth(month: string, fresh: boolean): Promise<MonthSummary | null> {
  if (!fresh) {
    const cached = (await cache().get(AGG_KEY(month))) as MonthSummary | null;
    if (cached && cached.month === month) return cached;
  }
  if (storeKind() === "none") return null;
  const text = await readText(`agg/${month}.json`);
  if (!text) return null;
  const parsed = JSON.parse(text) as MonthSummary;
  await cache().set(AGG_KEY(month), parsed, { ttl: CACHE_TTL, name: "visit-log-month" });
  return parsed;
}

/** Add visits to a month summary. Pure apart from mutating `sum`. Idempotent per visit id. */
export function addToMonth(sum: MonthSummary, visits: Visit[]): void {
  for (const v of visits) {
    const date = dayOf(v.t);
    const day = (sum.days[date] ??= { views: 0, visitors: 0, paths: {}, countries: {}, referrers: {}, devices: {}, _h: [], _hp: [], _i: [] });
    day._h ??= [];
    day._hp ??= [];
    day._i ??= [];
    // A flush that saved its summary but died before clearing the buffer
    // re-presents the same visits next time; count each id only once.
    if (day._i.includes(v.i)) continue;
    day._i.push(v.i);
    day.views += 1;
    const page = (day.paths[v.p] ??= { v: 0, u: 0 });
    page.v += 1;
    if (!day._h.includes(v.h)) { day._h.push(v.h); day.visitors += 1; }
    const hp = `${v.h}|${v.p}`;
    if (!day._hp.includes(hp)) { day._hp.push(hp); page.u += 1; }
    bump(day.countries, v.c || "unknown");
    bump(day.devices, v.d);
    if (v.r) bump(day.referrers, v.r);
  }
}

/** Drop the de-duplication sets from days that can no longer receive visits. */
function trimOldDays(sum: MonthSummary, today: string): void {
  const yesterday = new Date(Date.parse(`${today}T00:00:00Z`) - 86400000).toISOString().slice(0, 10);
  for (const [date, day] of Object.entries(sum.days)) {
    if (date !== today && date !== yesterday) { delete day._h; delete day._hp; delete day._i; }
  }
}

async function buildTotals(buffered: Visit[]): Promise<Counts> {
  const totals: Counts = {};
  for (const month of monthsSince(FIRST_MONTH, monthOf(nowIso()))) {
    const sum = await loadMonth(month, false);
    if (!sum) continue;
    for (const day of Object.values(sum.days)) for (const [p, c] of Object.entries(day.paths)) bump(totals, p, c.v);
  }
  for (const v of buffered) bump(totals, v.p);
  return totals;
}

// ---------- Recording ----------

export type RecordInput = { path: string; referrer: string; country: string; userAgent: string; ip: string };

/**
 * Add one visit to the buffer. Returns the all-time view count of the page (or null when
 * no store is connected yet) and whether the buffer is due to be written out.
 */
export async function recordVisit(input: RecordInput): Promise<{ views: number | null; due: boolean }> {
  const s = await loadState();
  const t = nowIso();
  const day = dayOf(t);
  if (!s.salt || s.salt.day !== day) s.salt = { day, value: randomBytes(24).toString("hex") };
  const h = createHash("sha256").update(`${s.salt.value}|${input.ip}|${input.userAgent}`).digest("hex").slice(0, 16);

  s.totals ??= await buildTotals(s.buf);

  const now = Date.now();
  const recent: Record<string, number> = {};
  for (const [k, at] of Object.entries(s.recent ?? {})) if (now - at < REPEAT_WINDOW_MS) recent[k] = at;
  const repeat = `${h}|${input.path}` in recent;
  if (!repeat) recent[`${h}|${input.path}`] = now;
  s.recent = recent;
  const mine = s.buf.reduce((n, b) => n + (b.h === h ? 1 : 0), 0);
  if (!repeat && mine < MAX_PER_VISITOR_IN_BUFFER && s.buf.length < MAX_BUFFER) {
    s.buf.push({ i: randomBytes(5).toString("hex"), t, p: input.path, r: input.referrer, c: input.country, d: deviceClass(input.userAgent), h });
    bump(s.totals, input.path);
  }
  await saveState(s);
  return { views: storeKind() === "none" ? null : (s.totals[input.path] ?? 0), due: flushDue(s, false) };
}

/** All-time views of a page without recording anything. */
export async function viewsOf(pagePath: string): Promise<number | null> {
  if (storeKind() === "none") return null;
  const s = await loadState();
  if (!s.totals) {
    s.totals = await buildTotals(s.buf);
    await saveState(s);
  }
  return s.totals[pagePath] ?? 0;
}

// ---------- Writing to the store ----------

function flushDue(s: State, fromCron: boolean): boolean {
  if (s.buf.length === 0 || storeKind() === "none") return false;
  const now = Date.now();
  if (now - s.lastFail < RETRY_AFTER_FAIL_MS) return false;
  const busy = s.ops.month === monthOf(nowIso()) && s.ops.n >= BUSY_MONTH_OPS;
  // The daily cron always gets its turn; visits trigger a write hourly, or every 6 hours in a busy month.
  const every = fromCron || !busy ? FLUSH_EVERY_MS : FLUSH_EVERY_SLOW_MS;
  return now - s.lastFlush >= every;
}

export type FlushResult = { flushed: number; reason?: string };

/** Write buffered visits to the store. `force` (owner only) skips the hourly spacing. */
export async function flush(fromCron = false, force = false): Promise<FlushResult> {
  const before = await loadState();
  if (storeKind() === "none") return { flushed: 0, reason: "no store connected" };
  if (before.buf.length === 0) return { flushed: 0, reason: "nothing buffered" };
  if (!force && !flushDue(before, fromCron)) return { flushed: 0, reason: "not due yet" };

  const batch = before.buf.slice();
  const stamp = nowIso();
  let writes = 0;
  try {
    // 1. Raw log: one file per flush, never rewritten.
    const name = `log/${stamp.slice(0, 4)}/${stamp.slice(5, 7)}/${stamp.replace(/[:]/g, "")}-${randomBytes(3).toString("hex")}.ndjson`;
    await writeText(name, batch.map((v) => JSON.stringify(v)).join("\n") + "\n", "application/x-ndjson");
    writes += 1;

    // 2. Monthly summaries.
    const byMonth = new Map<string, Visit[]>();
    for (const v of batch) byMonth.set(monthOf(v.t), [...(byMonth.get(monthOf(v.t)) ?? []), v]);
    for (const [month, visits] of byMonth) {
      const sum = (await loadMonth(month, true)) ?? { month, updated: stamp, days: {} };
      addToMonth(sum, visits);
      trimOldDays(sum, dayOf(stamp));
      sum.updated = stamp;
      await writeText(`agg/${month}.json`, JSON.stringify(sum), "application/json");
      writes += 1;
      await cache().set(AGG_KEY(month), sum, { ttl: CACHE_TTL, name: "visit-log-month" });
    }
  } catch (err) {
    const s = await loadState();
    s.lastFail = Date.now();
    await saveState(s);
    console.error("visit log: flush failed", err);
    return { flushed: 0, reason: "store write failed" };
  }

  // 3. Remove what was written from the buffer (visits that arrived meanwhile stay).
  const done = new Set(batch.map((v) => v.i));
  const s = await loadState();
  s.buf = s.buf.filter((v) => !done.has(v.i));
  s.lastFlush = Date.now();
  s.lastFail = 0;
  const month = monthOf(stamp);
  s.ops = s.ops.month === month ? { month, n: s.ops.n + writes } : { month, n: writes };
  await saveState(s);
  return { flushed: batch.length };
}

// ---------- Reading for the stats page ----------

export type StatsDay = Omit<DaySummary, "_h" | "_hp" | "_i"> & { date: string };
export type Stats = {
  store: ReturnType<typeof storeKind>;
  generated: string;
  /** Visits recorded but not yet written to the store (they are included in `days`). */
  pending: number;
  lastWrite: string | null;
  writesThisMonth: number;
  days: StatsDay[];
};

/** `fresh` re-reads the monthly summaries from the store itself instead of the cached copy. */
export async function readStats(fresh = false): Promise<Stats> {
  const s = await loadState();
  const generated = nowIso();
  const months = new Map<string, MonthSummary>();
  for (const month of monthsSince(FIRST_MONTH, monthOf(generated))) {
    const sum = await loadMonth(month, fresh);
    // Copy, so adding the buffered visits below never touches the cached summary.
    months.set(month, sum ? (JSON.parse(JSON.stringify(sum)) as MonthSummary) : { month, updated: generated, days: {} });
  }
  for (const v of s.buf) {
    const sum = months.get(monthOf(v.t));
    if (sum) addToMonth(sum, [v]);
  }
  const days: StatsDay[] = [];
  for (const sum of months.values()) {
    for (const [date, d] of Object.entries(sum.days)) {
      days.push({ date, views: d.views, visitors: d.visitors, paths: d.paths, countries: d.countries, referrers: d.referrers, devices: d.devices });
    }
  }
  days.sort((a, b) => (a.date < b.date ? -1 : 1));
  return {
    store: storeKind(),
    generated,
    pending: s.buf.length,
    lastWrite: s.lastFlush ? new Date(s.lastFlush).toISOString().slice(0, 19) + "Z" : null,
    writesThisMonth: s.ops.month === monthOf(generated) ? s.ops.n : 0,
    days,
  };
}
