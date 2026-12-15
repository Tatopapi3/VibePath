"use client";

import { useState } from "react";
import RichText from "./RichText";

/** A lesson split into small steps (separated by a `---` line), with a "try it" experiment at the end. */
export default function LessonSteps({ text, tryIt }: { text: string; tryIt?: string }) {
  const parts = text.split(/\n\n---\n\n/);
  const [i, setI] = useState(0);
  const last = parts.length - 1;
  return (
    <section aria-label="Lesson" className="rounded-2xl border border-black/10 dark:border-white/10 bg-gray-50 dark:bg-gray-900/50 p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Lesson{parts.length > 1 ? ` · step ${i + 1} of ${parts.length}` : ""}</div>
        {parts.length > 1 && (
          <div className="flex gap-1.5" role="tablist" aria-label="Lesson steps">
            {parts.map((_, k) => (
              <button key={k} role="tab" aria-selected={k === i} aria-label={`Step ${k + 1}`} onClick={() => setI(k)} className={`h-2 rounded-full transition-all ${k === i ? "w-6 bg-violet-500" : "w-2 bg-black/15 dark:bg-white/20 hover:bg-violet-400/60"}`} />
            ))}
          </div>
        )}
      </div>
      <RichText text={parts[i]} />
      {parts.length > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <button onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0} className="text-xs font-bold text-gray-500 disabled:opacity-30 hover:text-gray-900 dark:hover:text-white">← Back</button>
          {i < last && <button onClick={() => setI(i + 1)} className="px-4 py-2 rounded-xl text-xs font-black text-white bg-gradient-to-r from-violet-500 to-fuchsia-600 hover:brightness-110">Next step →</button>}
        </div>
      )}
      {tryIt && i === last && (
        <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-3 text-[13px] text-amber-900 dark:text-amber-200">
          <div className="text-[10px] font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400 mb-1">🎯 Try it</div>
          {tryIt}
        </div>
      )}
    </section>
  );
}
