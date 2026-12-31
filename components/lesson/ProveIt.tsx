"use client";

import { useMemo, useState } from "react";
import CodePlayground from "@/components/practice/CodePlayground";
import type { Lesson } from "@/lib/content/types";
import { mcPassMark, mcPassed, shuffleOptions, starsFor } from "@/lib/proveit/score";
import type { ProveCode } from "@/lib/proveit/types";
import type { ProveState } from "./useProveSet";

type Stage = "mc" | "mc-fail" | "code" | "proven";

/**
 * "Prove it" at the end of a lesson: a few multiple-choice questions, then coding questions in the sandbox.
 * The lesson only counts once this is passed. Nothing here ever traps the learner: hints, a solution peek, retry,
 * and "skip for now" (which leaves the lesson unproven) are always available.
 */
export default function ProveIt({ lesson, state, langName, onProven, onSkip, onReread }: {
  lesson: Lesson;
  state: ProveState;
  langName: string;
  /** `counted` is false when the check could not be made at all (the lesson is finished but not recorded as proven). */
  onProven: (stars: 1 | 2 | 3, source: "ai" | "unit", counted: boolean) => void;
  onSkip: () => void;
  onReread: () => void;
}) {
  const [stage, setStage] = useState<Stage>("mc");
  const [attempt, setAttempt] = useState(1);
  const [qi, setQi] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const [ci, setCi] = useState(0);
  const [passedCode, setPassedCode] = useState<Record<string, boolean>>({});
  const [peeked, setPeeked] = useState<Record<string, boolean>>({});
  const [stars, setStars] = useState<1 | 2 | 3>(2);

  const set = state.set;
  const questions = useMemo(() => (set ? set.mc.map((q, i) => shuffleOptions(q, `${lesson.id}:${attempt}:${i}`)) : []), [set, lesson.id, attempt]);

  if (state.status === "loading") {
    return (
      <Frame title={lesson.title} onReread={onReread} onSkip={onSkip} label="Getting your check ready">
        <div role="status" className="mt-6 flex flex-col items-center gap-3 py-8 text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
          <p className="text-sm font-bold text-gray-800 dark:text-gray-100">Writing your questions from this lesson…</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">This takes a few seconds the first time.</p>
        </div>
      </Frame>
    );
  }

  if (state.status === "empty" || !set) {
    return (
      <Frame title={lesson.title} onReread={onReread} onSkip={onSkip} label="No check available">
        <h2 className="mt-2 text-xl font-black text-gray-900 dark:text-white">We couldn&apos;t make a check for this lesson</h2>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">The question writer isn&apos;t reachable and this unit has no spare questions yet. You can still finish the lesson, or try again in a moment.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button data-testid="prove-finish-unproven" onClick={() => onProven(2, "unit", false)} className="rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2.5 text-sm font-black text-white">Finish the lesson ✓</button>
          <button onClick={() => window.location.reload()} className="rounded-xl border border-black/10 dark:border-white/15 px-5 py-2.5 text-sm font-bold text-gray-700 dark:text-gray-200">Try again</button>
        </div>
      </Frame>
    );
  }

  const codeItems = set.code;
  const finishMc = (score: number) => {
    if (!mcPassed(score, questions.length)) { setStage("mc-fail"); return; }
    setStage("code");
  };

  // ── multiple choice ──
  if (stage === "mc") {
    const q = questions[qi];
    const last = qi === questions.length - 1;
    return (
      <Frame title={lesson.title} onReread={onReread} onSkip={onSkip} label="Multiple choice">
        <p className="mt-1 text-xs font-bold text-gray-500">Part 1 · Question {qi + 1} of {questions.length}{state.codeState !== "none" && codeItems.length + (state.codeState === "checking" ? 2 : 0) > 0 ? " · then 2 coding questions" : ""}</p>
        <h2 className="mt-2 text-base font-bold text-gray-900 dark:text-white">{q.question}</h2>
        {q.code && <pre className="mt-3 overflow-x-auto rounded-xl border border-black/5 dark:border-white/10 bg-gray-100 dark:bg-gray-950 p-3 font-mono text-[12px] leading-relaxed text-gray-800 dark:text-gray-200"><code>{q.code}</code></pre>}
        <div className="mt-4 grid gap-2" role="group" aria-label="Answers">
          {q.options.map((o, i) => {
            const state2 = picked == null ? "idle" : i === q.correct ? "right" : i === picked ? "wrong" : "dim";
            return (
              <button
                key={i}
                data-testid={`prove-option-${i}`}
                disabled={picked != null}
                onClick={() => { setPicked(i); if (i === q.correct) setCorrect((n) => n + 1); }}
                className={`rounded-xl border px-4 py-3 text-left text-sm transition ${
                  state2 === "idle" ? "border-black/10 dark:border-white/10 bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-100 hover:border-violet-400"
                  : state2 === "right" ? "border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                  : state2 === "wrong" ? "border-red-500 bg-red-500/10 text-red-700 dark:text-red-300"
                  : "border-black/5 dark:border-white/5 opacity-50 text-gray-500"}`}
              ><span className="mr-3 text-xs opacity-60">{"ABCD"[i]}</span>{o}{state2 === "right" && <span className="float-right">✓</span>}{state2 === "wrong" && <span className="float-right">✕</span>}</button>
            );
          })}
        </div>
        {picked != null && (
          <div className="mt-4">
            <div className={`rounded-xl p-3.5 text-sm ${picked === q.correct ? "bg-emerald-500/10 text-emerald-800 dark:text-emerald-200" : "bg-amber-500/10 text-amber-800 dark:text-amber-200"}`}>
              <b>{picked === q.correct ? "Correct! " : "Not quite. "}</b>{q.explanation}
            </div>
            <button data-testid="prove-next" onClick={() => { if (last) { finishMc(correct); } else { setQi(qi + 1); setPicked(null); } }} className="mt-4 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-2.5 text-sm font-black text-white hover:brightness-110">{last ? (codeItems.length || state.codeState === "checking" ? "On to the coding →" : "See my result →") : "Next question →"}</button>
          </div>
        )}
      </Frame>
    );
  }

  if (stage === "mc-fail") {
    return (
      <Frame title={lesson.title} onReread={onReread} onSkip={onSkip} label="Almost">
        <h2 className="mt-2 text-xl font-black text-gray-900 dark:text-white">So close!</h2>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">You got {correct} of {questions.length}. You need {mcPassMark(questions.length)} to move on (you can miss one). Re-read the lesson if you like, then try again with the answers in a new order.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button data-testid="prove-retry" onClick={() => { setAttempt((a) => a + 1); setQi(0); setPicked(null); setCorrect(0); setStage("mc"); }} className="rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2.5 text-sm font-black text-white">Try the questions again</button>
        </div>
      </Frame>
    );
  }

  // ── coding ──
  if (stage === "code") {
    if (state.codeState === "checking") {
      return (
        <Frame title={lesson.title} onReread={onReread} onSkip={onSkip} label="Preparing the coding questions">
          <div role="status" className="mt-6 flex flex-col items-center gap-3 py-8 text-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
            <p className="text-sm font-bold text-gray-800 dark:text-gray-100">Testing the coding questions in the sandbox…</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Every question is run against a known-good solution before you see it.</p>
          </div>
        </Frame>
      );
    }
    if (codeItems.length === 0) {
      // nothing runnable for this language/lesson: the multiple choice is the whole check
      return (
        <Frame title={lesson.title} onReread={onReread} onSkip={onSkip} label="Passed">
          <Proven stars={starsFor(correct, questions.length, false)} note="No coding sandbox for this one, so the questions were the whole check." onFinish={() => onProven(starsFor(correct, questions.length, false), set.source, true)} />
        </Frame>
      );
    }
    const item: ProveCode = codeItems[Math.min(ci, codeItems.length - 1)];
    const allDone = codeItems.every((c) => passedCode[c.id]);
    const anyPeek = Object.values(peeked).some(Boolean);
    return (
      <Frame title={lesson.title} onReread={onReread} onSkip={onSkip} label="Coding questions">
        <p className="mt-1 text-xs font-bold text-gray-500">Part 2 · Coding question {Math.min(ci, codeItems.length - 1) + 1} of {codeItems.length}</p>
        <h2 className="mt-2 text-base font-bold text-gray-900 dark:text-white">{item.description}</h2>
        <p className="mt-1 whitespace-pre-line text-sm text-gray-600 dark:text-gray-300">{item.instructions}</p>
        <div className="mt-4" data-testid="prove-code">
          <CodePlayground
            key={`${item.id}-${set.source}`}
            embedded
            onExit={() => {}}
            onPassed={() => setPassedCode((p) => ({ ...p, [item.id]: true }))}
            challenges={[{
              id: `${lesson.id}-prove-${item.id}`, title: item.description, langSlug: item.language, langName, langColor: "#8b5cf6", language: item.language,
              content: { description: item.description, instructions: item.instructions, starterCode: item.starterCode, language: item.language, testCases: item.testCases, hints: item.hints },
            }]}
          />
        </div>
        {item.reference && (
          <details className="mt-3 text-xs" onToggle={(e) => { if ((e.currentTarget as HTMLDetailsElement).open) setPeeked((p) => ({ ...p, [item.id]: true })); }}>
            <summary className="cursor-pointer font-bold text-gray-500 hover:text-gray-900 dark:hover:text-white">Stuck? Peek at a solution (you&apos;ll earn one star instead of more)</summary>
            <pre className="mt-2 overflow-x-auto rounded-xl border border-white/10 bg-gray-900 p-3 font-mono text-[12px] leading-relaxed text-gray-100">{item.reference}</pre>
          </details>
        )}
        {passedCode[item.id] ? (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4">
            <div className="text-sm font-bold text-emerald-700 dark:text-emerald-300">✓ All tests pass!</div>
            {ci < codeItems.length - 1 && !allDone ? (
              <button data-testid="prove-next-code" onClick={() => setCi(ci + 1)} className="rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2 text-sm font-black text-white">Next coding question →</button>
            ) : (
              <button data-testid="prove-finish-code" onClick={() => { const s = starsFor(correct, questions.length, anyPeek); setStars(s); setStage("proven"); }} className="rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2 text-sm font-black text-white">See my result →</button>
            )}
          </div>
        ) : (
          <p className="mt-3 text-xs text-gray-500">Press <b>Check</b> and pass every test to continue. Use <b>Hints</b> if you&apos;re stuck.</p>
        )}
      </Frame>
    );
  }

  return (
    <Frame title={lesson.title} onReread={onReread} onSkip={onSkip} label="Proven">
      <Proven stars={stars} onFinish={() => onProven(stars, set.source, true)} />
    </Frame>
  );
}

