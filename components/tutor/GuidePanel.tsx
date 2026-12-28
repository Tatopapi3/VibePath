"use client";

import Link from "next/link";
import { useTutorStore } from "@/lib/tutor/store";

/** The tutor walking someone through a page: the current stop, what it says, and how to move on. */
export default function GuidePanel({ onAsk, busy }: { onAsk: (text: string) => void; busy: boolean }) {
  const guide = useTutorStore((s) => s.guide);
  const i = useTutorStore((s) => s.stepIndex);
  const next = useTutorStore((s) => s.nextStep);
  const prev = useTutorStore((s) => s.prevStep);
  const end = useTutorStore((s) => s.endGuide);
  if (!guide) return null;
  const step = guide.steps[i];
  if (!step) return null;
  const last = i === guide.steps.length - 1;
  const pct = Math.round(((i + 1) / guide.steps.length) * 100);

  return (
    <section aria-label={`Walkthrough: ${guide.title}`} className="rounded-2xl border border-violet-500/30 bg-gradient-to-b from-violet-500/10 to-transparent p-3.5">
      <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-widest text-violet-600 dark:text-violet-300">
        <span className="truncate">🧭 {guide.title}</span>
        <span className="tabular-nums shrink-0">{i + 1} / {guide.steps.length}</span>
      </div>
      <div className="mt-1.5 h-1 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Walkthrough progress">
        <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 transition-[width] duration-300" style={{ width: `${pct}%` }} />
      </div>

      {step.title && <h2 key={`t-${step.id}`} className="mt-3 text-sm font-black text-gray-900 dark:text-white">{step.title}</h2>}
      <div key={step.id} className="mt-2 space-y-2" aria-live="polite">
        {step.say.map((m, k) => (
          <p
            key={k}
            style={{ animation: `vp-guide-in 280ms ease-out ${k * 380}ms both` }}
            className="rounded-2xl rounded-tl-sm bg-white dark:bg-gray-900 border border-black/5 dark:border-white/10 px-3 py-2 text-[13px] leading-relaxed text-gray-800 dark:text-gray-100 whitespace-pre-wrap"
          >{m}</p>
        ))}
      </div>

      {step.cta && (
        <Link href={step.cta.href} className="mt-3 inline-block text-xs font-black text-violet-600 dark:text-violet-300 underline underline-offset-2">{step.cta.label} →</Link>
      )}

      <div className="mt-3 flex flex-wrap gap-1.5">
        <button disabled={busy} onClick={() => onAsk("Explain this part again in a different way, with a new example.")} className="text-[11px] font-bold px-2.5 py-1 rounded-full border border-black/10 dark:border-white/15 text-gray-600 dark:text-gray-300 hover:border-violet-500/50 disabled:opacity-40">Explain it differently</button>
        <button disabled={busy} onClick={() => onAsk("Quiz me with one short question about this part, then wait for my answer.")} className="text-[11px] font-bold px-2.5 py-1 rounded-full border border-black/10 dark:border-white/15 text-gray-600 dark:text-gray-300 hover:border-violet-500/50 disabled:opacity-40">Quiz me on this</button>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <button onClick={prev} disabled={i === 0} className="px-3 py-2 rounded-xl text-xs font-bold border border-black/10 dark:border-white/15 text-gray-600 dark:text-gray-300 disabled:opacity-30">← Back</button>
        <button onClick={next} className="flex-1 px-4 py-2 rounded-xl text-xs font-black text-white bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:brightness-110">{last ? "Finish ✓" : "Next →"}</button>
        <button onClick={() => end(false)} className="px-2 py-2 text-[11px] font-bold text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">End tour</button>
      </div>
    </section>
  );
}
