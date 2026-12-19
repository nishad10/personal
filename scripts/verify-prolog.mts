/**
 * Checks the in-browser prologParentAI demo against a reference run of the
 * original program (SWI-Prolog + graphic.py).
 *
 *   node scripts/verify-prolog.mts
 *
 * The scripted answers are: Yes to playground, seasaw, cake and build (Yes to
 * the question and Yes to its follow-up, so those four count as liked), and No
 * to everything else. The expected sequence is the order the original program
 * asked its questions with those answers.
 */
import { createRequire } from "node:module";
import { PROLOG_PROGRAM } from "../src/lib/prolog-kb.ts";

const require = createRequire(import.meta.url);
const pl = require("tau-prolog");
require("tau-prolog/modules/lists")(pl);
require("tau-prolog/modules/promises")(pl);

const LIKED = new Set(["playground", "seasaw", "cake", "build"]);
const EXPECTED = [
  "playground", "seasaw", "toys", "cake", "toffee", "alphabet", "candy",
  "hideandseek", "sandwich", "sandbox", "pizza", "playmat", "cheerios",
  "cars", "veggies", "trains", "fries", "slides", "noodles", "build",
  "read", "meat", "draw", "argue_with_friends", "dance", "river",
  "argue_with_teachers", "well", "farm", "city",
];

const session = pl.create();
await session.promiseConsult(PROLOG_PROGRAM);

async function firstVar(goal: string, name: string): Promise<string | null> {
  await session.promiseQuery(goal);
  const a = await session.promiseAnswer();
  if (a === false || a === undefined) return null;
  const t = a.lookup(name);
  return t ? t.id : null;
}

async function allVars(goal: string, name: string): Promise<string[]> {
  await session.promiseQuery(goal);
  const out: string[] = [];
  let a;
  while ((a = await session.promiseAnswer()) !== false && a !== undefined) {
    const t = a.lookup(name);
    if (t) out.push(t.id);
  }
  return out;
}

async function assertz(fact: string) {
  await session.promiseQuery(`assertz(${fact}).`);
  await session.promiseAnswer();
}

const sequence: string[] = [];
let current: string | null = "playground";
while (current !== null) {
  sequence.push(current);
  if (LIKED.has(current)) {
    const followups = await allVars(`followup(${current}, Y).`, "Y");
    if (followups.length === 0) throw new Error(`no follow-up for ${current}`);
    await assertz(`like(${current})`);
  } else {
    await assertz(`dislike(${current})`);
  }
  await assertz(`history(${current})`);
  current = await firstVar(`ask(X, ${current}).`, "X");
  if (sequence.length > EXPECTED.length + 5) throw new Error("runaway sequence");
}

let bad = 0;
if (sequence.length !== EXPECTED.length) {
  console.log(`length: got ${sequence.length}, expected ${EXPECTED.length}`);
  bad++;
}
sequence.forEach((got, i) => {
  if (got !== EXPECTED[i]) {
    console.log(`step ${i}: got ${got}, expected ${EXPECTED[i]}`);
    bad++;
  }
});
if (new Set(sequence).size !== sequence.length) {
  console.log("sequence repeats an activity");
  bad++;
}
console.log(bad === 0 ? `OK: all ${EXPECTED.length} questions in the same order as the original program` : `${bad} mismatch(es)`);
process.exit(bad === 0 ? 0 : 1);
