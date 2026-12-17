/**
 * The searchEngine project, ported from Python to TypeScript so it can run in the browser.
 *
 * Same steps as `search_engine.py`: lower-case, keep runs of letters, drop English stopwords,
 * stem with the Porter stemmer (NLTK's variant, ported rule for rule), weigh with tf-idf and
 * rank by cosine similarity. `scripts/verify-search.mts` checks the results against the
 * Python program's output.
 *
 * This file has no imports so the build scripts can load it directly with Node.
 */

// ---------- Porter stemmer (NLTK_EXTENSIONS mode) ----------

const VOWELS = new Set(["a", "e", "i", "o", "u"]);

const POOL: Record<string, string> = {
  sky: "sky", skies: "sky", dying: "die", lying: "lie", tying: "tie", news: "news",
  innings: "inning", inning: "inning", outings: "outing", outing: "outing",
  cannings: "canning", canning: "canning", howe: "howe", proceed: "proceed",
  exceed: "exceed", succeed: "succeed",
};

function isConsonant(word: string, i: number): boolean {
  if (VOWELS.has(word[i])) return false;
  if (word[i] === "y") {
    let negate = false;
    while (i > 0 && word[i] === "y") {
      negate = !negate;
      i -= 1;
    }
    return !VOWELS.has(word[i]) !== negate;
  }
  return true;
}

function consonantFlags(word: string): boolean[] {
  const flags: boolean[] = [];
  for (let i = 0; i < word.length; i++) {
    const ch = word[i];
    if (VOWELS.has(ch)) flags.push(false);
    else if (ch === "y") flags.push(i === 0 ? true : !flags[i - 1]);
    else flags.push(true);
  }
  return flags;
}

function measure(stem: string): number {
  const f = consonantFlags(stem);
  let n = 0;
  for (let i = 0; i + 1 < f.length; i++) if (!f[i] && f[i + 1]) n++;
  return n;
}

const positive = (stem: string) => measure(stem) > 0;
const containsVowel = (stem: string) => consonantFlags(stem).some((c) => !c);

function endsDoubleConsonant(word: string): boolean {
  const n = word.length;
  return n >= 2 && word[n - 1] === word[n - 2] && isConsonant(word, n - 1);
}

function endsCvc(word: string): boolean {
  const n = word.length;
  return (
    (n >= 3 &&
      isConsonant(word, n - 3) &&
      !isConsonant(word, n - 2) &&
      isConsonant(word, n - 1) &&
      !"wxy".includes(word[n - 1])) ||
    (n === 2 && !isConsonant(word, 0) && isConsonant(word, 1))
  );
}

type Rule = [suffix: string, replacement: string, condition: ((stem: string) => boolean) | null];

function applyRules(word: string, rules: Rule[]): string {
  for (const [suffix, replacement, condition] of rules) {
    if (suffix === "*d" && endsDoubleConsonant(word)) {
      const stem = word.slice(0, -2);
      return condition === null || condition(stem) ? stem + replacement : word;
    }
    if (word.endsWith(suffix)) {
      const stem = suffix === "" ? word : word.slice(0, -suffix.length);
      return condition === null || condition(stem) ? stem + replacement : word;
    }
  }
  return word;
}

function step1a(word: string): string {
  if (word.endsWith("ies") && word.length === 4) return word.slice(0, -3) + "ie";
  return applyRules(word, [
    ["sses", "ss", null],
    ["ies", "i", null],
    ["ss", "ss", null],
    ["s", "", null],
  ]);
}

function step1b(word: string): string {
  if (word.endsWith("ied")) return word.slice(0, -3) + (word.length === 4 ? "ie" : "i");
  if (word.endsWith("eed")) {
    const stem = word.slice(0, -3);
    return measure(stem) > 0 ? stem + "ee" : word;
  }
  let inter = "";
  let ok = false;
  for (const suffix of ["ed", "ing"]) {
    if (word.endsWith(suffix)) {
      inter = word.slice(0, -suffix.length);
      if (containsVowel(inter)) {
        ok = true;
        break;
      }
    }
  }
  if (!ok) return word;
  const last = inter[inter.length - 1];
  return applyRules(inter, [
    ["at", "ate", null],
    ["bl", "ble", null],
    ["iz", "ize", null],
    ["*d", last, () => !"lsz".includes(last)],
    ["", "e", (stem) => measure(stem) === 1 && endsCvc(stem)],
  ]);
}

function step1c(word: string): string {
  return applyRules(word, [["y", "i", (stem) => stem.length > 1 && isConsonant(stem, stem.length - 1)]]);
}

function step2(word: string): string {
  if (word.endsWith("alli") && positive(word.slice(0, -4))) return step2(word.slice(0, -4) + "al");
  return applyRules(word, [
    ["ational", "ate", positive],
    ["tional", "tion", positive],
    ["enci", "ence", positive],
    ["anci", "ance", positive],
    ["izer", "ize", positive],
    ["bli", "ble", positive],
    ["alli", "al", positive],
    ["entli", "ent", positive],
    ["eli", "e", positive],
    ["ousli", "ous", positive],
    ["ization", "ize", positive],
    ["ation", "ate", positive],
    ["ator", "ate", positive],
    ["alism", "al", positive],
    ["iveness", "ive", positive],
    ["fulness", "ful", positive],
    ["ousness", "ous", positive],
    ["aliti", "al", positive],
    ["iviti", "ive", positive],
    ["biliti", "ble", positive],
    ["fulli", "ful", positive],
    ["logi", "log", () => positive(word.slice(0, -3))],
  ]);
}

