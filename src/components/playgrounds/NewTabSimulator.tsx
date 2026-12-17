"use client";

import { useState } from "react";

/** Same list and same rules as `src/lib/subreddits.js` in the extension. */
const SUBREDDITS = ["wholesomememes", "Eyebleach", "aww", "rarepuppers", "tuckedinkitties"];
const IMAGE = /\.(jpe?g|png|webp|gif|bmp)(\?.*)?$/i;

type RedditPost = { data?: { url?: string; title?: string; permalink?: string; over_18?: boolean } };
type Shown =
  | { mode: "live"; sub: string; url: string; title: string; link: string; fetched: number; images: number }
  | { mode: "mock"; sub: string; art: number; reason: string };

const pick = <T,>(list: T[]): T => list[Math.floor(Math.random() * list.length)];

/** Placeholder pictures drawn for this site. They stand in for Reddit posts in mock mode. */
function Placeholder({ art }: { art: number }) {
  const common = { viewBox: "0 0 320 220", role: "img" as const };
  if (art === 0) {
    return (
      <svg {...common} aria-label="Drawing of a sleeping cat">
        <rect width="320" height="220" rx="14" fill="#141b29" />
        <ellipse cx="160" cy="150" rx="92" ry="44" fill="#f0b27a" />
        <circle cx="96" cy="128" r="36" fill="#f0b27a" />
        <path d="M68 104l6-30 22 18ZM124 104l-4-30-22 18Z" fill="#f0b27a" />
        <path d="M80 130q7 6 14 0M100 130q7 6 14 0" fill="none" stroke="#3b2a1d" strokeWidth="3" strokeLinecap="round" />
        <path d="M93 140l4 4 4-4" fill="none" stroke="#3b2a1d" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M236 160q40-6 34-40" fill="none" stroke="#f0b27a" strokeWidth="14" strokeLinecap="round" />
        <text x="250" y="70" fontSize="22" fill="#8b93ff" fontFamily="monospace">z</text>
        <text x="268" y="50" fontSize="16" fill="#8b93ff" fontFamily="monospace">z</text>
      </svg>
    );
  }
  if (art === 1) {
    return (
      <svg {...common} aria-label="Drawing of a happy dog">
        <rect width="320" height="220" rx="14" fill="#12201f" />
        <ellipse cx="160" cy="124" rx="62" ry="58" fill="#e8d5b5" />
        <ellipse cx="100" cy="100" rx="20" ry="40" fill="#a9825a" transform="rotate(18 100 100)" />
        <ellipse cx="220" cy="100" rx="20" ry="40" fill="#a9825a" transform="rotate(-18 220 100)" />
        <circle cx="140" cy="112" r="6" fill="#2a2018" /><circle cx="180" cy="112" r="6" fill="#2a2018" />
        <ellipse cx="160" cy="134" rx="10" ry="7" fill="#2a2018" />
        <path d="M142 148q18 18 36 0" fill="none" stroke="#2a2018" strokeWidth="3" strokeLinecap="round" />
        <path d="M152 156q8 16 16 0Z" fill="#f28b82" />
      </svg>
    );
  }
  if (art === 2) {
    return (
      <svg {...common} aria-label="Drawing of a kitten tucked into bed">
        <rect width="320" height="220" rx="14" fill="#1a1626" />
        <rect x="50" y="96" width="220" height="90" rx="12" fill="#3b3466" />
        <rect x="50" y="120" width="220" height="66" rx="12" fill="#8b93ff" />
        <rect x="64" y="84" width="84" height="40" rx="14" fill="#e9edf4" />
        <circle cx="106" cy="104" r="22" fill="#b9bfca" />
        <path d="M88 92l2-18 14 10ZM124 92l-2-18-14 10Z" fill="#b9bfca" />
        <path d="M96 104q4 4 8 0M108 104q4 4 8 0" fill="none" stroke="#2b2f3a" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M70 132h180" stroke="#aab0ff" strokeWidth="4" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg {...common} aria-label="Drawing of a duckling with a flower">
      <rect width="320" height="220" rx="14" fill="#10201a" />
      <ellipse cx="170" cy="150" rx="56" ry="40" fill="#f7d774" />
      <circle cx="124" cy="104" r="32" fill="#f7d774" />
      <circle cx="114" cy="98" r="5" fill="#2a2418" />
      <path d="M92 108l-22 6 22 8Z" fill="#f29d4b" />
      <path d="M232 170v-50" stroke="#5eead4" strokeWidth="4" strokeLinecap="round" />
      <circle cx="232" cy="112" r="9" fill="#f28b82" />
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={a} cx={232 + 15 * Math.cos((a * Math.PI) / 180)} cy={112 + 15 * Math.sin((a * Math.PI) / 180)} r="8" fill="#ffd1dc" />
      ))}
      <circle cx="232" cy="112" r="6" fill="#f7d774" />
    </svg>
  );
}

