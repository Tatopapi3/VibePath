"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { detectLearnLang } from "@/lib/builder/detect";
import { addCurriculum } from "@/lib/projects/curricula";
import type { AppCurriculum } from "@/lib/appcurriculum/types";
import { useTutorStore } from "@/lib/tutor/store";
import { BUILD_DONE_GUIDE } from "@/lib/tutor/pageGuides";

const LANG_NAME = { html: "HTML", css: "CSS", javascript: "JavaScript" } as const;

/** After a build: a calm card with three ways forward. Never a modal, and it stays out of the way once dismissed. */
export default function WhatNext({ code, prompt, projectId, onImprove, onDismiss }: { code: string; prompt: string; /** the saved project this app belongs to (full build, signed in) */ projectId?: string | null; onImprove: () => void; onDismiss: () => void }) {
  const router = useRouter();
  const startGuide = useTutorStore((s) => s.startGuide);
  const { lang, reason } = useMemo(() => detectLearnLang(code), [code]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function buildCurriculum() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/app-curriculum", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code, prompt }) });
      const data = (await res.json().catch(() => null)) as { curriculum?: AppCurriculum; error?: string } | null;
      if (!res.ok || !data?.curriculum) throw new Error(data?.error || "Couldn't build your lessons. Please try again.");
      const id = await addCurriculum(prompt, code, data.curriculum, projectId);
      router.push(`/learn/my-app/${id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      setBusy(false);
    }
  }

  return (
    <section data-guide="build-next" aria-label="What to do next" className="mx-4 mt-3 rounded-2xl border border-violet-500/30 bg-gradient-to-br from-violet-500/10 via-transparent to-cyan-500/10 p-4">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-black text-gray-900 dark:text-white">Your app is ready. What would you like to do?</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Click around your app first. Then pick whichever feels right. You can always come back to this.</p>
        </div>
        <button onClick={() => startGuide(BUILD_DONE_GUIDE)} className="shrink-0 text-[11px] font-bold text-violet-600 dark:text-violet-300 hover:underline">🧭 Show me around</button>
        <button onClick={onDismiss} aria-label="Hide this for now" className="shrink-0 w-6 h-6 -mr-1 rounded-md text-lg leading-none text-gray-400 hover:bg-black/5 dark:hover:bg-white/10">×</button>
      </div>

      <div className="mt-3 grid sm:grid-cols-3 gap-2.5">
        <button onClick={onImprove} className="text-left rounded-xl border border-black/10 dark:border-white/15 bg-white/70 dark:bg-white/[0.04] p-3 hover:border-violet-500/50 transition">
          <div className="text-xl" aria-hidden>🧪</div>
          <div className="mt-1 text-xs font-black text-gray-900 dark:text-white">Keep testing and improving it</div>
          <div className="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400 leading-snug">Ask for a change in plain words. I rebuild it from this version, and you can undo.</div>
        </button>
        <div className="rounded-xl border border-black/10 dark:border-white/15 bg-white/70 dark:bg-white/[0.04] p-3">
          <div className="text-xl" aria-hidden>📚</div>
          <div className="mt-1 text-xs font-black text-gray-900 dark:text-white">Go to the curriculum</div>
          <div className="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400 leading-snug">Start with {LANG_NAME[lang]}: {reason}. Read the cheat sheet first, then the lessons.</div>
          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-black">
            <Link href={`/learn?lang=${lang}`} className="text-violet-600 dark:text-violet-300 hover:underline">Open {LANG_NAME[lang]} lessons →</Link>
            <Link href={`/cheatsheet/${lang}?start=1`} className="text-gray-500 dark:text-gray-400 hover:underline">Cheat sheet first</Link>
          </div>
        </div>
        <button onClick={buildCurriculum} disabled={busy} className="text-left rounded-xl border border-fuchsia-500/40 bg-fuchsia-500/[0.08] p-3 hover:border-fuchsia-500/70 disabled:opacity-70 transition">
          <div className="text-xl" aria-hidden>{busy ? "⏳" : "🎯"}</div>
          <div className="mt-1 text-xs font-black text-gray-900 dark:text-white">{busy ? "Building your lessons…" : "Build my personal curriculum"}</div>
          <div className="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400 leading-snug">{busy ? "Reading your app and writing lessons about it. This takes about 20 seconds." : "Lessons and quizzes made from the code of THIS app, so everything you learn is on screen."}</div>
        </button>
      </div>
      {error && <p role="alert" className="mt-2.5 text-xs text-rose-600 dark:text-rose-300">{error} <button onClick={buildCurriculum} className="font-bold underline">Try again</button></p>}
    </section>
  );
}
