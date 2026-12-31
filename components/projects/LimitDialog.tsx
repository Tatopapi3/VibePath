"use client";

import { useEffect, useRef, useState } from "react";
import { relativeTime } from "@/lib/projects/logic";
import { usageLabel, usageOf } from "@/lib/projects/limits";
import type { ProjectSummary } from "@/lib/projects/types";
import { isFull } from "@/lib/mode";

export type LimitContext = "start" | "save" | "copy";

const HEADLINE: Record<LimitContext, { title: string; body: string }> = {
  start: { title: "Your project shelf is full", body: "Delete one you no longer need and we will start your new app right away." },
  save: { title: "Your project shelf is full", body: "Your app is safe and still on screen. To keep it as a project, replace one of your existing ones, or download the code." },
  copy: { title: "Your project shelf is full", body: "A copy needs a free spot. Delete one you no longer need first." },
};

/**
 * Friendly stop at the free plan's project limit. It never throws work away: it offers to replace a project (the deleted one can be
 * undone for an hour), to download the code, or to wait for the paid plan.
 */
export default function LimitDialog({ context, projects, limit, kind, onDelete, onDownload, onClose }: {
  context: LimitContext;
  projects: ProjectSummary[];
  limit: number;
  kind: "account" | "local";
  /** Deletes a project; resolves true when it worked. The caller continues with what the learner was doing. */
  onDelete: (p: ProjectSummary) => Promise<boolean>;
  /** Only when there is an unsaved app to rescue (the builder). */
  onDownload?: () => void;
  onClose: () => void;
}) {
  const [confirming, setConfirming] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const first = useRef<HTMLButtonElement>(null);
  const u = usageOf(projects.length, limit);
  const copy = HEADLINE[context];

  useEffect(() => {
    first.current?.focus();
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [onClose]);

  async function del(p: ProjectSummary) {
    if (confirming !== p.id) { setConfirming(p.id); return; }
    setBusy(true);
    const ok = await onDelete(p);
    setBusy(false);
    if (!ok) setConfirming(null);
  }

  const btn = "rounded-xl px-3.5 py-2 text-xs font-black";
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="limit-title" data-testid="limit-dialog" className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-white/10 p-6 shadow-2xl">
        <div className="flex items-start gap-3">
          <span className="text-3xl" aria-hidden>🗂️</span>
          <div className="min-w-0">
            <h2 id="limit-title" className="text-lg font-black text-gray-900 dark:text-white">{copy.title}</h2>
            <p className="text-xs font-bold text-violet-600 dark:text-violet-300 mt-0.5">{usageLabel(u)} used on the free plan</p>
          </div>
        </div>
        <p className="mt-3 text-sm text-gray-600 dark:text-gray-300">{copy.body}</p>

        <ul className="mt-4 space-y-2" aria-label="Your projects">
          {projects.map((p, i) => (
            <li key={p.id} className="flex items-center gap-3 rounded-xl border border-black/10 dark:border-white/10 px-3 py-2.5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-gray-900 dark:text-white" title={p.title}>{p.title}</p>
                <p className="text-[11px] text-gray-500 dark:text-gray-400">Edited {relativeTime(p.updatedAt)} · v{p.currentVersion}</p>
              </div>
              <button
                ref={i === 0 ? first : undefined} disabled={busy} onClick={() => void del(p)}
                aria-label={confirming === p.id ? `Confirm: ${context === "save" ? "replace" : "delete"} ${p.title}` : `${context === "save" ? "Replace" : "Delete"} ${p.title}`}
                className={`${btn} ${confirming === p.id ? "bg-rose-600 text-white" : "border border-rose-500/40 text-rose-600 dark:text-rose-300 hover:bg-rose-500/10"}`}
              >{confirming === p.id ? (context === "save" ? "Yes, replace it" : "Yes, delete it") : context === "save" ? "Replace" : "Delete"}</button>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[11px] text-gray-500 dark:text-gray-400">A deleted project can be undone for an hour.</p>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          {onDownload && <button onClick={onDownload} className={`${btn} bg-gray-900 text-white dark:bg-white dark:text-gray-900`}>⬇ Download my code</button>}
          <button disabled aria-disabled="true" title="Paid plans are coming" className={`${btn} border border-black/10 dark:border-white/15 text-gray-400 cursor-not-allowed`}>Upgrade (coming soon)</button>
          <button onClick={onClose} className={`${btn} ml-auto text-gray-600 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/10`}>{context === "save" ? "Keep working" : "Not now"}</button>
        </div>

        {kind === "local" && (
          <p role="note" className="mt-4 rounded-xl bg-violet-500/10 border border-violet-500/25 px-3 py-2 text-[11px] text-gray-700 dark:text-gray-300">
            {isFull()
              ? "These projects live only in this browser. Sign in and they follow you to every device."
              : "In this demo, projects stay on this device. The full version of VibePath lets you sign in and keep your projects on every device."}
          </p>
        )}
      </div>
    </div>
  );
}
