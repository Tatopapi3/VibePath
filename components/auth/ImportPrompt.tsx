"use client";

import { useSyncStore } from "@/lib/sync/store";

/** One-time step after first sign-in: offer to keep what this browser already has. Nothing is changed until they say yes. */
export default function ImportPrompt() {
  const state = useSyncStore((s) => s.state);
  const summary = useSyncStore((s) => s.importSummary);
  const answer = useSyncStore((s) => s.answerImport);
  if (state !== "needs-import" || !answer) return null;
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="import-title" className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-white/10 p-6 shadow-2xl">
        <h2 id="import-title" className="text-lg font-bold text-gray-900 dark:text-white">Keep your progress from this device?</h2>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">We found this on your device. Add it to your account so it follows you everywhere. Anything already on your account is kept.</p>
        <ul className="mt-4 space-y-1.5 text-sm text-gray-800 dark:text-gray-200">
          {summary.map((s) => <li key={s.label} className="flex justify-between rounded-lg bg-gray-100 dark:bg-white/5 px-3 py-1.5"><span>{s.label}</span><strong>{s.count}</strong></li>)}
        </ul>
        <div className="mt-5 flex gap-3">
          <button autoFocus onClick={() => answer(true)} className="flex-1 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500">Import to my account</button>
          <button onClick={() => answer(false)} className="rounded-xl border border-gray-300 dark:border-white/15 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5">Not now</button>
        </div>
        <p className="mt-3 text-xs text-gray-500">Not now keeps everything on this device untouched; syncing waits until you decide.</p>
      </div>
    </div>
  );
}
