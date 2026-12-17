/**
 * Builds the two data files the project playgrounds load:
 *   public/data/airports.json       from closestAirport's airports.dat (OpenFlights data)
 *   public/data/debates-index.json  from searchEngine's presidential_debates/ folder
 *
 * Usage (Node 24 or newer, which runs TypeScript files directly):
 *   node scripts/build-data.mts <path to closestAirport checkout> <path to searchEngine checkout>
 *
 * The JSON files are committed, so this only needs re-running if the source data changes.
 */
import fs from "node:fs";
import path from "node:path";
import { splitCsvLine, type AirportRow } from "../src/lib/airports.ts";
import { preprocess, type RawIndex } from "../src/lib/search.ts";

const [airportDir, searchDir] = process.argv.slice(2);
if (!airportDir || !searchDir) {
  console.error("usage: node scripts/build-data.mts <closestAirport dir> <searchEngine dir>");
  process.exit(1);
}
const here = path.dirname(new URL(import.meta.url).pathname);
const out = path.join(here, "..", "public", "data");
fs.mkdirSync(out, { recursive: true });

// ---- airports ----
const rows: AirportRow[] = [];
for (const line of fs.readFileSync(path.join(airportDir, "airports.dat"), "utf8").split("\n")) {
  const f = splitCsvLine(line);
  if (f.length < 8) continue;
  const lat = parseFloat(f[6]);
  const lon = parseFloat(f[7]);
  if (Number.isNaN(lat) || Number.isNaN(lon)) continue;
  rows.push([f[1], f[2], f[3], f[4] === "\\N" ? "" : f[4], lat, lon]);
}
writeParts("airports", { source: "OpenFlights airports.dat (https://openflights.org/data), Open Database License" }, chunk(rows, 900));
console.log(`airports.json: ${rows.length} airports`);

// ---- debates index ----
const stopwords = fs.readFileSync(path.join(here, "stopwords-en.txt"), "utf8").split("\n").map((s) => s.trim()).filter(Boolean);
const stop = new Set(stopwords);
const corpus = path.join(searchDir, "presidential_debates");
const docs = fs.readdirSync(corpus).filter((f) => f.endsWith(".txt")).sort();
const counts: Record<string, number[]> = Object.create(null);
// The 2012 transcripts have no title line, so theirs are written out here.
const untitled: Record<string, string> = {
  "2012-10-03.txt": "The First Obama-Romney Presidential Debate",
  "2012-10-16.txt": "The Second Obama-Romney Presidential Debate",
  "2012-10-22.txt": "The Third Obama-Romney Presidential Debate",
};
const titles: string[] = [];
docs.forEach((file, i) => {
  const text = fs.readFileSync(path.join(corpus, file), "utf8");
  const third = (text.split("\n")[2] ?? "").trim();
  titles.push(/Presidential Debate$/.test(third) ? third : untitled[file] ?? file);
  const perDoc = new Map<string, number>();
  for (const t of preprocess(text, stop)) perDoc.set(t, (perDoc.get(t) ?? 0) + 1);
  for (const [t, c] of perDoc) (counts[t] ??= []).push(i, c);
});
const index: RawIndex = {
  source: "US presidential debate transcripts from the searchEngine repo; stopword list from NLTK",
  docs,
  titles,
  stopwords,
  counts: Object.fromEntries(Object.keys(counts).sort().map((k) => [k, counts[k]])),
};
{
  const { counts: all, ...head } = index;
  const pieces = chunk(Object.entries(all), 1300).map((c) => Object.fromEntries(c));
  writeParts("debates-index", head, pieces);
}
console.log(`debates-index.json: ${docs.length} documents, ${Object.keys(counts).length} stems`);

/** Split a list into pieces of at most `size` items. */
function chunk<T>(list: T[], size: number): T[][] {
  const res: T[][] = [];
  for (let i = 0; i < list.length; i += size) res.push(list.slice(i, i + size));
  return res;
}

/** Write `<name>.json` (header plus a `parts` count) and `<name>.<i>.json` for each piece, replacing older pieces. */
function writeParts(name: string, head: object, pieces: unknown[]) {
  for (const f of fs.readdirSync(out)) if (f === `${name}.json` || (f.startsWith(`${name}.`) && f.endsWith(".json"))) fs.rmSync(path.join(out, f));
  fs.writeFileSync(path.join(out, `${name}.json`), JSON.stringify({ ...head, parts: pieces.length }));
  pieces.forEach((p, i) => fs.writeFileSync(path.join(out, `${name}.${i}.json`), JSON.stringify(p)));
}
