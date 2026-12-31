import type { Metadata } from "next";
import Link from "next/link";
import RoadmapNav from "@/components/roadmap/RoadmapNav";
import RoadmapGuide from "@/components/roadmap/RoadmapGuide";
import { TRACKS, studyDays } from "@/lib/roadmap/tracks";

export const metadata: Metadata = {
  title: "AI Roadmap | VibePath",
  description: "Build-first learning paths: one focused task a day, checkpoints, and a coach on every lesson. Start with the 14-week AI Engineer roadmap.",
};

export default function RoadmapIndex() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <RoadmapNav />
      <RoadmapGuide kind="index" />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 pb-24">
        <p className="inline-block text-[11px] font-bold uppercase tracking-widest text-violet-700 dark:text-violet-300 bg-violet-500/10 border border-violet-500/25 rounded-full px-3 py-1">AI Roadmap</p>
        <h1 className="mt-4 text-4xl sm:text-5xl font-black tracking-tight text-gray-900 dark:text-white leading-[1.05]">
          Pick a path. <span className="bg-gradient-to-r from-violet-500 to-fuchsia-500 bg-clip-text text-transparent">Build your way through it.</span>
        </h1>
        <p className="mt-4 text-base text-gray-500 dark:text-gray-400 max-w-2xl leading-relaxed">
          Each roadmap is one focused task a day, a checkpoint at the end of every phase, and a coach on every lesson that explains it simply or quizzes you like an interviewer would. Your progress is saved in this browser.
        </p>

        <div data-guide="roadmap-cards" className="mt-10 grid sm:grid-cols-2 gap-5">
          {TRACKS.map((t) => {
            const live = t.status === "live";
            const body = (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-3xl">{t.emoji}</span>
                  <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border ${live ? "text-emerald-600 dark:text-emerald-300 bg-emerald-500/10 border-emerald-500/30" : "text-gray-500 dark:text-gray-400 bg-black/5 dark:bg-white/10 border-black/10 dark:border-white/10"}`}>{live ? "Available" : "Coming soon"}</span>
                </div>
                <h2 className="mt-3 text-xl font-black text-gray-900 dark:text-white">{t.title} roadmap</h2>
                <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{t.blurb}</p>
                {live ? (
                  <>
                    <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-bold text-gray-600 dark:text-gray-300">
                      <span className="px-2 py-1 rounded-lg bg-black/5 dark:bg-white/10">{t.weeks.length} weeks</span>
                      <span className="px-2 py-1 rounded-lg bg-black/5 dark:bg-white/10">{studyDays(t).length} lessons</span>
                      <span className="px-2 py-1 rounded-lg bg-black/5 dark:bg-white/10">{new Set(t.weeks.map((w) => w.phase)).size} phases</span>
                    </div>
                    <ul className="mt-4 space-y-1.5 text-sm text-gray-700 dark:text-gray-300">
                      {t.outcomes.map((o) => <li key={o} className="flex gap-2"><span className="text-emerald-500">✓</span>{o}</li>)}
                    </ul>
                    <div className="mt-5 text-sm font-black text-violet-600 dark:text-violet-300">Open the roadmap →</div>
                  </>
                ) : (
                  <p className="mt-4 text-xs text-gray-400">{t.audience}</p>
                )}
              </>
            );
            return live ? (
              <Link key={t.id} href={`/roadmap/${t.id}`} className="block rounded-3xl border border-black/10 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] p-6 hover:border-violet-500/40 hover:shadow-xl hover:shadow-violet-500/10 transition">{body}</Link>
            ) : (
              <div key={t.id} className="rounded-3xl border border-dashed border-black/15 dark:border-white/15 p-6 opacity-80">{body}</div>
            );
          })}
        </div>

        <p className="mt-10 text-xs text-gray-400">Want to practise the fundamentals first? <Link href="/play" className="text-emerald-600 dark:text-emerald-400 font-bold">Play Code Quest</Link> or browse the <Link href="/learn" className="text-violet-600 dark:text-violet-300 font-bold">curriculum</Link>.</p>
      </main>
    </div>
  );
}
