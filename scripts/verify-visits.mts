/**
 * Checks the visit log's monthly aggregation, above all that it is
 * idempotent per visit id: a flush that saved its summary but died before
 * clearing the buffer re-presents the same visits on the next flush, and
 * they must not be counted twice (visitor counts were already protected
 * by the _h/_hp sets; view counts were not).
 *
 *   npx tsx scripts/verify-visits.mts
 */
import { addToMonth, type MonthSummary, type Visit } from "../src/lib/visits.ts";

let failures = 0;
function check(label: string, actual: unknown, expected: unknown) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (!ok) failures++;
  console.log(`${ok ? "ok  " : "FAIL"} ${label}: ${JSON.stringify(actual)}${ok ? "" : ` (expected ${JSON.stringify(expected)})`}`);
}

const visit = (i: string, p: string, h = "hash1"): Visit => ({
  i, t: "2026-12-20T10:00:00Z", p, r: "", c: "US", d: "desktop", h,
});

const sum: MonthSummary = { month: "2026-12", updated: "", days: {} };
const batch = [visit("aaa", "/"), visit("bbb", "/blog/x"), visit("ccc", "/", "hash2")];

addToMonth(sum, batch);
const day = sum.days["2026-12-20"];
check("first pass: views", day.views, 3);
check("first pass: visitors", day.visitors, 2);
check("first pass: / views", day.paths["/"].v, 2);
check("first pass: / visitors", day.paths["/"].u, 2);
check("first pass: countries", day.countries, { US: 3 });
check("first pass: devices", day.devices, { desktop: 3 });

// The re-flush: the exact same batch arrives again.
addToMonth(sum, batch);
check("re-flush: views unchanged", day.views, 3);
check("re-flush: visitors unchanged", day.visitors, 2);
check("re-flush: / views unchanged", day.paths["/"].v, 2);
check("re-flush: countries unchanged", day.countries, { US: 3 });

// A mixed batch: one already-counted visit plus one genuinely new one.
addToMonth(sum, [visit("aaa", "/"), visit("ddd", "/projects")]);
check("mixed batch: views", day.views, 4);
check("mixed batch: / views", day.paths["/"].v, 2);
check("mixed batch: /projects views", day.paths["/projects"].v, 1);
check("mixed batch: counted ids", day._i, ["aaa", "bbb", "ccc", "ddd"]);

if (failures) {
  console.error(`\n${failures} check(s) failed`);
  process.exit(1);
}
console.log("\nAll visit-aggregation checks passed.");
