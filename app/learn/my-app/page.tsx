"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import MyAppNav from "@/components/myapp/MyAppNav";
import { doneCount, listCurricula, removeCurriculum } from "@/lib/projects/curricula";
import type { AppCurriculumRecord } from "@/lib/appcurriculum/types";
import type { Guide } from "@/lib/tutor/store";
import { useGuide } from "@/lib/tutor/useGuide";
import { useTutorContext } from "@/lib/tutor/useTutorContext";

export default function MyApps() {
  const [records, setRecords] = useState<AppCurriculumRecord[] | null>(null);
  useEffect(() => { let alive = true; listCurricula().then((r) => { if (alive) setRecords(r); }, () => { if (alive) setRecords([]); }); return () => { alive = false; }; }, []);
  useTutorContext("learn", "My apps");

  const guide = useMemo<Guide>(() => ({
    id: "my-apps-list",
    title: "Your personal curricula",
    steps: [
      { id: "list", title: "Lessons made from your own apps", say: ["Every time you build an app and choose \"Build my personal curriculum\", the lessons land here. They are written about the real code in your app, so everything you learn is something you can see on screen.", "Open one to continue where you left off. Your progress is saved in this browser."], selector: '[data-guide="my-apps"]' },
    ],
  }), []);
  useGuide(guide, { auto: false });

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <MyAppNav />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 pb-24">
        <h1 className="text-3xl font-black text-gray-900 dark:text-white">My apps</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Lessons and quizzes written about the apps you built. The last five are kept in this browser.</p>

        <div data-guide="my-apps" className="mt-6 space-y-3">
          {records === null && <div className="h-24 rounded-2xl bg-black/5 dark:bg-white/5 animate-pulse" aria-label="Loading" />}
          {records?.length === 0 && (
            <div className="rounded-3xl border border-dashed border-black/15 dark:border-white/15 p-8 text-center">
              <div className="text-4xl" aria-hidden>🎯</div>
              <h2 className="mt-2 text-lg font-black text-gray-900 dark:text-white">No personal curriculum yet</h2>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400 max-w-sm mx-auto">Build an app, then choose &quot;Build my personal curriculum&quot;. Lessons about your own code will show up here.</p>
              <Link href="/projects" className="inline-block mt-4 px-5 py-2.5 rounded-xl text-sm font-black text-white bg-gradient-to-r from-violet-600 to-fuchsia-600">Build an app →</Link>
            </div>
          )}
          {records?.map((r) => {
            const total = r.curriculum.lessons.length;
            const done = doneCount(r);
            return (
              <article key={r.id} className="rounded-2xl border border-black/10 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] p-4">
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <h2 className="font-black text-gray-900 dark:text-white truncate">{r.curriculum.title}</h2>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-2">&ldquo;{r.prompt}&rdquo;</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">{r.curriculum.concepts.slice(0, 5).map((c) => <span key={c} className="px-2 py-0.5 rounded-full bg-black/5 dark:bg-white/10 text-[10px] font-bold text-gray-600 dark:text-gray-300">{c}</span>)}</div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="text-xs font-black text-gray-900 dark:text-white tabular-nums">{done}/{total}</div>
                    <div className="text-[10px] text-gray-400">lessons done</div>
                  </div>
                </div>
                <div className="mt-3 h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden" role="progressbar" aria-valuenow={done} aria-valuemin={0} aria-valuemax={total} aria-label="Lessons done"><div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500" style={{ width: `${(done / total) * 100}%` }} /></div>
                <div className="mt-3 flex items-center gap-3">
                  <Link href={`/learn/my-app/${r.id}`} className="px-4 py-2 rounded-xl text-xs font-black text-white bg-gradient-to-r from-violet-600 to-fuchsia-600">{done === 0 ? "Start" : done === total ? "Review" : "Continue"} →</Link>
                  <span className="text-[11px] text-gray-400">{new Date(r.createdAt).toLocaleDateString()}</span>
                  <button onClick={() => { if (window.confirm(`Delete "${r.curriculum.title}" and its progress?`)) void removeCurriculum(r.id).then(setRecords, () => {}); }} className="ml-auto text-xs font-bold text-gray-400 hover:text-rose-500">Delete</button>
                </div>
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
}
