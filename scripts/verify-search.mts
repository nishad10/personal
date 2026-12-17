/**
 * Checks the TypeScript search engine against reference output from the Python program.
 *
 *   node scripts/verify-search.mts <reference.json> [extra word->stem json]
 *
 * reference.json is produced by running the Python search_engine.py with NLTK and dumping
 * { stems: {word: stem}, docs: [...], counts: [{stem: count}], queries: {query: [[file, "score"], ...]} }.
 */
import fs from "node:fs";
import path from "node:path";
import { buildIndex, search, stem, type RawIndex } from "../src/lib/search.ts";

const here = path.dirname(new URL(import.meta.url).pathname);
const ref = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const dataDir = path.join(here, "..", "public", "data");
function readParts(name: string) {
  const head = JSON.parse(fs.readFileSync(path.join(dataDir, `${name}.json`), "utf8"));
  const parts = Array.from({ length: head.parts }, (_, i) => JSON.parse(fs.readFileSync(path.join(dataDir, `${name}.${i}.json`), "utf8")));
  return { head, parts };
}
const ri = readParts("debates-index");
const raw: RawIndex = { ...ri.head, counts: Object.assign({}, ...ri.parts) };
let bad = 0;

const stemSets: Record<string, string>[] = [ref.stems];
if (process.argv[3]) stemSets.push(JSON.parse(fs.readFileSync(process.argv[3], "utf8")));
let nStems = 0;
for (const set of stemSets) {
  for (const [w, s] of Object.entries(set)) {
    nStems++;
    if (stem(w) !== s) {
      if (bad++ < 20) console.log(`STEM ${w}: ts=${stem(w)} nltk=${s}`);
    }
  }
}
console.log(`stems compared: ${nStems}`);

if (JSON.stringify(raw.docs) !== JSON.stringify(ref.docs)) { bad++; console.log("doc list differs"); }
let nCounts = 0;
ref.counts.forEach((c: Record<string, number>, d: number) => {
  for (const [t, n] of Object.entries(c)) {
    nCounts++;
    const flat = raw.counts[t] ?? [];
    let got = 0;
    for (let i = 0; i < flat.length; i += 2) if (flat[i] === d) got = flat[i + 1];
    if (got !== n && bad++ < 20) console.log(`COUNT doc ${d} ${t}: ts=${got} py=${n}`);
  }
});
const tsPairs = Object.values(raw.counts).reduce((a, f) => a + f.length / 2, 0);
if (tsPairs !== nCounts) { bad++; console.log(`pair totals differ ts=${tsPairs} py=${nCounts}`); }
console.log(`(document, stem) counts compared: ${nCounts}`);

const index = buildIndex(raw);
let nQ = 0, nRows = 0, maxDiff = 0;
for (const [q, expected] of Object.entries(ref.queries) as [string, [string, string][]][]) {
  nQ++;
  const got = search(index, q).hits.map((h) => [h.doc, h.score.toFixed(12)]);
  // Compare every row. Rows whose 12-decimal scores tie may legitimately swap, so compare as sorted text too.
  const a = got.map((r) => r.join(" ")).sort().join("|");
  const b = expected.map((r) => r.join(" ")).sort().join("|");
  nRows += expected.length;
  got.forEach((r, i) => { if (expected[i]) maxDiff = Math.max(maxDiff, Math.abs(Number(r[1]) - Number(expected[i][1]))); });
  if (a !== b || (got[0]?.[0] ?? "") !== (expected[0]?.[0] ?? "")) {
    if (bad++ < 20) console.log(`QUERY "${q}": ts=${JSON.stringify(got.slice(0, 3))} py=${JSON.stringify(expected.slice(0, 3))}`);
  }
}
console.log(`queries compared: ${nQ} (${nRows} result rows), largest score difference at 12 decimals: ${maxDiff}`);
for (const q of ["terror attack", "health insurance wall street"]) {
  const h = search(index, q).hits[0];
  console.log(`${q} -> (${h.doc}, ${h.score.toFixed(12)})`);
}
console.log(bad === 0 ? "ALL MATCH" : `${bad} MISMATCHES`);
process.exit(bad === 0 ? 0 : 1);
