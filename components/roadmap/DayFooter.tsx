"use client";

import Link from "next/link";
import { dayHref, progressKey } from "@/lib/roadmap/tracks";
import { useRoadmapProgress } from "@/lib/roadmap/progress";

interface Ref { week: number; day: number; title: string }

/** Mark the lesson done, and step to the previous / next study day. */
export default function DayFooter({ trackId, week, day, prev, next }: { trackId: string; week: number; day: number; prev: Ref | null; next: Ref | null }) {
  const { done, ready, toggle } = useRoadmapProgress();
  const key = progressKey(trackId, week, day);
  const isDone = ready && done.has(key);
  return (
    <div data-guide="roadmap-done" className="mt-10 pt-6 border-t border-black/10 dark:border-white/10">
      <button
        onClick={() => toggle(key)}
        aria-pressed={isDone}
        className={`w-full sm:w-auto px-6 py-3 rounded-2xl text-sm font-black transition ${isDone ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/40" : "text-white bg-gradient-to-r from-emerald-500 to-teal-500 shadow-lg shadow-emerald-500/20 hover:brightness-110"}`}
      >
        {isDone ? "✓ Done. Click to undo" : "Mark this lesson done"}
      </button>
      <div className="mt-5 grid sm:grid-cols-2 gap-3">
        {prev ? (
          <Link href={dayHref(trackId, prev.week, prev.day)} className="rounded-xl border border-black/10 dark:border-white/10 p-3 hover:border-violet-500/40 transition">
            <div className="text-[10px] font-bold uppercase tracking-widest text-gray-400">← Previous</div>
            <div className="text-sm font-bold text-gray-900 dark:text-white mt-0.5">{prev.title}</div>
          </Link>
        ) : <span />}
        {next && (
          <Link href={dayHref(trackId, next.week, next.day)} className="rounded-xl border border-black/10 dark:border-white/10 p-3 text-right hover:border-violet-500/40 transition">
            <div className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Next →</div>
            <div className="text-sm font-bold text-gray-900 dark:text-white mt-0.5">{next.title}</div>
          </Link>
        )}
      </div>
    </div>
  );
}
