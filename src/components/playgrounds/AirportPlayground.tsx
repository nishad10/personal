"use client";

import { loadParts } from "@/lib/parts";
import { useEffect, useRef, useState } from "react";
import { nearestAirports, type AirportRow, type NearestResult } from "@/lib/airports";

const PRESETS: { label: string; lat: number; lon: number }[] = [
  { label: "Paris", lat: 48.8566, lon: 2.3522 },
  { label: "Sydney", lat: -33.8688, lon: 151.2093 },
  { label: "New York", lat: 40.7128, lon: -74.006 },
  { label: "Mumbai", lat: 19.076, lon: 72.8777 },
  { label: "Tokyo", lat: 35.6762, lon: 139.6503 },
  { label: "Reykjavik", lat: 64.1466, lon: -21.9426 },
  { label: "Middle of the Pacific", lat: -48.8767, lon: -123.3933 },
  { label: "South Pole", lat: -90, lon: 0 },
];

type Run = { lat: number; lon: number; result: NearestResult; ms: number };

/** Where each airport sits relative to the point, flattened onto a small local map. North is up. */
function Radar({ run }: { run: Run }) {
  const { lat, lon, result } = run;
  const max = Math.max(...result.results.map((r) => r.km), 1);
  const R = 88;
  const pts = result.results.map((r, i) => {
    let dLon = r.lon - lon;
    if (dLon > 180) dLon -= 360;
    if (dLon < -180) dLon += 360;
    const east = dLon * Math.cos((Math.PI * lat) / 180);
    const north = r.lat - lat;
    const len = Math.hypot(east, north) || 1;
    const d = (r.km / max) * R;
    return { x: 110 + (east / len) * d, y: 110 - (north / len) * d, i };
  });
  return (
    <svg className="radar" viewBox="0 0 220 220" role="img" aria-label="Sketch of where the five airports sit around the point. North is up.">
      {[0.33, 0.66, 1].map((f) => (
        <circle key={f} cx="110" cy="110" r={R * f} fill="none" stroke="rgba(255,255,255,0.1)" strokeDasharray="3 5" />
      ))}
      <text x="110" y="13" textAnchor="middle" fontSize="10" fill="#7c8798">N</text>
      {pts.map((p) => (
        <line key={`l${p.i}`} x1="110" y1="110" x2={p.x} y2={p.y} stroke="rgba(139,147,255,0.35)" />
      ))}
      {pts.map((p) => (
        <g key={`p${p.i}`}>
          <circle cx={p.x} cy={p.y} r="9" fill="#0d1117" stroke="#8b93ff" />
          <text x={p.x} y={p.y + 3.5} textAnchor="middle" fontSize="10" fill="#e9edf4">{p.i + 1}</text>
        </g>
      ))}
      <circle cx="110" cy="110" r="5" fill="#5eead4" />
    </svg>
  );
}

export default function AirportPlayground() {
  const [rows, setRows] = useState<AirportRow[] | null>(null);
  const [error, setError] = useState("");
  const [lat, setLat] = useState("48.8566");
  const [lon, setLon] = useState("2.3522");
  const [run, setRun] = useState<Run | null>(null);
  const first = useRef(true);

  useEffect(() => {
    let alive = true;
    loadParts<{ parts: number }, AirportRow[]>("airports")
      .then((d) => alive && setRows(d.parts.flat()))
      .catch(() => alive && setError("The airport list could not be loaded. Reload the page to try again."));
    return () => {
      alive = false;
    };
  }, []);

  function find(latText: string, lonText: string, data = rows) {
    if (!data) return;
    const la = Number(latText);
    const lo = Number(lonText);
    if (latText.trim() === "" || lonText.trim() === "" || Number.isNaN(la) || Number.isNaN(lo) || la < -90 || la > 90 || lo < -180 || lo > 180) {
      setError("Latitude must be a number between -90 and 90, and longitude between -180 and 180.");
      setRun(null);
      return;
    }
    setError("");
    const t0 = performance.now();
    const result = nearestAirports(data, la, lo);
    setRun({ lat: la, lon: lo, result, ms: performance.now() - t0 });
  }

  // Show the Paris example as soon as the data arrives.
  useEffect(() => {
    if (rows && first.current) {
      first.current = false;
      find(lat, lon, rows);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows]);

  return (
    <div className="pg">
      <div className="pg-form">
        <label>
          <span>Latitude</span>
          <input inputMode="decimal" value={lat} onChange={(e) => setLat(e.target.value)} onKeyDown={(e) => e.key === "Enter" && find(lat, lon)} aria-describedby="ap-hint" />
        </label>
        <label>
          <span>Longitude</span>
          <input inputMode="decimal" value={lon} onChange={(e) => setLon(e.target.value)} onKeyDown={(e) => e.key === "Enter" && find(lat, lon)} aria-describedby="ap-hint" />
        </label>
        <button className="btn primary" type="button" onClick={() => find(lat, lon)} disabled={!rows}>
          {rows ? "Find airports" : "Loading airports…"}
        </button>
      </div>
      <p className="pg-hint" id="ap-hint">Decimal degrees. South and west are negative.</p>
      <div className="pg-presets" role="group" aria-label="Example places">
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            className={`chip pick${lat === String(p.lat) && lon === String(p.lon) ? " on" : ""}`}
            aria-pressed={lat === String(p.lat) && lon === String(p.lon)}
            onClick={() => {
              setLat(String(p.lat));
              setLon(String(p.lon));
              find(String(p.lat), String(p.lon));
            }}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div aria-live="polite">
        {error ? <p className="pg-error">{error}</p> : null}
        {run ? (
          <div className="pg-out">
            <ol className="ap-list">
              {run.result.results.map((r, i) => (
                <li key={`${r.name}${i}`}>
                  <span className="n">{i + 1}</span>
                  <span className="who">
                    <strong>{r.name}</strong>
                    <small>{[r.city === r.name ? "" : r.city, r.country].filter(Boolean).join(", ")}{r.iata ? ` · ${r.iata}` : ""}</small>
                  </span>
                  <span className="d">
                    <strong>{r.miles.toFixed(2)} mi</strong>
                    <small>{r.km.toFixed(2)} km</small>
                  </span>
                </li>
              ))}
            </ol>
            <Radar run={run} />
            <p className="pg-stat">
              Measured {run.result.searched.toLocaleString("en-US")} of {run.result.total.toLocaleString("en-US")} airports in {run.ms < 1 ? run.ms.toFixed(2) : run.ms.toFixed(1)} ms.{" "}
              {run.result.searched === run.result.total
                ? "The box grew until it covered the whole list."
                : `The search box ended at ${run.result.radiusKm.toLocaleString("en-US")} km${run.result.passes > 1 ? ` after growing ${run.result.passes - 1} time${run.result.passes > 2 ? "s" : ""}` : ", the starting size"}.`}
            </p>
          </div>
        ) : null}
      </div>
      <p className="pg-credit">
        Airport data: <a href="https://openflights.org/data" target="_blank" rel="noopener noreferrer">OpenFlights</a> airports database, made available under the Open Database License.
      </p>
    </div>
  );
}
