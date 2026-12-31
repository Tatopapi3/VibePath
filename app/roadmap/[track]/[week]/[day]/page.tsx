import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import RoadmapNav from "@/components/roadmap/RoadmapNav";
import RoadmapGuide from "@/components/roadmap/RoadmapGuide";
import Markdown from "@/components/roadmap/Markdown";
import DayFooter from "@/components/roadmap/DayFooter";
import DayTutor from "@/components/roadmap/DayTutor";
import { DAY_LABELS, TRACKS, getTrack, neighbours, phaseStyle, studyDays } from "@/lib/roadmap/tracks";

export const dynamicParams = false;

export function generateStaticParams() {
  return TRACKS.filter((t) => t.status === "live").flatMap((t) =>
    studyDays(t).map(({ week, day }) => ({ track: t.id, week: String(week.week), day: String(day.day) }))
  );
}

function find(trackId: string, weekNo: string, dayNo: string) {
  const track = getTrack(trackId);
  const week = track?.weeks.find((w) => String(w.week) === weekNo);
  const day = week?.days.find((d) => String(d.day) === dayNo);
  return track && week && day && day.status !== "rest" ? { track, week, day } : null;
}

export async function generateMetadata({ params }: { params: Promise<{ track: string; week: string; day: string }> }): Promise<Metadata> {
  const { track, week, day } = await params;
  const f = find(track, week, day);
  if (!f) return {};
  return { title: `${f.day.title} · Week ${f.week.week} | ${f.track.title} · AI Roadmap | VibePath`, description: f.day.description ?? f.week.goal };
}

export default async function DayPage({ params }: { params: Promise<{ track: string; week: string; day: string }> }) {
  const p = await params;
  const f = find(p.track, p.week, p.day);
  if (!f) notFound();
  const { track, week, day } = f;
  const st = phaseStyle(week.phase);
  const nb = neighbours(track, week.week, day.day);
  const checkpoint = day.status === "checkpoint";

  // What the coach is grounded in: the lesson itself.
  const detail = [
    `Week ${week.week} (${week.phase}): ${week.theme}. Goal: ${week.goal}`,
    `Today: ${day.title}`,
    day.description ? `Task: ${day.description}` : "",
    day.content ? `Lesson:\n${day.content}` : "",
    day.interviewTip ? `Interview tip given to the learner: ${day.interviewTip}` : "",
  ].filter(Boolean).join("\n\n");

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <RoadmapNav trail={[{ label: track.title, href: `/roadmap/${track.id}` }, { label: `Week ${week.week}` }]} />
      <RoadmapGuide kind="day" />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 pb-28">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`text-[10px] font-bold uppercase tracking-widest text-white px-2 py-0.5 rounded-full ${st.chip}`}>{week.phase}</span>
          <span className="text-xs font-bold text-gray-400">Week {week.week} · {DAY_LABELS[day.day - 1]}</span>
          {checkpoint && <span className="text-[10px] font-bold uppercase tracking-widest text-white bg-pink-500 px-2 py-0.5 rounded-full">✦ Checkpoint</span>}
          {nb.index >= 0 && <span className="text-xs text-gray-400 ml-auto">Lesson {nb.index + 1} of {nb.total}</span>}
        </div>
        <h1 className="mt-3 text-3xl sm:text-4xl font-black tracking-tight text-gray-900 dark:text-white leading-tight">{day.title}</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{week.theme}</p>

        {day.description && (
          <p data-guide="roadmap-lesson" className="mt-6 rounded-xl border border-black/10 dark:border-white/10 bg-black/[0.03] dark:bg-white/[0.04] px-4 py-3 text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
            <b className="text-gray-900 dark:text-white">Today&apos;s task: </b>{day.description}
          </p>
        )}

        {day.content && <div className="mt-6"><Markdown text={day.content} /></div>}

        {day.resources && day.resources.length > 0 && (
          <section className="mt-8" aria-label="Resources">
            <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3">Resources</h2>
            <ul className="flex flex-col gap-2">
              {day.resources.map((r) => (
                <li key={r.url}>
                  <a href={r.url} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-2 text-sm text-blue-600 dark:text-blue-300 rounded-xl px-3 py-2.5 border border-blue-500/20 bg-blue-500/5 hover:bg-blue-500/10 transition">
                    <span aria-hidden>↗</span><span className="group-hover:underline">{r.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        {day.interviewTip && (
          <section className="mt-8 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4" aria-label="Interview tip">
            <div className="flex items-center gap-2 mb-2"><span>💡</span><span className="text-xs font-bold uppercase tracking-widest text-amber-700 dark:text-amber-300">Interview tip</span></div>
            <p className="text-sm text-amber-900 dark:text-amber-100 leading-relaxed italic">{day.interviewTip}</p>
          </section>
        )}

        <DayTutor title={day.title} detail={detail} />
        <DayFooter
          trackId={track.id}
          week={week.week}
          day={day.day}
          prev={nb.prev ? { week: nb.prev.week.week, day: nb.prev.day.day, title: nb.prev.day.title } : null}
          next={nb.next ? { week: nb.next.week.week, day: nb.next.day.day, title: nb.next.day.title } : null}
        />
        <p className="mt-8 text-center text-xs text-gray-400"><Link href={`/roadmap/${track.id}`} className="hover:text-violet-500">← Back to the full roadmap</Link></p>
      </main>
    </div>
  );
}
