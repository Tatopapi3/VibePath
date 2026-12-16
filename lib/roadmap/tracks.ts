// Roadmap tracks. To add one (for example the AI Product Engineer path): write its weeks in a new file next to
// ai-engineer.ts, add an entry here with status "live", and it appears on /roadmap with its own overview and day pages.
import { aiEngineerWeeks } from "./ai-engineer";
import type { RoadmapDay, RoadmapTrack, RoadmapWeek } from "./types";

export const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export const TRACKS: RoadmapTrack[] = [
  {
    id: "ai-engineer",
    title: "AI Engineer",
    short: "AI Engineer",
    emoji: "🛠️",
    status: "live",
    blurb: "A build-first path from “I can code” to shipping production AI: LLM apps, RAG, agents, evaluation, safety and getting hired.",
    audience: "You can write some code and want to build real products on top of foundation models.",
    outcomes: ["Ship an LLM feature with tool use and retrieval", "Measure quality, cost and latency", "Build one signal project you can show", "Answer interview questions with confidence"],
    weeks: aiEngineerWeeks,
  },
  {
    id: "ai-product-engineer",
    title: "AI Product Engineer",
    short: "AI Product Engineer",
    emoji: "🧭",
    status: "coming-soon",
    blurb: "For people who decide what AI features to build and why: scoping, evaluation as acceptance criteria, product metrics and shipping with engineers.",
    audience: "Product-minded builders who work between design, engineering and the model.",
    outcomes: [],
    weeks: [],
  },
];

export const getTrack = (id: string) => TRACKS.find((t) => t.id === id);

export const dayHref = (trackId: string, week: number, day: number) => `/roadmap/${trackId}/${week}/${day}`;

export const isStudyDay = (d: RoadmapDay) => d.status !== "rest";

export const progressKey = (trackId: string, week: number, day: number) => `${trackId}:${week}:${day}`;

export function phasesOf(track: RoadmapTrack): string[] {
  return Array.from(new Set(track.weeks.map((w) => w.phase)));
}

export function studyDays(track: RoadmapTrack): { week: RoadmapWeek; day: RoadmapDay }[] {
  return track.weeks.flatMap((week) => week.days.filter(isStudyDay).map((day) => ({ week, day })));
}

export function neighbours(track: RoadmapTrack, week: number, day: number) {
  const list = studyDays(track);
  const i = list.findIndex((x) => x.week.week === week && x.day.day === day);
  return { prev: i > 0 ? list[i - 1] : null, next: i >= 0 && i < list.length - 1 ? list[i + 1] : null, index: i, total: list.length };
}

export const slugSafe = (s: string) => s.replace(/\s+/g, "-").replace(/[^A-Za-z0-9-]/g, "").toLowerCase();

/** Colours per phase: dot, chip and a soft tile that works in light and dark. */
export const PHASE_STYLE: Record<string, { dot: string; chip: string; tile: string }> = {
  "Foundations": { dot: "bg-violet-500", chip: "bg-violet-600", tile: "bg-violet-500/10 border-violet-500/25" },
  "LLMs & RAG": { dot: "bg-blue-500", chip: "bg-blue-600", tile: "bg-blue-500/10 border-blue-500/25" },
  "Agents & Orchestration": { dot: "bg-cyan-500", chip: "bg-cyan-600", tile: "bg-cyan-500/10 border-cyan-500/25" },
  "Ops & Evaluation": { dot: "bg-emerald-500", chip: "bg-emerald-600", tile: "bg-emerald-500/10 border-emerald-500/25" },
  "Safety & Ethics": { dot: "bg-rose-500", chip: "bg-rose-600", tile: "bg-rose-500/10 border-rose-500/25" },
  "ML/DL Foundations": { dot: "bg-amber-500", chip: "bg-amber-600", tile: "bg-amber-500/10 border-amber-500/25" },
  "Signal Project": { dot: "bg-orange-500", chip: "bg-orange-600", tile: "bg-orange-500/10 border-orange-500/25" },
  "Resume & Interviews": { dot: "bg-indigo-500", chip: "bg-indigo-600", tile: "bg-indigo-500/10 border-indigo-500/25" },
  "Get Hired": { dot: "bg-green-500", chip: "bg-green-600", tile: "bg-green-500/10 border-green-500/25" },
};
export const phaseStyle = (phase: string) => PHASE_STYLE[phase] ?? { dot: "bg-gray-500", chip: "bg-gray-600", tile: "bg-gray-500/10 border-gray-500/25" };
