import type { Metadata } from "next";
import Link from "next/link";
import RoadmapNav from "@/components/roadmap/RoadmapNav";
import RoadmapGuide from "@/components/roadmap/RoadmapGuide";
import PosterHero from "@/components/roadmap/PosterHero";
import JourneyStairs from "@/components/roadmap/JourneyStairs";
import NnArt from "@/components/nn/NnArt";
import { NN_TOPICS } from "@/lib/nn/content";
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
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 pb-24">
        <PosterHero />

        <div id="journey" className="mt-14 scroll-mt-24"><JourneyStairs /></div>

        <section id="tracks" className="mt-16 scroll-mt-24" aria-labelledby="tracks-title">
          <h2 id="tracks-title" className="text-3xl sm:text-4xl font-black tracking-tight text-gray-900 dark:text-white">
            Pick a path. <span className="bg-gradient-to-r from-violet-500 to-fuchsia-500 bg-clip-text text-transparent">Build your way through it.</span>
          </h2>
          <p className="mt-3 text-sm text-gray-500 dark:text-gray-400 max-w-2xl leading-relaxed">
            Each roadmap is one focused task a day, a checkpoint at the end of every phase, and a coach on every lesson that explains it simply or quizzes you like an interviewer would. Your progress is saved in this browser.
          </p>
        <div data-guide="roadmap-cards" className="mt-8 grid sm:grid-cols-2 gap-5">
          {TRACKS.map((t) => {
            const live = t.status === "live";
            const body = (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-3xl">{t.emoji}</span>
                  <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border ${live ? "text-emerald-600 dark:text-emerald-300 bg-emerald-500/10 border-emerald-500/30" : "text-gray-600 dark:text-gray-300 bg-black/5 dark:bg-white/10 border-black/10 dark:border-white/10"}`}>{live ? "Available" : "Coming soon"}</span>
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

        </section>

        <section data-guide="roadmap-nn" aria-labelledby="nn-teaser" className="mt-16">
          <Link href="/roadmap/neural-networks" className="group block overflow-hidden rounded-3xl border border-slate-700/70 bg-slate-950 p-6 shadow-xl transition hover:-translate-y-0.5 hover:shadow-2xl sm:p-8">
            <p className="text-[11px] font-black uppercase tracking-widest text-fuchsia-300">New · interactive labs</p>
            <h2 id="nn-teaser" className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">Neural networks, up close.</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">Six kinds of network, each one a real tiny model you can train, break and read the code of in your browser: feedforward, convolutional, recurrent, autoencoder, GAN and transformer.</p>
            <div className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-6">
              {NN_TOPICS.map((t) => (
                <div key={t.id} className="rounded-xl border border-white/10 bg-white/[0.03] p-1.5">
                  <div className="aspect-[8/5]"><NnArt id={t.id} accent={t.accent} /></div>
                  <p className="pb-1 text-center text-[10px] font-black uppercase tracking-wide text-slate-300">{t.short}</p>
                </div>
              ))}
            </div>
            <span className="mt-5 inline-block text-sm font-black text-fuchsia-300 group-hover:translate-x-1 transition-transform motion-reduce:transition-none">Open the labs →</span>
          </Link>
        </section>

        <p className="mt-12 text-xs text-gray-400">Want to practise the fundamentals first? <Link href="/play" className="text-emerald-600 dark:text-emerald-400 font-bold">Play Code Quest</Link> or browse the <Link href="/learn" className="text-violet-600 dark:text-violet-300 font-bold">curriculum</Link>.</p>
      </main>
    </div>
  );
}
