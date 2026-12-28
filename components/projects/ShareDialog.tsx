"use client";

import { useEffect, useRef, useState } from "react";
import type { ProjectRepo, ProjectSummary } from "@/lib/projects/types";

/** Turn the public, read-only link on or off. The link is the project's long random slug; there is no public list of projects. */
export default function ShareDialog({ project, repo, onClose, onChanged }: { project: ProjectSummary; repo: ProjectRepo; onClose: () => void; onChanged: (p: ProjectSummary) => void }) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const first = useRef<HTMLButtonElement>(null);
  const url = project.shareSlug ? `${typeof location !== "undefined" ? location.origin : ""}/p/${project.shareSlug}` : "";
  useEffect(() => {
    first.current?.focus();
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [onClose]);

  async function toggle() {
    setBusy(true); setNote(null);
    try { onChanged(await repo.setSharing(project.id, !project.isPublic)); } catch (e) { setNote({ ok: false, text: e instanceof Error ? e.message : "Couldn't change sharing." }); }
    setBusy(false);
  }
  async function copy() {
    try { await navigator.clipboard.writeText(url); setNote({ ok: true, text: "Link copied." }); } catch { setNote({ ok: false, text: "Couldn't copy. Select the link and copy it by hand." }); }
  }

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="share-title" className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-white/10 p-6 shadow-2xl">
        <h2 id="share-title" className="text-lg font-bold text-gray-900 dark:text-white">Share “{project.title}”</h2>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{project.isPublic ? "Anyone with this link can view your app. They can't change it or see your account." : "Sharing is off. Turn it on to get a link anyone can open to view your app. They can't change it."}</p>
        {project.isPublic && (
          <div className="mt-4 flex gap-2">
            <input readOnly aria-label="Share link" value={url} onFocus={(e) => e.currentTarget.select()} className="flex-1 min-w-0 rounded-lg border border-gray-300 dark:border-white/15 bg-gray-50 dark:bg-gray-950 px-3 py-2 text-xs text-gray-800 dark:text-gray-200" />
            <button onClick={() => void copy()} className="rounded-lg bg-violet-600 px-3 py-2 text-xs font-bold text-white hover:bg-violet-500">Copy</button>
          </div>
        )}
        {note && <p role="status" className={`mt-2 text-xs font-semibold ${note.ok ? "text-emerald-500" : "text-rose-500"}`}>{note.text}</p>}
        <div className="mt-5 flex gap-3">
          <button ref={first} disabled={busy} onClick={() => void toggle()} className={`flex-1 rounded-xl px-4 py-2 text-sm font-semibold disabled:opacity-50 ${project.isPublic ? "border border-gray-300 dark:border-white/15 text-gray-800 dark:text-gray-200" : "bg-violet-600 text-white hover:bg-violet-500"}`}>{busy ? "Working…" : project.isPublic ? "Turn sharing off" : "Turn sharing on"}</button>
          <button onClick={onClose} className="rounded-xl border border-gray-300 dark:border-white/15 px-4 py-2 text-sm text-gray-700 dark:text-gray-300">Done</button>
        </div>
      </div>
    </div>
  );
}
