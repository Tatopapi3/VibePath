"use client";

import Link from "next/link";
import { DAY_LABELS, dayHref, phaseStyle, progressKey, slugSafe } from "@/lib/roadmap/tracks";
import { useRoadmapProgress } from "@/lib/roadmap/progress";
import type { DayStatus } from "@/lib/roadmap/types";

export interface SlimWeek {
  week: number;
  phase: string;
  theme: string;
  goal: string;
  days: { day: number; status: DayStatus; title: string }[];
}

/** The 7-day week grid for every phase, with progress ticks and a "continue" button. */
export default function RoadmapGrid({ trackId, weeks, phases }: { trackId: string; weeks: SlimWeek[]; phases: string[] }) {
  const { done, ready } = useRoadmapProgress();
  const study = weeks.flatMap((w) => w.days.filter((d) => d.status !== "rest").map((d) => ({ week: w.week, day: d.day, title: d.title })));
  const doneCount = ready ? study.filter((s) => done.has(progressKey(trackId, s.week, s.day))).length : 0;
  const next = study.find((s) => !done.has(progressKey(trackId, s.week, s.day)));
  const pct = study.length ? Math.round((doneCount / study.length) * 100) : 0;

  return (
    <div>
      <div data-guide="roadmap-progress" className="rounded-2xl border border-black/10 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] p-4 flex flex-wrap items-center gap-4">
        <div className="flex-1 min-w-[12rem]">
          <div className="flex items-baseline justify-between text-xs font-bold text-gray-500 dark:text-gray-400">
            <span>{ready ? doneCount : 0} of {study.length} lessons done</span>
            <span className="tabular-nums">{pct}%</span>
          </div>
          <div className="mt-2 h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Roadmap progress">
            <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 transition-[width]" style={{ width: `${pct}%` }} />
          </div>
        </div>
        {ready && next && (
          <Link href={dayHref(trackId, next.week, next.day)} className="px-5 py-2.5 rounded-xl font-black text-sm text-white bg-gradient-to-r from-emerald-500 to-teal-500 shadow-lg shadow-emerald-500/20 hover:brightness-110 transition">
            {doneCount === 0 ? "▶ Start day 1" : `▶ Continue: ${next.title}`}
          </Link>
        )}
        {ready && !next && study.length > 0 && <span className="text-sm font-black text-amber-500">🏆 AI Roadmap complete!</span>}
      </div>

      <div data-guide="roadmap-grid" className="mt-6 hidden sm:grid grid-cols-7 gap-2">
        {DAY_LABELS.map((l) => <div key={l} className="text-center text-[10px] font-bold text-gray-400 uppercase tracking-widest">{l}</div>)}
      </div>

      {phases.map((phase) => {
        const st = phaseStyle(phase);
        return (
          <section key={phase} id={slugSafe(phase)} className="mt-8 scroll-mt-28">
            <div className={`inline-flex items-center gap-2 mb-4 px-3 py-1 rounded-lg border ${st.tile}`}>
              <span className={`w-2 h-2 rounded-full ${st.dot}`} />
              <h2 className="text-sm font-bold text-gray-800 dark:text-gray-100">{phase}</h2>
            </div>
            {weeks.filter((w) => w.phase === phase).map((w) => (
              <div key={w.week} className="mb-7">
                <div className="mb-3">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-[10px] font-bold uppercase tracking-widest text-white px-2 py-0.5 rounded-full ${st.chip}`}>Week {w.week}</span>
                  </div>
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white">{w.theme}</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{w.goal}</p>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-7 gap-2">
                  {w.days.map((d, i) => {
                    if (d.status === "rest") {
                      return <div key={d.day} className="hidden sm:flex rounded-2xl border border-black/5 dark:border-white/5 p-3 min-h-[104px] opacity-40 flex-col"><span className="text-[10px] font-bold uppercase tracking-wide text-gray-400">{DAY_LABELS[i]}</span><span className="mt-auto text-[10px] text-gray-400">Rest</span></div>;
                    }
                    const isDone = ready && done.has(progressKey(trackId, w.week, d.day));
                    const checkpoint = d.status === "checkpoint";
                    return (
                      <Link
                        key={d.day}
                        href={dayHref(trackId, w.week, d.day)}
                        className={`relative flex flex-col rounded-2xl border p-3 min-h-[104px] transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-violet-500/10 ${checkpoint ? "bg-pink-500/10 border-pink-500/30" : st.tile} ${isDone ? "ring-1 ring-emerald-500/50" : ""}`}
                        aria-label={`${DAY_LABELS[i]}: ${d.title}${isDone ? " (done)" : ""}`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wide text-gray-400">{DAY_LABELS[i]}</span>
                          {isDone ? <span className="w-4 h-4 rounded-full bg-emerald-500 text-white text-[10px] flex items-center justify-center" aria-hidden>✓</span> : <span className={`w-2.5 h-2.5 rounded-full ${checkpoint ? "bg-pink-500" : st.dot}`} />}
                        </div>
                        <p className={`text-xs font-semibold leading-snug ${checkpoint ? "text-pink-700 dark:text-pink-300" : "text-gray-800 dark:text-gray-100"}`}>{d.title}</p>
                        {checkpoint && <span className="mt-auto pt-2 text-[10px] font-bold text-pink-600 dark:text-pink-300 uppercase tracking-wider">✦ Checkpoint</span>}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </section>
        );
      })}
    </div>
  );
}
