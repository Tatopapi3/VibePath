"use client";

import Link from "next/link";
import { SHEET_REGISTRY } from "@/lib/cheatsheets/registry";

type Sheet = (typeof SHEET_REGISTRY)[number];

/** Shown before a learner's first lesson, quiz or exercise in a language: read the map first, with the tutor. */
export default function CheatSheetGate({ sheet, backTo, lessonType, onSkip, onLater }: { sheet: Sheet; backTo: string; lessonType: string; onSkip: () => void; onLater: () => void }) {
  const next = `/cheatsheet/${sheet.slug}?start=1&next=${encodeURIComponent(backTo)}`;
  const what = lessonType === "quiz" ? "questions" : lessonType === "challenge" ? "coding exercise" : "lessons";
  return (
    <div className="rounded-3xl border border-violet-500/30 bg-gradient-to-br from-violet-500/10 via-transparent to-cyan-500/10 p-6 sm:p-8 text-center" role="region" aria-label="Before you start">
      <div className="text-5xl" aria-hidden>{sheet.emoji}</div>
      <p className="mt-3 text-[10px] font-black uppercase tracking-widest text-violet-600 dark:text-violet-300">Before you start</p>
      <h2 className="mt-1 text-2xl font-black text-gray-900 dark:text-white">Take 5 minutes with the {sheet.title} cheat sheet</h2>
      <p className="mt-3 text-sm text-gray-600 dark:text-gray-300 max-w-md mx-auto leading-relaxed">
        It is a short map of the code you will use in these {what}. The tutor walks you through it section by section: how to read it, the mistake to avoid, and something to try. Then nothing here will be a surprise.
      </p>
      <ol className="mt-5 flex items-center justify-center gap-2 text-[11px] font-bold text-gray-500 dark:text-gray-400 flex-wrap">
        {["Cheat sheet", "Lesson", "Quiz", "Code"].map((s, i) => (
          <li key={s} className="flex items-center gap-2"><span className={`px-2.5 py-1 rounded-full ${i === 0 ? "bg-violet-600 text-white" : "bg-black/5 dark:bg-white/10"}`}>{i + 1}. {s}</span>{i < 3 && <span aria-hidden>→</span>}</li>
        ))}
      </ol>
      <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
        <Link href={next} className="px-6 py-3 rounded-2xl text-sm font-black text-white bg-gradient-to-r from-violet-600 to-fuchsia-600 shadow-lg shadow-violet-500/25 hover:brightness-110">🧭 Walk me through it</Link>
        <button onClick={onLater} className="px-5 py-3 rounded-2xl text-sm font-bold border border-black/10 dark:border-white/15 text-gray-700 dark:text-gray-200 hover:border-violet-500/40">Look at it later</button>
      </div>
      <button onClick={onSkip} className="mt-4 text-xs font-bold text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 underline underline-offset-2">I already know {sheet.title}, don&apos;t ask again</button>
    </div>
  );
}
