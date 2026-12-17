"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { OWNER_KEY } from "@/lib/visit-client";

type Counts = Record<string, number>;
type Day = { date: string; views: number; visitors: number; paths: Record<string, { v: number; u: number }>; countries: Counts; referrers: Counts; devices: Counts };
type Stats = { store: string; generated: string; pending: number; lastWrite: string | null; writesThisMonth: number; days: Day[] };

const RANGES = [
  { id: "7", label: "Last 7 days", days: 7 },
  { id: "30", label: "Last 30 days", days: 30 },
  { id: "365", label: "Last 12 months", days: 365 },
  { id: "all", label: "All time", days: 0 },
] as const;

const fmt = (n: number) => n.toLocaleString("en-US");
const add = (into: Counts, from: Counts) => { for (const [k, n] of Object.entries(from)) into[k] = (into[k] ?? 0) + n; };
const top = (c: Counts, n = 12) => Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, n);

function Bars({ rows, total }: { rows: [string, number][]; total: number }) {
  if (rows.length === 0) return <p className="st-empty">Nothing yet.</p>;
  return (
    <ul className="st-bars">
      {rows.map(([label, n]) => (
        <li key={label}>
          <span className="st-bar" style={{ width: `${total ? Math.max(2, (n / total) * 100) : 0}%` }} />
          <span className="st-lb">{label}</span>
          <span className="st-n">{fmt(n)}</span>
        </li>
      ))}
    </ul>
  );
}

