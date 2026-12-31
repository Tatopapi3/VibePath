"use client";

import Link from "next/link";
import { NN_TOPICS } from "@/lib/nn/content";
import { useNnProgress } from "@/lib/nn/progress";
import { useGuide } from "@/lib/tutor/useGuide";
import { NN_OVERVIEW_GUIDE } from "@/lib/tutor/pageGuides";
import { useTutorContext } from "@/lib/tutor/useTutorContext";
import NnArt from "./NnArt";

/** The six-panel overview: a dark, animated card per network type, each opening its own lab. */
export default function NnOverview() {
  const { passed } = useNnProgress();
  useGuide(NN_OVERVIEW_GUIDE, { auto: true, maxAuto: 2, delayMs: 1500 });
  useTutorContext("roadmap", "Neural networks: the six types", `Six kinds of neural network, each with an interactive lab: ${NN_TOPICS.map((t) => `${t.title} (${t.usedFor})`).join(", ")}.`);
  const done = NN_TOPICS.filter((t) => passed.has(t.id)).length;
  return (
    <div>
      <div data-guide="nn-panels" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {NN_TOPICS.map((t, i) => (
          <Link key={t.id} href={`/roadmap/neural-networks/${t.id}`} className="group relative overflow-hidden rounded-3xl border border-slate-700/70 bg-slate-950 shadow-lg transition hover:-translate-y-1 hover:shadow-2xl" style={{ ["--accent" as string]: t.accent }}>
            <div className="flex h-14 items-center justify-between gap-3 border-b border-white/10 px-4">
              <h2 className="text-[11px] font-black uppercase tracking-[0.14em] text-slate-100">{t.title}</h2>
              <span className="text-[10px] font-bold text-slate-400">{String(i + 1).padStart(2, "0")}</span>
            </div>
            <div className="aspect-[8/5] px-3 pt-2"><NnArt id={t.id} accent={t.accent} /></div>
            <div className="flex items-center justify-between px-4 pb-4 pt-1">
              <span className="text-sm font-black text-white" style={{ textShadow: `0 0 18px ${t.accent}88` }}>{t.usedFor}</span>
              <span className="text-xs font-bold" style={{ color: t.accent }}>{passed.has(t.id) ? "✓ proved" : "Open the lab →"}</span>
            </div>
            <div className="absolute inset-x-0 top-0 h-0.5 opacity-80" style={{ background: t.accent }} />
          </Link>
        ))}
      </div>
      <p className="mt-4 text-center text-xs text-gray-500 dark:text-gray-400">{done} of {NN_TOPICS.length} labs proved · saved in this browser</p>
    </div>
  );
}
