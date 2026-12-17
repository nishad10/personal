"use client";

import { useEffect, useRef, useState } from "react";

/** The two settings the real program uses: `MATCH_THRESHOLD` and `ALERT_INTERVAL_SECONDS`. */
const THRESHOLD = 0.363;
const ALERT_INTERVAL = 30;

type Who = "nobody" | "known" | "stranger";
type Log = { t: number; text: string; kind: "info" | "alert" | "mail" | "held" };
type State = { t: number; who: Who; lastMail: number | null; mails: number; log: Log[]; sim: number };

// Example similarities, inside the ranges the real program produced in its tests:
// 0.92 to 0.99 for the right person, below 0.17 for someone else.
const SIM: Record<Exclude<Who, "nobody">, number[]> = { known: [0.94, 0.96, 0.93, 0.97], stranger: [0.11, 0.09, 0.14, 0.12] };

const start: State = { t: 0, who: "nobody", lastMail: null, mails: 0, log: [{ t: 0, text: "Camera started. Known faces: sam", kind: "info" }], sim: 0 };

/** One second of the camera loop: the same decisions the program makes. */
function tick(s: State, seconds = 1): State {
  let next = { ...s, log: s.log };
  for (let k = 0; k < seconds; k++) {
    const t = next.t + 1;
    let { lastMail, mails } = next;
    const log = [...next.log];
    let sim = next.sim;
    if (next.who !== "nobody") {
      sim = SIM[next.who][t % 4];
      if (sim < THRESHOLD) {
        if (lastMail === null || t - lastMail >= ALERT_INTERVAL) {
          lastMail = t;
          mails += 1;
          log.push({ t, text: `ALERT!! UNKNOWN FACE FOUND! Alert email ${mails} sent.`, kind: "mail" });
        } else if ((t - lastMail) % 10 === 0) {
          log.push({ t, text: `Unknown face still in view. Next email allowed in ${ALERT_INTERVAL - (t - lastMail)} s.`, kind: "held" });
        }
      }
    }
    next = { ...next, t, lastMail, mails, log: log.slice(-40), sim };
  }
  return next;
}

function enter(s: State, who: Who): State {
  if (who === s.who) return s;
  const text = who === "nobody" ? "Nobody in view." : who === "known" ? "A face came into view. Best match: sam." : "A face came into view. No known face reaches the cut-off.";
  return tick({ ...s, who, log: [...s.log, { t: s.t, text, kind: who === "stranger" ? "alert" : "info" }] });
}

function Scene({ who, sim }: { who: Who; sim: number }) {
  const known = who === "known";
  const colour = known ? "#5eead4" : "#f87171";
  return (
    <svg className="fm-scene" viewBox="0 0 320 220" role="img" aria-label={who === "nobody" ? "Drawing of an empty room seen by the camera" : known ? "Drawing of a face in a green box labelled sam" : "Drawing of a face in a red box labelled Unknown"}>
      <rect width="320" height="220" rx="12" fill="#0b1018" />
      <path d="M0 170h320" stroke="rgba(255,255,255,0.08)" />
      <rect x="22" y="40" width="60" height="78" rx="4" fill="none" stroke="rgba(255,255,255,0.1)" />
      <rect x="250" y="96" width="46" height="74" rx="4" fill="rgba(255,255,255,0.04)" />
      <circle cx="300" cy="18" r="4" fill="#f87171"><title>recording</title></circle>
      <text x="14" y="22" fontSize="10" fill="#7c8798" fontFamily="monospace">CAMERA 0 · drawing, not a real feed</text>
      {who !== "nobody" ? (
        <g>
          <path d="M104 220q0-58 56-58t56 58Z" fill={known ? "#31506b" : "#4a3b55"} />
          <circle cx="160" cy="112" r="40" fill={known ? "#e7b98f" : "#c99a7a"} />
          {known ? <path d="M120 106q4-44 40-44t40 44q-14-22-40-22t-40 22Z" fill="#3a2a22" /> : <path d="M118 100q2-34 42-34t42 34l-8-6h-68Z" fill="#20242c" />}
          <circle cx="146" cy="112" r="4" fill="#1d1a18" /><circle cx="174" cy="112" r="4" fill="#1d1a18" />
          <path d={known ? "M146 130q14 12 28 0" : "M148 134h24"} fill="none" stroke="#1d1a18" strokeWidth="3" strokeLinecap="round" />
          <rect x="112" y="62" width="96" height="104" fill="none" stroke={colour} strokeWidth="2.5" />
          <rect x="112" y="166" width="96" height="22" fill={colour} />
          <text x="160" y="181" textAnchor="middle" fontSize="12" fontWeight="700" fill="#07090d" fontFamily="monospace">{known ? "sam" : "Unknown"}</text>
          <text x="216" y="76" fontSize="10" fill={colour} fontFamily="monospace">{sim.toFixed(2)}</text>
        </g>
      ) : (
        <text x="160" y="124" textAnchor="middle" fontSize="12" fill="#7c8798" fontFamily="monospace">no face in view</text>
      )}
    </svg>
  );
}