export default function StatsView({ titles }: { titles: Record<string, string> }) {
  const [key, setKey] = useState("");
  const [entry, setEntry] = useState("");
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [range, setRange] = useState<(typeof RANGES)[number]["id"]>("30");

  const load = useCallback(async (k: string) => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/stats", { headers: { authorization: `Bearer ${k}` }, cache: "no-store" });
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { error?: string } | null;
        setError(body?.error ?? `Could not load stats (${res.status}).`);
        setStats(null);
        if (res.status === 401) { window.localStorage.removeItem(OWNER_KEY); setKey(""); }
        return;
      }
      window.localStorage.setItem(OWNER_KEY, k);
      setKey(k);
      setStats((await res.json()) as Stats);
    } catch {
      setError("Could not reach the site.");
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    const saved = window.localStorage.getItem(OWNER_KEY);
    if (saved) void load(saved);
  }, [load]);

  const saveNow = async () => {
    setBusy(true);
    try {
      await fetch("/api/stats", { method: "POST", headers: { authorization: `Bearer ${key}` } });
    } finally {
      await load(key);
    }
  };

  const view = useMemo(() => {
    if (!stats) return null;
    const span = RANGES.find((r) => r.id === range)?.days ?? 0;
    const from = span ? new Date(Date.now() - (span - 1) * 86400000).toISOString().slice(0, 10) : "";
    const days = stats.days.filter((d) => d.date >= from);
    const pages: Record<string, { v: number; u: number }> = {};
    const countries: Counts = {}, referrers: Counts = {}, devices: Counts = {}, months: Counts = {};
    let views = 0, visitors = 0;
    for (const d of days) {
      views += d.views;
      visitors += d.visitors;
      for (const [p, c] of Object.entries(d.paths)) {
        const row = (pages[p] ??= { v: 0, u: 0 });
        row.v += c.v;
        row.u += c.u;
      }
      add(countries, d.countries);
      add(referrers, d.referrers);
      add(devices, d.devices);
    }
    for (const d of stats.days) months[d.date.slice(0, 7)] = (months[d.date.slice(0, 7)] ?? 0) + d.views;
    const pageRows = Object.entries(pages).sort((a, b) => b[1].v - a[1].v);
    const recent = days.slice(-60);
    return { views, visitors, pageRows, countries, referrers, devices, months, recent, peak: Math.max(1, ...recent.map((d) => d.views)) };
  }, [stats, range]);

  if (!stats || !view) {
    return (
      <div className="card st-login">
        <div className="card-body">
          <p>Enter the stats key to see the numbers. It stays in this browser, and this browser&apos;s own visits stop being counted.</p>
          <div className="st-row">
            <input
              type="password" value={entry} autoComplete="off" spellCheck={false} aria-label="Stats key" placeholder="Stats key"
              onChange={(e) => setEntry(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && entry) void load(entry.trim()); }}
            />
            <button className="btn primary" type="button" disabled={busy || !entry} onClick={() => void load(entry.trim())}>
              {busy ? "Checking" : "Open"}
            </button>
          </div>
          {error ? <p className="st-error" role="alert">{error}</p> : null}
        </div>
      </div>
    );
  }

  const posts = view.pageRows.filter(([p]) => p.startsWith("/blog/"));
  return (
    <div className="st">
      <div className="st-tools">
        <div className="st-tabs" role="group" aria-label="Period">
          {RANGES.map((r) => (
            <button key={r.id} type="button" className={r.id === range ? "on" : ""} aria-pressed={r.id === range} onClick={() => setRange(r.id)}>{r.label}</button>
          ))}
        </div>
        <div className="st-row">
          <button className="btn" type="button" disabled={busy} onClick={() => void load(key)}>Refresh</button>
          <button className="btn" type="button" onClick={() => { window.localStorage.removeItem(OWNER_KEY); setKey(""); setStats(null); setEntry(""); }}>Lock</button>
        </div>
      </div>

      <div className="st-cards">
        <div className="card"><div className="card-body"><span className="st-k">Page views</span><strong>{fmt(view.views)}</strong></div></div>
        <div className="card"><div className="card-body"><span className="st-k">Visitors (daily uniques, added up)</span><strong>{fmt(view.visitors)}</strong></div></div>
        <div className="card"><div className="card-body"><span className="st-k">Blog post views</span><strong>{fmt(posts.reduce((n, [, c]) => n + c.v, 0))}</strong></div></div>
      </div>

      <section className="card"><div className="card-body">
        <h2>Views per day</h2>
        {view.recent.length === 0 ? <p className="st-empty">Nothing yet.</p> : (
          <div className="st-chart" role="img" aria-label="Views per day">
            {view.recent.map((d) => (
              <span key={d.date} title={`${d.date}: ${d.views} views, ${d.visitors} visitors`} style={{ height: `${Math.max(3, (d.views / view.peak) * 100)}%` }} />
            ))}
          </div>
        )}
        {view.recent.length > 0 ? <p className="st-note">{view.recent[0].date} to {view.recent[view.recent.length - 1].date}. Hover a bar for the day.</p> : null}
      </div></section>

      <section className="card"><div className="card-body">
        <h2>Pages and posts</h2>
        {view.pageRows.length === 0 ? <p className="st-empty">Nothing yet.</p> : (
          <div className="st-scroll">
            <table className="st-table">
              <thead><tr><th>Page</th><th>Views</th><th>Visitors</th></tr></thead>
              <tbody>
                {view.pageRows.map(([p, c]) => (
                  <tr key={p}><td><span>{titles[p] ?? p}</span><code>{p}</code></td><td>{fmt(c.v)}</td><td>{fmt(c.u)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div></section>

      <div className="st-grid">
        <section className="card"><div className="card-body"><h2>Came from</h2><Bars rows={top(view.referrers)} total={view.views} /></div></section>
        <section className="card"><div className="card-body"><h2>Countries</h2><Bars rows={top(view.countries)} total={view.views} /></div></section>
        <section className="card"><div className="card-body"><h2>Devices</h2><Bars rows={top(view.devices)} total={view.views} /></div></section>
        <section className="card"><div className="card-body"><h2>Views by month (all time)</h2><Bars rows={Object.entries(view.months).sort().reverse()} total={Math.max(1, ...Object.values(view.months))} /></div></section>
      </div>

      <p className="st-note">
        {stats.store === "none" ? "No store is connected yet, so visits are only being held temporarily. " : ""}
        {fmt(stats.pending)} recent {stats.pending === 1 ? "visit is" : "visits are"} waiting to be saved (included above).
        {stats.lastWrite ? ` Last saved ${stats.lastWrite.replace("T", " ").replace("Z", " UTC")}.` : " Nothing saved yet."}
        {` ${fmt(stats.writesThisMonth)} store writes this month.`}{" "}
        {stats.pending > 0 && stats.store !== "none" ? <button type="button" className="st-link" disabled={busy} onClick={() => void saveNow()}>Save now</button> : null}
      </p>
    </div>
  );
}
