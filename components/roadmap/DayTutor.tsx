"use client";

import { useTutorContext } from "@/lib/tutor/useTutorContext";
import { useTutorStore } from "@/lib/tutor/store";

/** Hands the day's lesson to the VibePath tutor and offers a one-click way to open it. */
export default function DayTutor({ title, detail }: { title: string; detail: string }) {
  useTutorContext("roadmap", title, detail);
  const open = useTutorStore((s) => s.setOpen);
  return (
    <div className="mt-8 rounded-2xl border border-violet-500/25 bg-violet-500/[0.07] p-4 flex flex-wrap items-center gap-3">
      <div className="flex-1 min-w-[14rem]">
        <div className="text-sm font-black text-gray-900 dark:text-white">🎓 Ask the coach about this lesson</div>
        <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Explain it simply, quiz you like an interviewer, or suggest what to build.</div>
      </div>
      <button onClick={() => open(true)} className="px-4 py-2 rounded-xl text-sm font-black text-white bg-gradient-to-r from-violet-500 to-fuchsia-600 hover:brightness-110 transition">Open the coach</button>
    </div>
  );
}
