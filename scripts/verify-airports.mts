/**
 * Checks the TypeScript airport search three ways:
 *  1. the two examples printed in the closestAirport README (Paris and Sydney),
 *  2. a brute-force search that measures every airport,
 *  3. optionally, the compiled C++ program on the same points.
 *
 *   node scripts/verify-airports.mts [path to the built closestAirport binary] [path to airports.dat]
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { nearestAirports, nearestBruteForce, type AirportRow } from "../src/lib/airports.ts";

const here = path.dirname(new URL(import.meta.url).pathname);
const dataDir = path.join(here, "..", "public", "data");
function readParts(name: string) {
  const head = JSON.parse(fs.readFileSync(path.join(dataDir, `${name}.json`), "utf8"));
  const parts = Array.from({ length: head.parts }, (_, i) => JSON.parse(fs.readFileSync(path.join(dataDir, `${name}.${i}.json`), "utf8")));
  return { head, parts };
}
const rows = readParts("airports").parts.flat() as AirportRow[];
let bad = 0;

const readme: [string, number, number, [string, string][], number][] = [
  ["Paris", 48.8566, 2.3522, [["Paris-Le Bourget Airport", "8.785580"], ["Villacoublay-Vélizy (BA 107) Air Base", "9.264641"], ["Paris-Orly Airport", "9.293603"], ["Lognes Emerainville Airport", "12.693636"], ["Saint-Cyr-l'École Airport", "13.004167"]], 95],
  ["Sydney", -33.8688, 151.2093, [["Sydney Kingsford Smith International Airport", "5.654410"], ["Sydney Bankstown Airport", "13.263727"], ["RAAF Base Richmond", "30.814711"], ["Camden Airport", "32.203060"], ["Warnervale Airport", "45.256049"]], 21],
];
for (const [label, lat, lon, expected, searched] of readme) {
  const r = nearestAirports(rows, lat, lon);
  const got = r.results.map((x) => [x.name, x.miles.toFixed(6)]);
  const ok = JSON.stringify(got) === JSON.stringify(expected) && r.searched === searched && r.total === 7698;
  console.log(`${label}: ${ok ? "matches README" : "DIFFERS"} (searched ${r.searched} of ${r.total})`);
  if (!ok) { bad++; console.log(JSON.stringify(got)); }
}

// Seeded random points plus awkward ones: poles, the date line, mid-ocean.
let seed = 12345;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
const points: [number, number][] = [[90, 0], [-90, 0], [89.5, 170], [-89.9, -45], [0, 180], [0, -180], [-48.9, -123.4], [64.1, -21.9], [-17.5, -149.5], [71.3, -156.8], [0, 0], [-77.85, 166.67]];
for (let i = 0; i < 3000; i++) points.push([+(rnd() * 180 - 90).toFixed(4), +(rnd() * 360 - 180).toFixed(4)]);

for (const [lat, lon] of points) {
  const a = nearestAirports(rows, lat, lon).results.map((x) => x.km.toFixed(9));
  const b = nearestBruteForce(rows, lat, lon).map((x) => x.km.toFixed(9));
  if (JSON.stringify(a) !== JSON.stringify(b) && bad++ < 10) console.log(`BRUTE FORCE differs at ${lat} ${lon}`, a, b);
}
console.log(`box search vs brute force: ${points.length} points compared`);

const [bin, dat] = process.argv.slice(2);
if (bin && dat) {
  const input = points.map(([la, lo]) => `${la} ${lo} 0`).join("\n") + "\n-1 -1 -1\n";
  const out = execFileSync(bin, [dat], { input, encoding: "utf8", maxBuffer: 1 << 28 });
  const blocks = out.split("Enter your latitude").slice(1);
  let n = 0;
  points.forEach(([lat, lon], k) => {
    const names = [...blocks[k].matchAll(/Name of Airport :: (.*)\nDISTANCE\(Miles\) = ([\d.]+)/g)].map((m) => [m[1], m[2]]);
    const searched = Number(/Searched (\d+) of/.exec(blocks[k])?.[1]);
    const r = nearestAirports(rows, lat, lon);
    const mine = r.results.map((x) => [x.name, x.miles.toFixed(6)]);
    n++;
    // Airports at exactly the same distance can come out in either order, so compare the distances and the set of names.
    const same = JSON.stringify(mine.map((m) => m[1])) === JSON.stringify(names.map((m) => m[1])) && JSON.stringify(mine.map((m) => m[0]).sort()) === JSON.stringify(names.map((m) => m[0]).sort()) && r.searched === searched;
    if (!same && bad++ < 10) console.log(`C++ differs at ${lat} ${lon}`, JSON.stringify(mine), JSON.stringify(names), r.searched, searched);
  });
  console.log(`TypeScript vs compiled C++: ${n} points compared`);
}
console.log(bad === 0 ? "ALL MATCH" : `${bad} MISMATCHES`);
process.exit(bad === 0 ? 0 : 1);
