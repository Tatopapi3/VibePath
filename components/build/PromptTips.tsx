"use client";

import { useTutorStore } from "@/lib/tutor/store";

export const PROMPT_TIPS = [
  { title: "Say what, who and the ONE thing", body: "\"A budget tracker for students that shows how much is left this month.\" What it is, who it is for, and the one action it should do well." },
  { title: "Ask for one change at a time", body: "Small steps are easier to test and easy to undo. Get the first version working, then ask for the next thing." },
  { title: "Use real words, not placeholders", body: "Write the actual names, labels and sample items you want instead of \"lorem ipsum\" or \"some text\". The app will feel real from the first try." },
];

/** Three short tips under the build box, and a way to get the tutor's help with the draft. */
export default function PromptTips({ draft, onAskTutor }: { draft: string; onAskTutor: () => void }) {
  const setOpen = useTutorStore((s) => s.setOpen);
  return (
    <section data-guide="prompt-tips" aria-label="Tips for a good description" className="mt-5 rounded-2xl border border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.03] p-4">
      <div className="text-[10px] font-black uppercase tracking-widest text-gray-400">Three tips for a great first try</div>
      <ol className="mt-2 space-y-2">
        {PROMPT_TIPS.map((t, i) => (
          <li key={t.title} className="flex gap-2.5">
            <span className="w-5 h-5 shrink-0 rounded-full bg-violet-500/15 text-violet-700 dark:text-violet-200 text-[11px] font-black flex items-center justify-center">{i + 1}</span>
            <p className="text-xs text-gray-600 dark:text-gray-300 leading-snug"><b className="text-gray-900 dark:text-white">{t.title}.</b> {t.body}</p>
          </li>
        ))}
      </ol>
      <button
        type="button"
        onClick={() => { onAskTutor(); setOpen(true); }}
        className="mt-3 text-xs font-black px-3 py-2 rounded-xl border border-violet-500/40 text-violet-700 dark:text-violet-200 hover:bg-violet-500/10"
      >🎓 Ask the tutor to improve my prompt</button>
      {draft.trim() === "" && <span className="ml-2 text-[11px] text-gray-400">(write a first draft above, then ask)</span>}
    </section>
  );
}
