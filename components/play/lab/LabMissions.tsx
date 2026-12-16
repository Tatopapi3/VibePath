"use client";

import { DIFFICULTY_CLASS, DIFFICULTY_EMOJI, DIFFICULTY_LABEL } from "@/lib/play/difficulty";
import type { LabMission } from "@/lib/play/labapi";

const XP = { beginner: 10, medium: 20, hard: 35 } as const;
export const missionXp = (m: LabMission) => XP[m.level];

/** Challenge cards: beginner, medium and hard remix tasks. Some tick themselves when the game reports the result. */
export default function LabMissions({ missions, isDone, onCheck }: { missions: LabMission[]; isDone: (m: LabMission) => boolean; onCheck: (m: LabMission) => void }) {
  const done = missions.filter(isDone).length;
  return (
    <div>
      <div className="text-[11px] text-gray-500 dark:text-gray-400">{done} of {missions.length} done · ✨ marks missions that check themselves while you play</div>
      <ul className="mt-3 space-y-2.5">
        {missions.map((m) => {
          const d = isDone(m);
          const auto = m.check.kind !== "manual";
          return (
            <li key={m.text} className={`rounded-xl border p-3 ${d ? "border-emerald-500/30 bg-emerald-500/5" : "border-black/10 dark:border-white/10"}`}>
              <label className={`flex items-start gap-2.5 text-sm ${auto ? "" : "cursor-pointer"}`}>
                <input type="checkbox" checked={d} disabled={auto || d} onChange={() => onCheck(m)} className="mt-1 accent-violet-500" aria-label={m.text} />
                <span className="flex-1">
                  <span className={`text-gray-800 dark:text-gray-100 ${d ? "line-through opacity-60" : ""}`}>{auto && "✨ "}{m.text}</span>
                  <span className="mt-1 flex items-center gap-2">
                    <span className={`px-1.5 py-px rounded-full border text-[9px] font-black uppercase tracking-wider ${DIFFICULTY_CLASS[m.level]}`}>{DIFFICULTY_EMOJI[m.level]} {DIFFICULTY_LABEL[m.level]}</span>
                    <span className="text-[10px] font-bold text-violet-500">+{missionXp(m)} XP</span>
                  </span>
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