function step3(word: string): string {
  return applyRules(word, [
    ["icate", "ic", positive],
    ["ative", "", positive],
    ["alize", "al", positive],
    ["iciti", "ic", positive],
    ["ical", "ic", positive],
    ["ful", "", positive],
    ["ness", "", positive],
  ]);
}

function step4(word: string): string {
  const gt1 = (stem: string) => measure(stem) > 1;
  return applyRules(word, [
    ["al", "", gt1],
    ["ance", "", gt1],
    ["ence", "", gt1],
    ["er", "", gt1],
    ["ic", "", gt1],
    ["able", "", gt1],
    ["ible", "", gt1],
    ["ant", "", gt1],
    ["ement", "", gt1],
    ["ment", "", gt1],
    ["ent", "", gt1],
    ["ion", "", (stem) => measure(stem) > 1 && (stem.endsWith("s") || stem.endsWith("t"))],
    ["ou", "", gt1],
    ["ism", "", gt1],
    ["ate", "", gt1],
    ["iti", "", gt1],
    ["ous", "", gt1],
    ["ive", "", gt1],
    ["ize", "", gt1],
  ]);
}

function step5a(word: string): string {
  if (word.endsWith("e")) {
    const stem = word.slice(0, -1);
    const m = measure(stem);
    if (m > 1) return stem;
    if (m === 1 && !endsCvc(stem)) return stem;
  }
  return word;
}

function step5b(word: string): string {
  return applyRules(word, [["ll", "l", () => measure(word.slice(0, -1)) > 1]]);
}

export function stem(word: string): string {
  const w = word.toLowerCase();
  if (Object.prototype.hasOwnProperty.call(POOL, w)) return POOL[w];
  if (w.length <= 2) return w;
  return step5b(step5a(step4(step3(step2(step1c(step1b(step1a(w))))))));
}

// ---------- Tokenising ----------

/** Lower-case, keep runs of the letters a to z, drop stopwords, stem. */
export function preprocess(text: string, stopwords: Set<string>): string[] {
  const out: string[] = [];
  for (const token of text.toLowerCase().match(/[a-z]+/g) ?? []) {
    if (!stopwords.has(token)) out.push(stem(token));
  }
  return out;
}

// ---------- tf-idf index ----------

/** What `public/data/debates-index.json` and its numbered pieces hold together: raw counts only, weights are worked out in the browser. */
export type RawIndex = {
  source: string;
  docs: string[];
  /** Debate title for each document, same order as `docs`. */
  titles: string[];
  stopwords: string[];
  /** stem -> [docNumber, count, docNumber, count, ...] */
  counts: Record<string, number[]>;
};

export type SearchIndex = {
  docs: string[];
  titles: string[];
  stopwords: Set<string>;
  /** stem -> Map(docNumber -> normalised tf-idf weight) */
  postings: Map<string, Map<number, number>>;
  idf: Map<string, number>;
};

const log10 = (x: number) => Math.log(x) / Math.log(10);

export function buildIndex(raw: RawIndex): SearchIndex {
  const n = raw.docs.length;
  const postings = new Map<string, Map<number, number>>();
  const idf = new Map<string, number>();
  const magnitude = new Array<number>(n).fill(0);

  for (const [token, flat] of Object.entries(raw.counts)) {
    const df = flat.length / 2;
    const tokenIdf = log10(n / df);
    idf.set(token, tokenIdf);
    const row = new Map<number, number>();
    for (let i = 0; i < flat.length; i += 2) {
      const w = (1 + log10(flat[i + 1])) * tokenIdf;
      row.set(flat[i], w);
      magnitude[flat[i]] += w * w;
    }
    postings.set(token, row);
  }
  for (const row of postings.values()) {
    for (const [doc, w] of row) if (magnitude[doc] > 0) row.set(doc, w / Math.sqrt(magnitude[doc]));
  }
  return { docs: raw.docs, titles: raw.titles ?? [], stopwords: new Set(raw.stopwords), postings, idf };
}

export type QueryTerm = { token: string; weight: number; idf: number; docs: number };
export type Hit = { doc: string; title: string; score: number; parts: { token: string; value: number }[] };
export type SearchResult = { terms: QueryTerm[]; hits: Hit[] };

/** Every matching document with its cosine similarity, best first. Ties go to the earlier filename. */
export function search(index: SearchIndex, query: string): SearchResult {
  const tokens = preprocess(query, index.stopwords);
  if (tokens.length === 0) return { terms: [], hits: [] };

  const counts = new Map<string, number>();
  for (const t of tokens) counts.set(t, (counts.get(t) ?? 0) + 1);
  const weights = new Map<string, number>();
  let total = 0;
  for (const [t, c] of counts) {
    const w = 1 + log10(c);
    weights.set(t, w);
    total += w * w;
  }

  const scores = new Map<number, number>();
  const parts = new Map<number, { token: string; value: number }[]>();
  const terms: QueryTerm[] = [];
  for (const [t, w] of weights) {
    const qw = w / Math.sqrt(total);
    const row = index.postings.get(t);
    terms.push({ token: t, weight: qw, idf: index.idf.get(t) ?? 0, docs: row ? row.size : 0 });
    if (!row) continue;
    for (const [doc, dw] of row) {
      scores.set(doc, (scores.get(doc) ?? 0) + qw * dw);
      if (!parts.has(doc)) parts.set(doc, []);
      parts.get(doc)!.push({ token: t, value: qw * dw });
    }
  }

  const hits = [...scores.entries()]
    .filter(([, s]) => s > 0)
    .sort((a, b) => b[1] - a[1] || (index.docs[a[0]] < index.docs[b[0]] ? -1 : 1))
    .map(([doc, score]) => ({ doc: index.docs[doc], title: index.titles[doc] ?? "", score, parts: parts.get(doc) ?? [] }));
  return { terms, hits };
}
