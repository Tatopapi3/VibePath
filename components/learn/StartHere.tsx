"use client";

import Link from "next/link";
import { cheatSheetHandled, useCheatProgress } from "@/lib/cheatsheets/progress";
import { sheetFor } from "@/lib/cheatsheets/registry";

/** The path through a language: cheat sheet first, then the units, then practice. */
export default function StartHere({ slug, firstUnitHref }: { slug: string; firstUnitHref?: string }) {
  const { progress, ready } = useCheatProgress();
  const sheet = sheetFor(slug);
  if (!sheet) return null;
  const done = ready && cheatSheetHandled(progress, slug);
  const seen = ready ? progress.seen[slug]?.length ?? 0 : 0;
  return (
    <section data-guide="start-here" aria-label={`How to learn ${sheet.title}`} className="mb-6 rounded-3xl border border-violet-500/25 bg-gradient-to-br from-violet-500/10 via-transparent to-cyan-500/10 p-4 sm:p-5">
      <div className="text-[10px] font-black uppercase tracking-widest text-violet-600 dark:text-violet-300">Start here</div>
      <ol className="mt-3 grid sm:grid-cols-3 gap-3">
        <li className={`rounded-2xl border p-3 ${done ? "border-emerald-500/30 bg-emerald-500/[0.06]" : "border-violet-500/40 bg-white/70 dark:bg-white/[0.05]"}`}>
          <div className="flex items-center gap-2 text-xs font-black text-gray-900 dark:text-white"><span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${done ? "bg-emerald-500 text-white" : "bg-violet-600 text-white"}`}>{done ? "✓" : "1"}</span>Read the {sheet.title} cheat sheet</div>
          <p className="mt-1.5 text-[12px] text-gray-600 dark:text-gray-400 leading-snug">{done ? "Done. It stays one click away in every lesson." : seen > 0 ? `${seen} sections read. The tutor can walk you through the rest.` : "A 5-minute map of the code you will use. The tutor walks you through it."}</p>
          <Link href={`/cheatsheet/${slug}${done ? "" : "?start=1"}`} className="mt-2 inline-block text-xs font-black text-violet-600 dark:text-violet-300 hover:underline">{done ? "Open it again →" : "🧭 Walk me through it →"}</Link>
        </li>
        <li className="rounded-2xl border border-black/10 dark:border-white/10 p-3">
          <div className="flex items-center gap-2 text-xs font-black text-gray-900 dark:text-white"><span className="w-5 h-5 rounded-full bg-black/10 dark:bg-white/15 flex items-center justify-center text-[10px]">2</span>Work through the units</div>
          <p className="mt-1.5 text-[12px] text-gray-600 dark:text-gray-400 leading-snug">Each lesson: read a few cards, answer questions, then write a little code.</p>
          {firstUnitHref && <Link href={firstUnitHref} className="mt-2 inline-block text-xs font-black text-violet-600 dark:text-violet-300 hover:underline">Open the first lesson →</Link>}
        </li>
        <li className="rounded-2xl border border-black/10 dark:border-white/10 p-3">
          <div className="flex items-center gap-2 text-xs font-black text-gray-900 dark:text-white"><span className="w-5 h-5 rounded-full bg-black/10 dark:bg-white/15 flex items-center justify-center text-[10px]">3</span>Practise and play</div>
          <p className="mt-1.5 text-[12px] text-gray-600 dark:text-gray-400 leading-snug">Drill with quizzes, fight monsters with your code, or build a game.</p>
          <div className="mt-2 flex gap-3 text-xs font-black"><Link href="/practice" className="text-violet-600 dark:text-violet-300 hover:underline">Practice →</Link><Link href="/play" className="text-emerald-600 dark:text-emerald-400 hover:underline">Play →</Link></div>
        </li>
      </ol>
    </section>
  );
}
