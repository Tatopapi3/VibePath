import type { Metadata } from "next";
import { notFound } from "next/navigation";
import RoadmapNav from "@/components/roadmap/RoadmapNav";
import RoadmapGuide from "@/components/roadmap/RoadmapGuide";
import RoadmapGrid, { type SlimWeek } from "@/components/roadmap/RoadmapGrid";
import { TRACKS, getTrack, phasesOf, slugSafe, phaseStyle, studyDays } from "@/lib/roadmap/tracks";

export const dynamicParams = false;

export function generateStaticParams() {
  return TRACKS.filter((t) => t.status === "live").map((t) => ({ track: t.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ track: string }> }): Promise<Metadata> {
  const { track } = await params;
  const t = getTrack(track);
  if (!t) return {};
  return { title: `${t.title} · AI Roadmap | VibePath`, description: t.blurb };
}

export default async function TrackPage({ params }: { params: Promise<{ track: string }> }) {
  const { track: id } = await params;
  const track = getTrack(id);
  if (!track || track.status !== "live") notFound();

  const phases = phasesOf(track);
  const checkpoints = track.weeks.flatMap((w) => w.days).filter((d) => d.status === "checkpoint").length;
  // The overview only needs titles: lesson bodies stay on the day pages.
  const slim: SlimWeek[] = track.weeks.map((w) => ({
    week: w.week, phase: w.phase, theme: w.theme, goal: w.goal,
    days: w.days.map((d) => ({ day: d.day, status: d.status, title: d.title })),
  }));

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <RoadmapNav trail={[{ label: track.title }]} />
      <RoadmapGuide kind="track" />
      <div className="sticky top-[53px] z-10 px-4 sm:px-6 py-2 border-b border-black/5 dark:border-white/5 bg-white/90 dark:bg-gray-950/90 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto flex gap-2 overflow-x-auto" aria-label="Jump to a phase">
          {phases.map((p) => (
            <a key={p} href={`#${slugSafe(p)}`} className={`text-xs font-bold px-3 py-1 rounded-full whitespace-nowrap text-white ${phaseStyle(p).chip}`}>{p}</a>
          ))}
        </div>
      </div>
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 pb-24">
        <p className="inline-block text-[11px] font-bold uppercase tracking-widest text-violet-700 dark:text-violet-300 bg-violet-500/10 border border-violet-500/25 rounded-full px-3 py-1">Build-first · {track.weeks.length} weeks</p>
        <h1 className="mt-4 text-4xl sm:text-5xl font-black tracking-tight leading-[1.05] text-gray-900 dark:text-white max-w-3xl">
          From &ldquo;I can code&rdquo; to <span className="bg-gradient-to-r from-violet-500 to-fuchsia-500 bg-clip-text text-transparent">shipping production AI.</span>
        </h1>
        <p className="mt-4 text-base text-gray-500 dark:text-gray-400 max-w-2xl leading-relaxed">{track.blurb} Open any day to read the lesson, follow the resources and ask the coach.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          {[[track.weeks.length, "weeks"], [phases.length, "phases"], [studyDays(track).length, "lessons"], [checkpoints, "checkpoints"]].map(([n, l]) => (
            <div key={l} className="rounded-2xl border border-black/10 dark:border-white/10 px-4 py-2.5">
              <span className="text-xl font-black bg-gradient-to-r from-violet-500 to-fuchsia-500 bg-clip-text text-transparent tabular-nums">{n}</span>
              <span className="ml-2 text-xs font-medium text-gray-500 dark:text-gray-400">{l}</span>
            </div>
          ))}
        </div>
        <div className="mt-8">
          <RoadmapGrid trackId={track.id} weeks={slim} phases={phases} />
        </div>
      </main>
    </div>
  );
}
