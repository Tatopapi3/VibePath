"use client";

import type { LabSlider } from "@/lib/play/labtools";

/** Drag a number in the code (marked with @slider) and the game restarts with the new value. */
export default function LabSliders({ sliders, onChange }: { sliders: LabSlider[]; onChange: (s: LabSlider, value: number) => void }) {
  if (!sliders.length) return null;
  return (
    <div data-guide="lab-sliders" className="rounded-xl border border-black/10 dark:border-white/10 p-3">
      <div className="text-[10px] font-bold uppercase tracking-widest text-gray-400">🎚️ Tweak it: drag, watch the game change</div>
      <div className="mt-2 grid sm:grid-cols-2 gap-x-5 gap-y-2">
        {sliders.map((s) => (
          <label key={s.line} className="flex items-center gap-2 text-xs text-gray-700 dark:text-gray-200">
            <span className="w-24 truncate font-mono font-bold" title={s.name}>{s.name}</span>
            <input type="range" min={s.min} max={s.max} step={s.step} value={s.value} onChange={(e) => onChange(s, Number(e.target.value))} className="flex-1 accent-violet-500" aria-label={s.name} />
            <span className="w-10 text-right font-mono tabular-nums text-violet-500 font-bold">{s.value}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