export default function NewTabSimulator() {
  const [checked, setChecked] = useState<Record<string, boolean>>(() => Object.fromEntries(SUBREDDITS.map((s) => [s, true])));
  const [mockOnly, setMockOnly] = useState(false);
  const [busy, setBusy] = useState(false);
  const [shown, setShown] = useState<Shown | null>(null);
  const [tabs, setTabs] = useState(0);

  async function openTab() {
    const ticked = SUBREDDITS.filter((s) => checked[s]);
    // The extension uses every subreddit when nothing is ticked.
    const sub = pick(ticked.length > 0 ? ticked : SUBREDDITS);
    setTabs((n) => n + 1);
    const mock = (reason: string) => setShown({ mode: "mock", sub, art: Math.floor(Math.random() * 4), reason });
    if (mockOnly) return mock("Placeholder mode is switched on, so Reddit was not asked.");

    setBusy(true);
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 7000);
    try {
      const res = await fetch(`https://www.reddit.com/r/${sub}/.json?limit=25&raw_json=1`, { signal: ctl.signal, credentials: "omit", referrerPolicy: "no-referrer" });
      if (!res.ok) throw new Error(`Reddit answered with status ${res.status}.`);
      const json = (await res.json()) as { data?: { children?: RedditPost[] } };
      const posts = json.data?.children ?? [];
      const images = posts.filter((p) => p.data && !p.data.over_18 && typeof p.data.url === "string" && IMAGE.test(p.data.url));
      if (images.length === 0) return mock(`Reddit answered, but none of the ${posts.length} posts linked straight to an image.`);
      const chosen = pick(images).data!;
      setShown({ mode: "live", sub, url: chosen.url!, title: chosen.title ?? "", link: `https://www.reddit.com${chosen.permalink ?? ""}`, fetched: posts.length, images: images.length });
    } catch (e) {
      const why = e instanceof Error && e.name === "AbortError" ? "Reddit took too long to answer." : e instanceof Error && /status/.test(e.message) ? e.message : "Reddit refused the request from this website (browsers block it unless Reddit allows it).";
      mock(why);
    } finally {
      clearTimeout(timer);
      setBusy(false);
    }
  }

  return (
    <div className="pg nt">
      <div className="nt-grid">
        <fieldset className="nt-popup">
          <legend>Extension popup</legend>
          {SUBREDDITS.map((s) => (
            <label key={s}>
              <input type="checkbox" checked={checked[s]} onChange={(e) => setChecked((c) => ({ ...c, [s]: e.target.checked }))} />
              <span>r/{s}</span>
            </label>
          ))}
          <label className="sep">
            <input type="checkbox" checked={mockOnly} onChange={(e) => setMockOnly(e.target.checked)} />
            <span>Placeholder art only (do not contact Reddit)</span>
          </label>
        </fieldset>

        <div className="nt-browser">
          <div className="nt-bar">
            <span className="dots" aria-hidden="true"><i /><i /><i /></span>
            <span className="tab">New Tab{tabs > 0 ? ` · ${tabs}` : ""}</span>
            <button type="button" className="plus" onClick={openTab} disabled={busy} aria-label="Open a new tab">+</button>
          </div>
          <div className="nt-view" aria-live="polite">
            {busy ? <p className="pg-note">Asking Reddit…</p> : null}
            {!busy && !shown ? <p className="pg-note">Press the button to open a new tab.</p> : null}
            {!busy && shown?.mode === "live" ? (
              <a href={shown.link} target="_blank" rel="noopener noreferrer" title="Open the Reddit post">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={shown.url} alt={shown.title || `Picture from r/${shown.sub}`} referrerPolicy="no-referrer" />
              </a>
            ) : null}
            {!busy && shown?.mode === "mock" ? (
              <div className="nt-mock">
                <span className="mock-tag">Mock · placeholder art</span>
                <Placeholder art={shown.art} />
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <div className="btn-row">
        <button className="btn primary" type="button" onClick={openTab} disabled={busy}>Open a new tab</button>
      </div>

      <div aria-live="polite">
        {shown?.mode === "live" ? (
          <p className="pg-stat">
            Live from Reddit: picked r/{shown.sub}, got {shown.fetched} posts, {shown.images} linked straight to an image and were not marked NSFW, and one of those is shown. The picture loads from Reddit and belongs to whoever posted it; click it to open the post.
          </p>
        ) : null}
        {shown?.mode === "mock" ? (
          <p className="pg-stat">
            <strong>This is a mock.</strong> Picked r/{shown.sub}. {shown.reason} The drawing above is a placeholder made for this site, not a Reddit post. The installed extension does not have this problem, because Chrome lets an extension ask Reddit directly.
          </p>
        ) : null}
      </div>
    </div>
  );
}
