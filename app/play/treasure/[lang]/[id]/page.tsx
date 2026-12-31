"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useGuide } from "@/lib/tutor/useGuide";
import { CHEST_GUIDE } from "@/lib/tutor/pageGuides";
import PixelChest from "@/components/play/PixelChest";
import RichText from "@/components/play/RichText";
import CodePlayground from "@/components/practice/CodePlayground";
import { CHESTS, TIER_LABEL, chestById, chestChallenge, chestPassScore, chestStarsFor } from "@/lib/play/chests";
import { DIFFICULTY_CLASS, DIFFICULTY_EMOJI, DIFFICULTY_LABEL } from "@/lib/play/difficulty";
import { chestLock } from "@/lib/play/path";
import type { Lang } from "@/lib/play/quest";
import { chestKey, usePlayProgress } from "@/lib/play/progress";
import { useTutorContext } from "@/lib/tutor/useTutorContext";
import CheatSheetDrawer from "@/components/cheatsheet/CheatSheetDrawer";
import { chestSheetSection } from "@/lib/cheatsheets/chestMap";
import { sheetFor } from "@/lib/cheatsheets/registry";
import SectionNav from "@/components/ui/SectionNav";

type Stage = "closed" | "opening" | "sheet" | "lesson" | "code" | "quiz" | "loot";

const STEPS: { id: Exclude<Stage, "opening">; label: string }[] = [
  { id: "closed", label: "Open" },
  { id: "sheet", label: "Cheat sheet" },
  { id: "lesson", label: "Learn" },
  { id: "code", label: "Code" },
  { id: "quiz", label: "Quiz" },
  { id: "loot", label: "Loot" },
];

const SPARKS = Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * Math.PI * 2;
  const r = 90 + (i % 3) * 28;
  return { dx: Math.round(Math.cos(a) * r), dy: Math.round(Math.sin(a) * r) - 20, delay: (i % 5) * 40, c: ["#fde047", "#f472b6", "#67e8f9", "#a78bfa"][i % 4] };
});

