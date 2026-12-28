"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import MyAppNav from "@/components/myapp/MyAppNav";
import LessonLab from "@/components/myapp/LessonLab";
import LessonQuiz from "@/components/myapp/LessonQuiz";
import CodeCell from "@/components/cheatsheet/CodeCell";
import { PREVIEW_STORAGE_SHIM, addCrossOriginToExternalScripts } from "@/lib/previewShim";
import { doneCount, getCurriculum, saveLessonProgress } from "@/lib/projects/curricula";
import type { AppCurriculumRecord, AppLesson } from "@/lib/appcurriculum/types";
import type { Guide } from "@/lib/tutor/store";
import { useTutorStore } from "@/lib/tutor/store";
import { useGuide } from "@/lib/tutor/useGuide";
import { useTutorContext } from "@/lib/tutor/useTutorContext";

type Stage = "learn" | "quiz" | "result";

const LANG_LABEL = { html: "HTML", css: "CSS", javascript: "JavaScript" } as const;

/** React code in the learner's app is still JavaScript; send it to the React cheat sheet. */
export function cheatSlugFor(l: AppLesson): string {
  return l.language === "javascript" && /\buse(State|Effect|Ref|Memo|Callback)\b|<[A-Z]\w*[\s/>]|ReactDOM|React\./.test(l.snippet) ? "react" : l.language;
}

