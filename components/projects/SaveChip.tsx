"use client";

import Link from "next/link";
import type { useBuilderProject } from "@/lib/projects/useBuilderProject";
import { isFull } from "@/lib/mode";

type Project = ReturnType<typeof useBuilderProject>;

/** Builder toolbar: where this app is saved, and a calm way to retry or turn autosave off. Rendered only in the full build. */
export default function SaveChip({ kind, project, onFixLimit }: { kind: "account" | "local"; project: Project; onFixLimit?: () => void }) {
  const { status, message, autosave, setAutosave, saveNow, unsaved, projectId } = project;
  const where = kind === "account" ? "your account" : "this browser";
  const tone = status === "error" || status === "limit" ? "text-rose-500" : status === "offline" ? "text-amber-500" : "text-emerald-500";
  let label = "";
  if (status === "saving") label = "Saving…";
  else if (status === "saved") label = kind === "account" ? "Saved to My Projects" : "Saved on this device";
  else if (status === "offline") label = "Offline: will save when you're back";
  else if (status === "limit") label = "Not saved: project limit reached";
  else if (status === "error") label = "Couldn't save";
  else if (!autosave && unsaved) label = "Not saved yet";
  return (
    <div data-guide="build-save" className="flex items-center gap-1.5" aria-live="polite">
      {label && <span role="status" title={message ?? undefined} className={`text-[11px] font-bold ${status === "idle" ? "text-gray-500" : tone}`}>{label}</span>}
      {status === "error" && message && <span className="hidden sm:inline max-w-[24rem] truncate text-[11px] text-gray-500 dark:text-gray-400" title={message}>{message}</span>}
      {(status === "error" || status === "offline" || (!autosave && unsaved)) && (
        <button onClick={() => void saveNow()} className="text-xs font-bold text-violet-600 dark:text-violet-300 px-2 py-1 rounded-lg hover:bg-violet-500/10">{status === "error" || status === "offline" ? "Retry" : "Save now"}</button>
      )}
      {status === "limit" && onFixLimit && <button onClick={onFixLimit} className="text-xs font-bold text-violet-600 dark:text-violet-300 px-2 py-1 rounded-lg hover:bg-violet-500/10">Make room</button>}
      {projectId && <Link href="/projects" className="text-xs text-gray-500 hover:text-gray-900 dark:hover:text-white px-2 py-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/5">📁 My Projects</Link>}
      {kind === "local" && isFull() && <Link href="/login?next=/projects" className="text-[11px] font-bold text-violet-600 dark:text-violet-300 hover:underline" title={`Saved in ${where} only`}>Sign in to keep it on every device</Link>}
      {kind === "local" && !isFull() && <span className="hidden lg:inline text-[11px] text-gray-500" title="The full version of VibePath lets you sign in and keep projects on every device">Demo: stays on this device</span>}
      <label className="hidden md:flex items-center gap-1 text-[11px] text-gray-500 dark:text-gray-400 cursor-pointer select-none">
        <input type="checkbox" checked={autosave} onChange={(e) => setAutosave(e.target.checked)} className="accent-violet-600" /> Autosave
      </label>
    </div>
  );
}