export default function FaceMock() {
  const [s, setS] = useState<State>(start);
  const [playing, setPlaying] = useState(false);
  const logRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    if (!playing) return;
    const stop = () => document.hidden && setPlaying(false);
    document.addEventListener("visibilitychange", stop);
    // Four simulated seconds per real second.
    const id = setInterval(() => setS((x) => tick(x)), 250);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", stop);
    };
  }, [playing]);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [s.log.length]);

  const wait = s.lastMail === null ? 0 : Math.max(0, ALERT_INTERVAL - (s.t - s.lastMail));
  const clock = `${String(Math.floor(s.t / 60)).padStart(2, "0")}:${String(s.t % 60).padStart(2, "0")}`;

  return (
    <div className="pg fm">
      <div className="fm-grid">
        <div>
          <Scene who={s.who} sim={s.sim} />
          <div className="fm-who" role="group" aria-label="Who is in front of the camera">
            {(["nobody", "known", "stranger"] as Who[]).map((w) => (
              <button key={w} type="button" className={`chip pick${s.who === w ? " on" : ""}`} aria-pressed={s.who === w} onClick={() => setS((x) => enter(x, w))}>
                {w === "nobody" ? "Nobody" : w === "known" ? "Known face (sam)" : "Stranger"}
              </button>
            ))}
          </div>
        </div>
        <div className="fm-side">
          <dl className="fm-stats">
            <div><dt>Clock</dt><dd>{clock}</dd></div>
            <div><dt>Best similarity</dt><dd>{s.who === "nobody" ? "none" : `${s.sim.toFixed(2)} ${s.sim >= THRESHOLD ? "≥" : "<"} ${THRESHOLD}`}</dd></div>
            <div><dt>Alert emails</dt><dd>{s.mails}</dd></div>
            <div><dt>Next email allowed</dt><dd>{s.lastMail === null ? "now" : wait === 0 ? "now" : `in ${wait} s`}</dd></div>
          </dl>
          <div className="fm-meter" aria-hidden="true"><i style={{ width: `${s.lastMail === null ? 0 : (wait / ALERT_INTERVAL) * 100}%` }} /></div>
          <ol className="fm-log" ref={logRef} aria-label="Program output" aria-live="polite">
            {s.log.map((l, i) => (
              <li key={i} className={l.kind}><time>{String(l.t).padStart(3, " ")}s</time> {l.text}</li>
            ))}
          </ol>
        </div>
      </div>
      <div className="btn-row">
        <button className="btn primary" type="button" onClick={() => setPlaying((p) => !p)} aria-pressed={playing}>{playing ? "Pause clock" : "Run clock (4x)"}</button>
        <button className="btn" type="button" onClick={() => setS((x) => tick(x, 5))}>+5 seconds</button>
        <button className="btn" type="button" onClick={() => { setPlaying(false); setS(start); }}>Reset</button>
      </div>
      <p className="pg-stat">
        Try this: choose Stranger, and the first alert email goes out at once. Leave the stranger there and run the clock: the program keeps noticing, but the next email waits until 30 seconds have passed. The clock here runs four times faster than real time.
      </p>
    </div>
  );
}