export default function TreasurePage() {
  const params = useParams<{ lang: string; id: string }>();
  const lang = params.lang === "python" || params.lang === "javascript" ? (params.lang as Lang) : null;
  const chest = chestById(Number(params.id));
  const { progress, ready, completeChest } = usePlayProgress();

  const [stage, setStage] = useState<Stage>("closed");
  const [codePassed, setCodePassed] = useState(false);
  const [qIndex, setQIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const [xpGained, setXpGained] = useState<number | null>(null);
  const [showSolution, setShowSolution] = useState(false);

  useTutorContext(
    "play",
    chest ? `Treasure chest ${chest.id}: ${chest.title}` : undefined,
    chest && lang ? `${lang} treasure chest about ${chest.concept}. Task: ${chest[lang].instructions}` : undefined
  );

  const challenge = useMemo(() => (chest && lang ? chestChallenge(chest, lang) : null), [chest, lang]);

  // reset when the chest or language changes
  useEffect(() => {
    setStage("closed"); setCodePassed(false); setQIndex(0); setPicked(null); setCorrect(0); setXpGained(null); setShowSolution(false);
  }, [chest?.id, lang]);

  useGuide(chest && lang ? CHEST_GUIDE : null, { auto: true, maxAuto: 1, delayMs: 1800 });

  if (!chest || !lang || !challenge) {
    return (
      <Shell>
        <p className="text-center text-gray-500 py-20">That chest doesn&apos;t exist. <Link href="/play" className="text-violet-500 font-bold">Back to the map</Link></p>
      </Shell>
    );
  }

  const L = chest[lang];
  const blockers = chestLock(progress, lang, chest);
  const unlocked = ready && blockers.length === 0;
  const best = progress.chests[chestKey(lang, chest.id)] ?? 0;
  const nextChest = CHESTS[CHESTS.findIndex((c) => c.id === chest.id) + 1];
  const needScore = chestPassScore(L.quiz.length);

  if (ready && !unlocked) {
    return (
      <Shell>
        <div className="max-w-md mx-auto text-center py-16 px-4">
          <PixelChest tier={chest.tier} locked className="w-40 mx-auto" />
          <h1 className="text-2xl font-black mt-6 text-gray-900 dark:text-white">{chest.title} is locked</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
            This one builds on a lesson you haven&apos;t opened yet in {lang === "python" ? "Python" : "JavaScript"}. Open {blockers.length === 1 ? "this chest" : "these chests"} first:
          </p>
          <div className="mt-3 flex flex-col items-center gap-2">
            {blockers.map((b) => (
              <Link key={b.id} href={`/play/treasure/${lang}/${b.id}`} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-black text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20">
                <PixelChest tier={b.tier} className="w-6" /> {b.title}
              </Link>
            ))}
          </div>
          <Link href="/play" className="inline-block mt-5 px-5 py-2.5 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-violet-500 to-fuchsia-600">Back to the map</Link>
        </div>
      </Shell>
    );
  }

  const open = () => {
    setStage("opening");
    setTimeout(() => setStage("sheet"), 1100);
  };

  const question = L.quiz[qIndex];
  const answer = (i: number) => {
    if (picked != null) return;
    setPicked(i);
    if (i === question.answer) setCorrect((n) => n + 1);
  };
  const nextQuestion = () => {
    if (qIndex + 1 < L.quiz.length) {
      setQIndex(qIndex + 1); setPicked(null);
    } else {
      const score = correct; // `correct` already includes the last answer
      if (score >= needScore) setXpGained(completeChest(lang, chest.id, chestStarsFor(score, L.quiz.length)));
      setStage("loot");
    }
  };
  const retryQuiz = () => { setQIndex(0); setPicked(null); setCorrect(0); setXpGained(null); setStage("quiz"); };

  const stepIdx = STEPS.findIndex((s) => s.id === (stage === "opening" ? "closed" : stage));
  const passed = correct >= needScore;
  const earned = chestStarsFor(correct, L.quiz.length);
  const langLabel = lang === "python" ? "Python" : "JavaScript";

  return (
    <Shell>
      <div className="max-w-3xl mx-auto px-4 pb-24">
        <div className="pt-6">
          <Link href="/play" className="text-xs font-bold text-gray-500 hover:text-gray-900 dark:hover:text-white">← Adventure map</Link>
        </div>

        {/* progress steps */}
        <ol className="mt-4 flex items-center gap-1.5 text-[11px] font-bold" aria-label="Chest progress">
          {STEPS.map((s, i) => (
            <li key={s.id} className="flex items-center gap-1.5">
              <span className={`px-2.5 py-1 rounded-full ${i === stepIdx ? "bg-gradient-to-r from-violet-500 to-fuchsia-600 text-white" : i < stepIdx ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" : "bg-black/5 dark:bg-white/10 text-gray-400"}`}>
                {i < stepIdx ? "✓ " : ""}{s.label}
              </span>
              {i < STEPS.length - 1 && <span className="text-gray-300 dark:text-gray-700">›</span>}
            </li>
          ))}
        </ol>

        {(stage === "closed" || stage === "opening") && (
          <section className="text-center pt-10">
            <div className="text-[10px] font-bold uppercase tracking-widest text-gray-400">{TIER_LABEL[chest.tier]} chest · {langLabel}</div>
            <h1 className="text-3xl font-black text-gray-900 dark:text-white mt-1">{chest.title}</h1>
            <span className={`inline-block mt-2 px-2.5 py-0.5 rounded-full border text-[10px] font-black uppercase tracking-widest ${DIFFICULTY_CLASS[chest.level]}`}>{DIFFICULTY_EMOJI[chest.level]} {DIFFICULTY_LABEL[chest.level]} · {L.quiz.length}-question quiz</span>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 max-w-md mx-auto">{chest.teaser}</p>
            <div className="relative w-56 mx-auto mt-8">
              <PixelChest tier={chest.tier} open={stage === "opening"} className={`w-full drop-shadow-2xl ${stage === "opening" ? "vp-chest-shake" : "vp-chest-bob"}`} />
              {stage === "opening" && (
                <div className="absolute inset-0 pointer-events-none" aria-hidden>
                  {SPARKS.map((s, i) => (
                    <span key={i} className="vp-spark absolute left-1/2 top-1/3 w-2 h-2 rotate-45" style={{ background: s.c, animationDelay: `${s.delay + 500}ms`, ["--dx" as string]: `${s.dx}px`, ["--dy" as string]: `${s.dy}px` }} />
                  ))}
                </div>
              )}
            </div>
            <button onClick={open} disabled={stage === "opening"} className="mt-8 px-7 py-3 rounded-2xl font-black text-sm text-white bg-gradient-to-r from-amber-500 to-orange-500 shadow-lg shadow-orange-500/25 hover:brightness-110 transition disabled:opacity-70">
              {stage === "opening" ? "Opening…" : "🗝️ Open the chest"}
            </button>
            <p className="text-xs text-gray-400 mt-3">Learn a concept · Prove it in code · Pass the quiz to claim the loot{best > 0 ? ` · Best: ${"★".repeat(best)}` : ""}</p>
          </section>
        )}

        {stage === "sheet" && (() => {
          const sheetInfo = sheetFor(lang);
          const sec = chestSheetSection(chest.concept, lang);
          return (
            <section className="mt-8 vp-pop text-center" data-testid="chest-sheet-step" aria-label="Cheat sheet first">
              <div className="text-5xl" aria-hidden>{sheetInfo?.emoji ?? "📋"}</div>
              <div className="mt-3 text-[10px] font-black uppercase tracking-widest text-violet-500">Step 1 · Cheat sheet first</div>
              <h1 className="mt-1 text-2xl font-black text-gray-900 dark:text-white">Look up {chest.concept} before you start</h1>
              <p className="mx-auto mt-2 max-w-md text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                The {langLabel} cheat sheet has the exact code for this chest in one place. Read the {chest.concept} section, run a row or two, then come back for the lesson and the coding task. It stays one tap away the whole time.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <CheatSheetDrawer slug={lang} section={sec} variant="inline" label={`Open the ${langLabel} cheat sheet`} />
                <Link href={`/cheatsheet/${lang}?start=1&next=${encodeURIComponent(`/play/treasure/${lang}/${chest.id}`)}${sec ? `#${sec}` : ""}`} className="px-5 py-3 rounded-2xl text-sm font-bold border border-black/10 dark:border-white/15 text-gray-700 dark:text-gray-200 hover:border-violet-500/40">🧭 Walk me through it</Link>
              </div>
              <button onClick={() => setStage("lesson")} className="mt-6 px-7 py-3 rounded-2xl font-black text-sm text-white bg-gradient-to-r from-emerald-500 to-teal-500 shadow-lg shadow-emerald-500/20 hover:brightness-110">I have looked, on to the lesson →</button>
            </section>
          );
        })()}

        {stage === "lesson" && (
          <section className="mt-8 vp-pop">
            <div className="flex items-center gap-4">
              <PixelChest tier={chest.tier} open className="w-20 shrink-0" />
              <div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-violet-500">Scroll inside the chest · {chest.concept}</div>
                <h1 className="text-2xl font-black text-gray-900 dark:text-white">{chest.title}</h1>
              </div>
            </div>
            <div className="mt-5 rounded-2xl border border-black/10 dark:border-white/10 bg-gray-50 dark:bg-gray-900/50 p-5">
              <RichText text={L.lesson} />
            </div>
            <button onClick={() => setStage("code")} className="mt-5 px-6 py-3 rounded-2xl font-black text-sm text-white bg-gradient-to-r from-emerald-500 to-teal-500 shadow-lg shadow-emerald-500/20 hover:brightness-110">Next: try it in code →</button>
          </section>
        )}

        {stage === "code" && (
          <section className="mt-8">
            <div className="text-[10px] font-bold uppercase tracking-widest text-violet-500">Coding workspace · {chest.concept}</div>
            <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-4">Prove it in code</h1>
            <details className="mb-4 rounded-xl border border-black/10 dark:border-white/10 bg-gray-50 dark:bg-gray-900/50 p-3">
              <summary className="cursor-pointer text-xs font-bold text-gray-500">📖 Re-read the lesson</summary>
              <div className="mt-3"><RichText text={L.lesson} /></div>
            </details>
            <CodePlayground
              embedded
              onExit={() => setStage("lesson")}
              onPassed={() => setCodePassed(true)}
              challenges={[{ id: `chest-${chest.id}-${lang}`, title: chest.title, langSlug: lang, langName: langLabel, langColor: lang === "python" ? "#3b82f6" : "#eab308", language: lang, content: challenge }]}
            />
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <button onClick={() => setShowSolution((v) => !v)} className="text-xs font-medium text-gray-500 hover:text-gray-900 dark:hover:text-white">{showSolution ? "Hide solution" : "Stuck? Peek at a solution"}</button>
            </div>
            {showSolution && <pre className="mt-2 rounded-xl bg-gray-900 text-gray-100 text-[12px] leading-relaxed p-3 overflow-x-auto font-mono border border-white/10">{L.solution}</pre>}
            {codePassed ? (
              <div className="mt-5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 flex flex-wrap items-center justify-between gap-3 vp-pop">
                <div className="text-sm font-bold text-emerald-700 dark:text-emerald-300">✓ Workspace complete. The lock clicks open!</div>
                <button onClick={() => setStage("quiz")} className="px-5 py-2.5 rounded-xl font-black text-sm text-white bg-gradient-to-r from-violet-500 to-fuchsia-600 hover:brightness-110">Next: the quiz →</button>
              </div>
            ) : (
              <p className="mt-4 text-xs text-gray-400">Press <b>Check solution</b> and pass every test to continue.</p>
            )}
          </section>
        )}

        {stage === "quiz" && (
          <section className="mt-8">
            <div className="text-[10px] font-bold uppercase tracking-widest text-violet-500">Final lock · Question {qIndex + 1} of {L.quiz.length}</div>
            <h1 className="text-xl font-black text-gray-900 dark:text-white mt-1">{question.q}</h1>
            {question.code && <pre className="mt-3 rounded-xl bg-gray-900 text-gray-100 text-[12px] leading-relaxed p-3 overflow-x-auto font-mono border border-white/10">{question.code}</pre>}
            <div className="mt-4 grid gap-2.5" role="group" aria-label="Answers">
              {question.options.map((o, i) => {
                const isAnswer = i === question.answer;
                const state = picked == null ? "idle" : isAnswer ? "right" : i === picked ? "wrong" : "dim";
                return (
                  <button
                    key={i}
                    onClick={() => answer(i)}
                    disabled={picked != null}
                    className={`text-left rounded-xl border px-4 py-3 text-sm font-mono transition ${
                      state === "idle" ? "border-black/10 dark:border-white/10 bg-white dark:bg-gray-900 hover:border-violet-400 hover:bg-violet-500/5 text-gray-800 dark:text-gray-100"
                      : state === "right" ? "border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      : state === "wrong" ? "border-red-500 bg-red-500/10 text-red-700 dark:text-red-300"
                      : "border-black/5 dark:border-white/5 opacity-50 text-gray-500"
                    }`}
                  >
                    <span className="mr-3 text-xs opacity-60">{"ABCD"[i]}</span>{o}
                    {state === "right" && <span className="float-right">✓</span>}
                    {state === "wrong" && <span className="float-right">✕</span>}
                  </button>
                );
              })}
            </div>
            {picked != null && (
              <div className="mt-4 vp-pop">
                <div className={`rounded-xl p-3.5 text-sm ${picked === question.answer ? "bg-emerald-500/10 text-emerald-800 dark:text-emerald-200" : "bg-amber-500/10 text-amber-800 dark:text-amber-200"}`}>
                  <b>{picked === question.answer ? "Correct! " : "Not quite. "}</b>
                  <RichInline text={question.why} />
                </div>
                <button onClick={nextQuestion} className="mt-4 px-6 py-2.5 rounded-xl font-black text-sm text-white bg-gradient-to-r from-violet-500 to-fuchsia-600 hover:brightness-110">
                  {qIndex + 1 < L.quiz.length ? "Next question →" : "See my loot →"}
                </button>
              </div>
            )}
          </section>
        )}

        {(stage === "lesson" || stage === "code" || stage === "quiz") && <CheatSheetDrawer slug={lang} section={chestSheetSection(chest.concept, lang)} />}

        {stage === "loot" && (
          <section className="text-center pt-10 vp-pop">
            {passed ? (
              <>
                <div className="relative w-52 mx-auto">
                  <PixelChest tier={chest.tier} open className="w-full drop-shadow-2xl" />
                  <div className="absolute inset-0 pointer-events-none" aria-hidden>
                    {SPARKS.map((s, i) => (
                      <span key={i} className="vp-spark absolute left-1/2 top-1/3 w-2 h-2 rotate-45" style={{ background: s.c, animationDelay: `${s.delay}ms`, ["--dx" as string]: `${s.dx}px`, ["--dy" as string]: `${s.dy}px` }} />
                    ))}
                  </div>
                </div>
                <h1 className="text-3xl font-black text-gray-900 dark:text-white mt-6">Treasure claimed!</h1>
                <div className="text-3xl tracking-widest mt-2" aria-label={`${earned} of 3 stars`}>
                  {[1, 2, 3].map((n) => <span key={n} className={n <= earned ? "text-amber-400" : "text-gray-300 dark:text-gray-700"}>★</span>)}
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                  {correct} of {L.quiz.length} quiz answers right · {chest.concept} mastered
                  {xpGained != null && xpGained > 0 ? <> · <b className="text-violet-500">+{xpGained} XP</b></> : xpGained === 0 ? " · already collected, no new XP" : ""}
                </p>
              </>
            ) : (
              <>
                <PixelChest tier={chest.tier} locked className="w-40 mx-auto" />
                <h1 className="text-2xl font-black text-gray-900 dark:text-white mt-6">So close!</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 max-w-sm mx-auto">You got {correct} of {L.quiz.length}. You need {needScore} to open the last lock (you can miss one). Re-read the lesson and try again.</p>
              </>
            )}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              {!passed && <button onClick={retryQuiz} className="px-5 py-2.5 rounded-xl font-black text-sm text-white bg-gradient-to-r from-violet-500 to-fuchsia-600">Retry the quiz</button>}
              {!passed && <button onClick={() => setStage("lesson")} className="px-5 py-2.5 rounded-xl font-bold text-sm border border-black/10 dark:border-white/15 text-gray-700 dark:text-gray-200">Re-read the lesson</button>}
              {passed && nextChest && chestLock({ ...progress, chests: { ...progress.chests, [chestKey(lang, chest.id)]: 2 } }, lang, nextChest).length === 0 && (
                <Link href={`/play/treasure/${lang}/${nextChest.id}`} className="px-5 py-2.5 rounded-xl font-black text-sm text-white bg-gradient-to-r from-amber-500 to-orange-500">Next chest: {nextChest.title} →</Link>
              )}
              <Link href="/play" className="px-5 py-2.5 rounded-xl font-bold text-sm border border-black/10 dark:border-white/15 text-gray-700 dark:text-gray-200">Back to the map</Link>
            </div>
          </section>
        )}
      </div>
    </Shell>
  );
}

function RichInline({ text }: { text: string }) {
  // renders `code` spans inside the short explanation
  return (
    <>
      {text.split(/(`[^`]+`)/g).map((p, i) =>
        p.startsWith("`") ? <code key={i} className="px-1 py-0.5 rounded bg-black/10 dark:bg-white/10 font-mono text-[0.85em]">{p.slice(1, -1)}</code> : <span key={i}>{p}</span>
      )}
    </>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <SectionNav current="play" section="Code Quest" back={{ href: "/play", label: "Adventure map" }} crumbs={[{ label: "Treasure chest" }]} />
      {children}
    </div>
  );
}
