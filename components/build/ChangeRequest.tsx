"use client";

import { useState, type Ref } from "react";
import VersionHistory from "./VersionHistory";
import type { AppVersion } from "@/lib/builder/versions";

const CHIPS = ["Make it blue", "Add a dark mode", "Add a save button", "Make it look more modern"];

/** "Ask for a change": the improve-it loop under the preview, with version labels and one-step undo. */
export default function ChangeRequest({ onSubmit, busy, versions, canUndo, onUndo, onRestore, error, onRetry, inputRef }: {
  onSubmit: (text: string) => void; busy: boolean; versions: AppVersion[]; canUndo: boolean; onUndo: () => void; onRestore: (label: string) => void; error: string | null; onRetry?: () => void; inputRef?: Ref<HTMLInputElement>;
}) {
  const version = versions[versions.length - 1]?.label ?? "v1";
  const [text, setText] = useState("");
  const go = (t: string) => { const v = t.trim(); if (!v || busy) return; onSubmit(v); setText(""); };
  return (
    <div className="px-4 py-2.5 border-b border-black/5 dark:border-white/5 bg-white dark:bg-gray-950">
      <form onSubmit={(e) => { e.preventDefault(); go(text); }} className="flex items-center gap-2">
        <span className="shrink-0 px-2 py-1 rounded-md bg-violet-500/15 text-violet-700 dark:text-violet-200 text-[11px] font-black tabular-nums" title="Which version of your app you are looking at">{version}</span>
        <label className="flex-1 min-w-0">
          <span className="sr-only">Ask for a change to your app</span>
          <input ref={inputRef} value={text} onChange={(e) => setText(e.target.value)} disabled={busy} maxLength={600} placeholder="Ask for a change, e.g. make the buttons bigger" className="w-full rounded-lg border border-black/10 dark:border-white/15 bg-gray-50 dark:bg-gray-900 px-3 py-2 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:border-violet-500 disabled:opacity-60" />
        </label>
        <button type="submit" disabled={busy || !text.trim()} className="shrink-0 px-3.5 py-2 rounded-lg text-xs font-black text-white bg-gradient-to-r from-violet-600 to-fuchsia-600 disabled:opacity-40">Change it</button>
        <button type="button" onClick={onUndo} disabled={!canUndo || busy} className="shrink-0 px-2.5 py-2 rounded-lg text-xs font-bold border border-black/10 dark:border-white/15 text-gray-600 dark:text-gray-300 disabled:opacity-30">↶ Undo</button>
        <VersionHistory versions={versions} onRestore={onRestore} disabled={busy} />
      </form>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {CHIPS.map((c) => <button key={c} type="button" disabled={busy} onClick={() => go(c)} className="text-[11px] font-bold px-2 py-0.5 rounded-full border border-black/10 dark:border-white/15 text-gray-500 dark:text-gray-400 hover:border-violet-500/50 disabled:opacity-40">{c}</button>)}
      </div>
      {error && (
        <p role="alert" className="mt-1.5 text-xs text-rose-600 dark:text-rose-300">
          {error} Your app is unchanged.{" "}
          {onRetry && <button type="button" onClick={onRetry} className="font-black underline">🔧 Try to fix it</button>}
        </p>
      )}
    </div>
  );
}
