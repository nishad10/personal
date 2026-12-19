"use client";

import type { TauSession } from "tau-prolog";
import type plType from "tau-prolog";
import { useEffect, useRef, useState } from "react";
import { PROLOG_PROGRAM } from "@/lib/prolog-kb";

const POSITIVE = ["Good boy!", "Wow", "Nice!", "Makes sense.", "Cool"];
const NEGATIVE = ["Really?", "Its fine", "Oh!", "Well its in the past now."];
const TOTAL = 30;

type Phase = "loading" | "question" | "followup" | "overall" | "done" | "error";
type Entry = { q: string; a: string };

function pick(list: string[]) {
  return list[Math.floor(Math.random() * list.length)];
}

function consult(session: TauSession, program: string) {
  return new Promise<void>((resolve, reject) => {
    session.consult(program, { success: () => resolve(), error: reject });
  });
}

function query(session: TauSession, goal: string) {
  return new Promise<void>((resolve, reject) => {
    session.query(goal, { success: () => resolve(), error: reject });
  });
}

/** One answer's binding for `name`, or null when the goal has no (more) answers. */
function nextAnswer(session: TauSession, name: string) {
  return new Promise<string | null>((resolve, reject) => {
    session.answer({
      success: (a) => {
        const t = a.lookup(name);
        resolve(t ? t.id : null);
      },
      fail: () => resolve(null),
      error: reject,
      limit: () => resolve(null),
    });
  });
}

async function firstAnswer(session: TauSession, goal: string, name: string) {
  await query(session, goal);
  return nextAnswer(session, name);
}

async function allAnswers(session: TauSession, goal: string, name: string) {
  await query(session, goal);
  const out: string[] = [];
  for (;;) {
    const v = await nextAnswer(session, name);
    if (v === null) return out;
    out.push(v);
  }
}

async function assertz(session: TauSession, fact: string) {
  await query(session, `assertz(${fact}).`);
  await nextAnswer(session, ""); // consume the (empty) success answer
}

