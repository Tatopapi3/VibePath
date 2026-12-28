"use client";

import { useState } from "react";
import type { AppQuizQuestion } from "@/lib/appcurriculum/types";

/** The lesson's quiz, graded here in the browser. */
export default function LessonQuiz({ questions, onFinish }: { questions: AppQuizQuestion[]; onFinish: (score: { correct: number; total: number }) => void }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [correct, setCorrect] = useState(0);
  const q = questions[i];
  const last = i === questions.length - 1;

  const check = () => { setRevealed(true); if (picked === q.correct) setCorrect((c) => c + 1); };
  const next = () => {
    if (last) onFinish({ correct, total: questions.length });
    else { setI(i + 1); setPicked(null); setRevealed(false); }
  };

  return (
    <div data-guide="my-app-quiz">
      <div className="flex gap-1.5 mb-4" aria-hidden>{questions.map((_, k) => <div key={k} className={`h-1 flex-1 rounded-full ${k < i ? "bg-violet-500" : k === i ? "bg-violet-400" : "bg-gray-300 dark:bg-gray-700"}`} />)}</div>
      <p className="text-xs text-gray-500 mb-2">Question {i + 1} of {questions.length}</p>
      <h3 className="text-base font-bold text-gray-900 dark:text-white mb-4">{q.question}</h3>
      <div className="space-y-2.5 mb-5" role="radiogroup" aria-label="Answers">
        {q.options.map((o, k) => {
          let cls = "border-black/10 dark:border-white/10 bg-gray-50 dark:bg-gray-900 text-gray-700 dark:text-gray-300 hover:border-violet-500/50";
          if (revealed) cls = k === q.correct ? "border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : k === picked ? "border-red-500 bg-red-500/10 text-red-700 dark:text-red-300" : "border-black/5 dark:border-white/5 bg-gray-50 dark:bg-gray-900/50 text-gray-400 opacity-60";
          else if (picked === k) cls = "border-violet-500 bg-violet-500/10 text-violet-700 dark:text-violet-300";
          return <button key={k} role="radio" aria-checked={picked === k} disabled={revealed} onClick={() => setPicked(k)} className={`w-full text-left text-sm px-4 py-3 rounded-xl border transition ${cls}`}>{o}</button>;
        })}
      </div>
      {revealed && (
        <div role="status" className={`rounded-xl px-4 py-3 mb-4 text-xs leading-relaxed border ${picked === q.correct ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-300" : "bg-red-500/10 border-red-500/20 text-red-700 dark:text-red-300"}`}>
          <b>{picked === q.correct ? "Correct! " : "Not quite. "}</b>{q.explanation}
        </div>
      )}
      <div className="flex justify-end">
        {!revealed
          ? <button onClick={check} disabled={picked === null} className="px-6 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-violet-600 to-fuchsia-600 disabled:opacity-40">Check answer</button>
          : <button onClick={next} className="px-6 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-violet-600 to-fuchsia-600">{last ? "See my score →" : "Next →"}</button>}
      </div>
    </div>
  );
}
