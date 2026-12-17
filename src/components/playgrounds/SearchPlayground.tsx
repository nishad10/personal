"use client";

import { loadParts } from "@/lib/parts";
import { useEffect, useRef, useState } from "react";
import { buildIndex, search, type RawIndex, type SearchIndex, type SearchResult } from "@/lib/search";

const EXAMPLES = ["terror attack", "health insurance wall street", "nuclear weapons soviet union", "social security", "vector entropy"];

export default function SearchPlayground() {
  const [index, setIndex] = useState<SearchIndex | null>(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("terror attack");
  const [shown, setShown] = useState<{ query: string; result: SearchResult; ms: number } | null>(null);
  const first = useRef(true);

  useEffect(() => {
    let alive = true;
    loadParts<Omit<RawIndex, "counts"> & { parts: number }, RawIndex["counts"]>("debates-index")
      .then((d) => alive && setIndex(buildIndex({ ...d.head, counts: Object.assign({}, ...d.parts) })))
      .catch(() => alive && setError("The index could not be loaded. Reload the page to try again."));
    return () => {
      alive = false;
    };
  }, []);

  function run(q: string, idx = index) {
    if (!idx) return;
    const t0 = performance.now();
    const result = search(idx, q);
    setShown({ query: q, result, ms: performance.now() - t0 });
  }

  useEffect(() => {
    if (index && first.current) {
      first.current = false;
      run(query, index);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  const top = shown?.result.hits.slice(0, 5) ?? [];
  const best = top[0]?.score ?? 1;

  return (
    <div className="pg">
      <div className="pg-form one">
        <label>
          <span>Query</span>
          <input value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === "Enter" && run(query)} placeholder="a few words" autoComplete="off" spellCheck={false} />
        </label>
        <button className="btn primary" type="button" onClick={() => run(query)} disabled={!index}>
          {index ? "Search" : "Loading index…"}
        </button>
      </div>
      <div className="pg-presets" role="group" aria-label="Example queries">
        {EXAMPLES.map((q) => (
          <button key={q} type="button" className="chip pick" onClick={() => { setQuery(q); run(q); }}>{q}</button>
        ))}
      </div>

      <div aria-live="polite">
        {error ? <p className="pg-error">{error}</p> : null}
        {shown ? (
          <div className="pg-out se">
            {shown.result.terms.length > 0 ? (
              <div className="se-terms">
                <span className="k">Query after clean-up</span>
                <ul>
                  {shown.result.terms.map((t) => (
                    <li key={t.token} className={t.docs === 0 ? "miss" : ""}>
                      <code>{t.token}</code>
                      <small>{t.docs === 0 ? "in no debate" : `in ${t.docs} of ${index?.docs.length} debates · idf ${t.idf.toFixed(3)}`}</small>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="pg-note">Nothing is left of that query once common words are removed, so there is nothing to score.</p>
            )}
            {top.length > 0 ? (
              <ol className="se-hits">
                {top.map((h, i) => (
                  <li key={h.doc} className={i === 0 ? "best" : ""}>
                    <div className="row">
                      <span className="who"><strong>{h.title || h.doc}</strong><small>{h.doc}</small></span>
                      <code className="score">{h.score.toFixed(12)}</code>
                    </div>
                    <div className="bar" aria-hidden="true"><i style={{ width: `${Math.max(2, (h.score / best) * 100)}%` }} /></div>
                  </li>
                ))}
              </ol>
            ) : shown.result.terms.length > 0 ? (
              <p className="pg-note">
                No debate contains {shown.result.terms.length > 1 ? "any of those words" : "that word"}, or the only matches are words that appear in every debate and so carry no weight. The Python program prints <code>(None, 0.000000000000)</code> here.
              </p>
            ) : null}
            {top.length > 0 ? (
              <p className="pg-stat">
                {shown.result.hits.length} of {index?.docs.length} debates matched, scored in {shown.ms < 1 ? shown.ms.toFixed(2) : shown.ms.toFixed(1)} ms. The top line is what the Python program prints for this query.
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
      <p className="pg-credit">Documents: 30 US presidential debate transcripts, 1960 to 2012, from the project repo. Stopword list: NLTK.</p>
    </div>
  );
}