function Proven({ stars, note, onFinish }: { stars: 1 | 2 | 3; note?: string; onFinish: () => void }) {
  return (
    <div className="mt-4 text-center" data-testid="prove-proven">
      <div className="text-5xl" aria-hidden>🏅</div>
      <h2 className="mt-2 text-2xl font-black text-gray-900 dark:text-white">Proven!</h2>
      <div className="mt-1 text-3xl tracking-widest" aria-label={`${stars} of 3 stars`}>{[1, 2, 3].map((n) => <span key={n} className={n <= stars ? "text-amber-400" : "text-gray-300 dark:text-gray-700"}>★</span>)}</div>
      <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{note ?? "You can use what this lesson taught. That is the whole point."}</p>
      <button data-testid="prove-complete" onClick={onFinish} className="mt-5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-7 py-3 text-sm font-black text-white hover:brightness-110">Finish the lesson ✓</button>
    </div>
  );
}

function Frame({ children, label, title, onReread, onSkip }: { children: React.ReactNode; label: string; title: string; onReread: () => void; onSkip: () => void }) {
  return (
    <section data-testid="prove-it" aria-label={label} className="rounded-3xl border border-violet-500/30 bg-gradient-to-br from-violet-500/[0.07] via-transparent to-cyan-500/[0.07] p-5 sm:p-6">
      <div className="text-[10px] font-black uppercase tracking-widest text-violet-600 dark:text-violet-300">Prove it · {title}</div>
      {children}
      <div className="mt-6 border-t border-black/5 dark:border-white/10 pt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <button data-testid="prove-reread" onClick={onReread} className="font-bold text-gray-500 hover:text-gray-900 dark:hover:text-white">← Re-read the lesson</button>
        <button data-testid="prove-skip" onClick={onSkip} className="font-bold text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 underline underline-offset-2">Skip for now (it won&apos;t count as proven)</button>
      </div>
    </section>
  );
}