export default function PrologPlayground() {
  const plRef = useRef<typeof plType | null>(null);
  const sessionRef = useRef<TauSession | null>(null);
  const moodRef = useRef(true);
  const currentRef = useRef("playground");

  const [phase, setPhase] = useState<Phase>("loading");
  const [busy, setBusy] = useState(false);
  const [question, setQuestion] = useState("");
  const [log, setLog] = useState<Entry[]>([]);
  const [liked, setLiked] = useState<string[]>([]);
  const [disliked, setDisliked] = useState<string[]>([]);
  const [finalText, setFinalText] = useState("");
  const [runId, setRunId] = useState(0);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const plMod = await import("tau-prolog");
        const pl = (plMod.default ?? plMod) as typeof plType;
        const listsMod = await import("tau-prolog/modules/lists.js");
        (listsMod.default ?? listsMod)(pl);
        if (!alive) return;
        plRef.current = pl;
        const session = pl.create();
        await consult(session, PROLOG_PROGRAM);
        if (!alive) return;
        sessionRef.current = session;
        moodRef.current = true;
        currentRef.current = "playground";
        setLog([]);
        setLiked([]);
        setDisliked([]);
        setFinalText("");
        setQuestion("Welcome back! Was there playground today");
        setPhase("question");
      } catch {
        if (alive) setPhase("error");
      }
    })();
    return () => {
      alive = false;
    };
  }, [runId]);

  async function advance(after: string) {
    const session = sessionRef.current;
    if (!session) return;
    const next = await firstAnswer(session, `ask(X, ${after}).`, "X");
    if (next === null) {
      setQuestion("So overall was it a fun day!");
      setPhase("overall");
      return;
    }
    currentRef.current = next;
    const reaction = pick(moodRef.current ? POSITIVE : NEGATIVE);
    setQuestion(`${reaction} Was there ${next} today`);
    setPhase("question");
  }

  async function answerQuestion(yes: boolean) {
    const session = sessionRef.current;
    if (!session || busy) return;
    setBusy(true);
    try {
      const current = currentRef.current;
      setLog((l) => [...l, { q: question, a: yes ? "Yes" : "No" }]);
      if (yes) {
        const followups = await allAnswers(session, `followup(${current}, Y).`, "Y");
        const fu = followups[Math.floor(Math.random() * followups.length)];
        setQuestion(`Did you ${fu.replace(/_/g, " ")}?`);
        setPhase("followup");
      } else {
        await assertz(session, `dislike(${current})`);
        setDisliked((d) => [...d, current]);
        moodRef.current = false;
        await assertz(session, `history(${current})`);
        await advance(current);
      }
    } catch {
      setPhase("error");
    } finally {
      setBusy(false);
    }
  }

  async function answerFollowup(yes: boolean) {
    const session = sessionRef.current;
    if (!session || busy) return;
    setBusy(true);
    try {
      const current = currentRef.current;
      setLog((l) => [...l, { q: question, a: yes ? "Yes" : "No" }]);
      if (yes) {
        await assertz(session, `like(${current})`);
        setLiked((d) => [...d, current]);
        moodRef.current = true;
      } else {
        await assertz(session, `dislike(${current})`);
        setDisliked((d) => [...d, current]);
        moodRef.current = false;
      }
      await assertz(session, `history(${current})`);
      await advance(current);
    } catch {
      setPhase("error");
    } finally {
      setBusy(false);
    }
  }

  function answerOverall(yes: boolean) {
    setLog((l) => [...l, { q: question, a: yes ? "Yes" : "No" }]);
    setFinalText(yes ? "Nice now have some rest you did good!" : "Aw its ok baby lets go shopping and eat Ice Cream!");
    setPhase("done");
  }

  const asked = liked.length + disliked.length;

  return (
    <div className="pg">
      {phase === "loading" ? <p className="pg-note">Loading the Prolog knowledge base…</p> : null}
      {phase === "error" ? <p className="pg-error">The Prolog interpreter could not be loaded. Reload the page to try again.</p> : null}

      {log.length > 0 ? (
        <ol className="pg-chat-log">
          {log.map((e, i) => (
            <li key={i}>
              <span className="q">{e.q}</span>
              <span className="a">{e.a}</span>
            </li>
          ))}
        </ol>
      ) : null}

      {phase === "question" || phase === "followup" || phase === "overall" ? (
        <div className="pg-chat-turn" aria-live="polite">
          <p className="pg-chat-q">{question}</p>
          <div className="pg-chat-btns">
            <button
              className="btn primary"
              type="button"
              disabled={busy}
              onClick={() => (phase === "question" ? answerQuestion(true) : phase === "followup" ? answerFollowup(true) : answerOverall(true))}
            >
              Yes
            </button>
            <button
              className="btn"
              type="button"
              disabled={busy}
              onClick={() => (phase === "question" ? answerQuestion(false) : phase === "followup" ? answerFollowup(false) : answerOverall(false))}
            >
              No
            </button>
          </div>
        </div>
      ) : null}

      {phase === "done" ? (
        <div className="pg-chat-turn" aria-live="polite">
          <p className="pg-chat-q">{finalText}</p>
          <div className="pg-chat-btns">
            <button className="btn primary" type="button" onClick={() => { setPhase("loading"); setRunId((n) => n + 1); }}>
              Start again
            </button>
          </div>
        </div>
      ) : null}

      {phase !== "loading" && phase !== "error" ? (
        <div className="pg-chat-tally">
          <p className="pg-stat">
            Asked {asked} of {TOTAL} activities.
          </p>
          {liked.length > 0 ? (
            <p className="pg-stat">Liked: {liked.map((x) => (<code key={x}>{x} </code>))}</p>
          ) : null}
          {disliked.length > 0 ? (
            <p className="pg-stat">Didn&apos;t like: {disliked.map((x) => (<code key={x}>{x} </code>))}</p>
          ) : null}
        </div>
      ) : null}

      <p className="pg-credit">Knowledge base and rules: logic.pl from the project repo, running in Tau Prolog. The Python program asked these questions in dialog boxes; here the buttons do the same job.</p>
    </div>
  );
}