export default function MyAppLessons() {
  const { id } = useParams<{ id: string }>();
  const [rec, setRec] = useState<AppCurriculumRecord | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [idx, setIdx] = useState(0);
  const [stage, setStage] = useState<Stage>("learn");
  const [lastScore, setLastScore] = useState<{ correct: number; total: number } | null>(null);
  const [labCode, setLabCode] = useState("");
  const [showApp, setShowApp] = useState(false);
  const setTutorOpen = useTutorStore((s) => s.setOpen);

  useEffect(() => {
    let alive = true;
    getCurriculum(id).catch(() => null).then((r) => {
      if (!alive) return;
      setRec(r);
      setLoaded(true);
      if (r) {
        const firstOpen = r.curriculum.lessons.findIndex((l) => !r.progress[l.id]?.done);
        setIdx(firstOpen === -1 ? 0 : firstOpen);
        setLabCode(r.code);
      }
    });
    return () => { alive = false; };
  }, [id]);

  const lesson = rec?.curriculum.lessons[idx];
  const total = rec?.curriculum.lessons.length ?? 0;
  const allDone = !!rec && doneCount(rec) === total && total > 0;

  const onLabChange = useCallback((c: string) => setLabCode(c), []);

  // The tutor sees the lesson and the learner's current edit, so "did I do it?" can be answered for real.
  useTutorContext(
    "lesson",
    lesson ? `${lesson.title} (in my app)` : "My app",
    lesson && rec
      ? `The learner is working through a personal lesson about the app they built ("${rec.prompt}").\nConcept: ${lesson.concept}\nSnippet from their app:\n${lesson.snippet}\nTheir try-it task: ${lesson.tryIt.task}\nIf they ask whether they completed the task, compare their current code below with the original snippet and say plainly what changed and whether it does what the task asks.\n\nTheir current code:\n${labCode.slice(0, 4500)}`
      : undefined
  );

  const guide = useMemo<Guide>(() => ({
    id: "my-app",
    title: "How your personal lessons work",
    steps: [
      { id: "list", title: "Lessons from your own app", say: ["These lessons are about the real code of the app you built, ordered from the easiest idea to the hardest. The checkmarks show what you have finished."], selector: '[data-guide="my-app-list"]' },
      { id: "snippet", title: "See it in your app", say: ["Every lesson starts with a real piece of your app's code. Read it, then read the plain-words explanation under it. Words like \"function\" or \"state\" are explained the first time they show up."], selector: '[data-guide="my-app-snippet"]' },
      { id: "lab", title: "Change it and watch", say: ["Here is your app, live, with its code beside it. Do the small task, and the preview updates a moment later. Breaking it on purpose is fine: Start over puts everything back."], selector: '[data-guide="my-app-lab"]' },
      { id: "check", title: "Not sure you did it right?", say: ["Press \"Ask the tutor to check my change\" and ask \"did I do it?\". I can see your edited code and tell you what changed."], selector: '[data-guide="my-app-check"]' },
      { id: "quiz", title: "Then a short quiz", say: ["Two or three questions about what you just learned. Wrong answers are useful: the explanation tells you why."], selector: '[data-guide="my-app-quiz-start"]' },
    ],
  }), []);
  useGuide(rec ? guide : null, { auto: true, maxAuto: 1, delayMs: 1300, ready: loaded && !!rec });

  function pick(i: number) { setIdx(i); setStage("learn"); setLastScore(null); setLabCode(rec?.code ?? ""); window.scrollTo({ top: 0, behavior: "smooth" }); }

  function finishQuiz(score: { correct: number; total: number }) {
    if (!rec || !lesson) return;
    const prev = rec.progress[lesson.id]?.score;
    const best = !prev || score.correct / score.total >= prev.correct / prev.total ? score : prev;
    void saveLessonProgress(rec.id, lesson.id, { done: true, score: best }).then((next) => { if (next) setRec(next); }, () => {});
    setLastScore(score);
    setStage("result");
  }

  if (!loaded) return <div className="min-h-screen bg-white dark:bg-gray-950" />;
  if (!rec || !lesson) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-950">
        <MyAppNav />
        <main className="max-w-md mx-auto px-4 py-20 text-center">
          <div className="text-4xl" aria-hidden>🔍</div>
          <h1 className="mt-3 text-xl font-black text-gray-900 dark:text-white">We can&apos;t find that curriculum</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">It may have been deleted, or it was made in a different browser. Personal curricula are saved on the device where you built the app.</p>
          <Link href="/learn/my-app" className="inline-block mt-5 px-5 py-2.5 rounded-xl text-sm font-black text-white bg-gradient-to-r from-violet-600 to-fuchsia-600">My apps</Link>
        </main>
      </div>
    );
  }

  const cheat = cheatSlugFor(lesson);
  const isLast = idx === total - 1;
  const done = rec.progress[lesson.id]?.done;

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <MyAppNav title={rec.curriculum.title} />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 pb-28 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-8">
        <aside className="mb-6 lg:mb-0">
          <div className="lg:sticky lg:top-20" data-guide="my-app-list">
            <h1 className="text-lg font-black text-gray-900 dark:text-white leading-snug">{rec.curriculum.title}</h1>
            {rec.curriculum.summary && <p className="mt-1 text-xs text-gray-500 dark:text-gray-400 leading-snug">{rec.curriculum.summary}</p>}
            <div className="mt-3 h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden" role="progressbar" aria-valuenow={doneCount(rec)} aria-valuemin={0} aria-valuemax={total} aria-label="Lessons done"><div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500" style={{ width: `${(doneCount(rec) / total) * 100}%` }} /></div>
            <p className="mt-1 text-[11px] text-gray-500 dark:text-gray-400">{doneCount(rec)} of {total} lessons done</p>
            <ol className="mt-3 space-y-1">
              {rec.curriculum.lessons.map((l, i) => {
                const p = rec.progress[l.id];
                return (
                  <li key={l.id}>
                    <button onClick={() => pick(i)} aria-current={i === idx ? "true" : undefined} className={`w-full text-left flex items-center gap-2 px-2.5 py-2 rounded-xl text-[13px] transition ${i === idx ? "bg-violet-500/15 text-violet-700 dark:text-violet-200 font-bold" : "text-gray-600 dark:text-gray-400 hover:bg-black/5 dark:hover:bg-white/5"}`}>
                      <span className={`w-5 h-5 shrink-0 rounded-full flex items-center justify-center text-[10px] font-black ${p?.done ? "bg-emerald-500 text-white" : "bg-black/10 dark:bg-white/15"}`}>{p?.done ? "✓" : i + 1}</span>
                      <span className="flex-1 truncate">{l.title}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
            <button onClick={() => setShowApp((v) => !v)} className="mt-4 w-full px-3 py-2 rounded-xl text-xs font-black border border-black/10 dark:border-white/15 text-gray-700 dark:text-gray-200 hover:border-violet-500/40">{showApp ? "Hide my app" : "▶ Open my app"}</button>
          </div>
        </aside>

        <div className="min-w-0">
          {showApp && (
            <div className="mb-6 rounded-2xl border border-black/10 dark:border-white/10 overflow-hidden">
              <div className="flex items-center justify-between px-3 py-2 text-xs font-bold bg-black/[0.04] dark:bg-white/[0.06] text-gray-700 dark:text-gray-200"><span>Your app: &ldquo;{rec.prompt}&rdquo;</span><button onClick={() => setShowApp(false)} aria-label="Close the app preview" className="text-lg leading-none">×</button></div>
              <iframe title="Your app" srcDoc={PREVIEW_STORAGE_SHIM + addCrossOriginToExternalScripts(rec.code)} sandbox="allow-scripts" className="w-full h-96 bg-white" />
            </div>
          )}

          {allDone && stage === "learn" && idx === 0 && !showApp && (
            <div className="mb-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-800 dark:text-emerald-200">🏆 You finished every lesson in this curriculum. Feel free to review any of them.</div>
          )}

          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
            <span className="text-gray-400 uppercase tracking-widest">Lesson {idx + 1} of {total}</span>
            <span className="px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-700 dark:text-violet-200">{LANG_LABEL[lesson.language]}</span>
            {done && <span className="text-emerald-500">✓ done</span>}
          </div>
          <h2 className="mt-1 text-2xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tight">{lesson.title}</h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{lesson.concept}</p>

          {stage === "learn" && (
            <>
              <section data-guide="my-app-snippet" className="mt-5" aria-label="In your app">
                <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-2">In your app</h3>
                <CodeCell code={lesson.snippet} slug={lesson.language} />
                <p className="mt-3 text-[15px] text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">{lesson.explanation}</p>
                {lesson.whyItMatters && <p className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-900 dark:text-amber-100 leading-relaxed"><b>Why it matters: </b>{lesson.whyItMatters}</p>}
              </section>

              <section className="mt-7" aria-label="Try it on your app">
                <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-2">🎯 Try it on your app</h3>
                <div className="rounded-xl border border-violet-500/25 bg-violet-500/[0.07] px-4 py-3 mb-3">
                  <p className="text-sm font-bold text-gray-900 dark:text-white">{lesson.tryIt.task}</p>
                  {lesson.tryIt.hint && <details className="mt-1"><summary className="cursor-pointer text-xs font-bold text-violet-600 dark:text-violet-300">Need a hint?</summary><p className="mt-1 text-xs text-gray-600 dark:text-gray-300">{lesson.tryIt.hint}</p></details>}
                </div>
                <div data-guide="my-app-lab"><LessonLab key={`${lesson.id}-${rec.id}`} appCode={rec.code} onCodeChange={onLabChange} /></div>
                <button data-guide="my-app-check" onClick={() => setTutorOpen(true)} className="mt-3 px-4 py-2 rounded-xl text-xs font-black border border-violet-500/40 text-violet-700 dark:text-violet-200 hover:bg-violet-500/10">🎓 Ask the tutor to check my change</button>
                <span className="ml-2 text-[11px] text-gray-400">then type &ldquo;did I do it?&rdquo;</span>
              </section>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button data-guide="my-app-quiz-start" onClick={() => setStage("quiz")} className="px-6 py-3 rounded-2xl text-sm font-black text-white bg-gradient-to-r from-violet-600 to-fuchsia-600 shadow-lg shadow-violet-500/25 hover:brightness-110">Take the quiz ({lesson.quiz.length} questions) →</button>
                <Link href={`/cheatsheet/${cheat}`} target="_blank" className="text-xs font-bold text-gray-500 dark:text-gray-400 hover:text-violet-500">📋 {cheat === "react" ? "React" : LANG_LABEL[lesson.language]} cheat sheet ↗</Link>
              </div>
            </>
          )}

          {stage === "quiz" && <div className="mt-6 max-w-xl"><LessonQuiz key={lesson.id} questions={lesson.quiz} onFinish={finishQuiz} /></div>}

          {stage === "result" && lastScore && (
            <div className="mt-8 max-w-xl rounded-3xl border border-violet-500/25 bg-gradient-to-br from-violet-500/10 to-fuchsia-500/10 p-6 text-center" role="status">
              <div className="text-5xl" aria-hidden>{lastScore.correct === lastScore.total ? "🎉" : lastScore.correct > 0 ? "👏" : "💪"}</div>
              <h3 className="mt-2 text-2xl font-black text-gray-900 dark:text-white">{lastScore.correct} of {lastScore.total} right</h3>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">{lastScore.correct === lastScore.total ? "Perfect. You understand this part of your own app." : "Good work. Read the lesson once more, or try the quiz again whenever you like."}</p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                {!isLast
                  ? <button onClick={() => pick(idx + 1)} className="px-6 py-3 rounded-2xl text-sm font-black text-white bg-gradient-to-r from-emerald-500 to-teal-500">Next lesson →</button>
                  : <Link href={`/learn?lang=${rec.curriculum.lessons.some((l) => l.language === "javascript") ? "javascript" : lesson.language}`} className="px-6 py-3 rounded-2xl text-sm font-black text-white bg-gradient-to-r from-emerald-500 to-teal-500">Continue with the full curriculum →</Link>}
                <button onClick={() => setStage("quiz")} className="px-4 py-3 rounded-2xl text-sm font-bold border border-black/10 dark:border-white/15 text-gray-700 dark:text-gray-200">Retake quiz</button>
                <button onClick={() => { setStage("learn"); setShowApp(true); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="px-4 py-3 rounded-2xl text-sm font-bold border border-black/10 dark:border-white/15 text-gray-700 dark:text-gray-200">Back to my app</button>
              </div>
              <Link href={`/cheatsheet/${cheat}`} target="_blank" className="mt-4 inline-block text-xs font-bold text-violet-600 dark:text-violet-300 hover:underline">📋 Open the {cheat === "react" ? "React" : LANG_LABEL[lesson.language]} cheat sheet ↗</Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
