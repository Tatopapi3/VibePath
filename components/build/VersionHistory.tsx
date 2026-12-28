"use client";

import { useEffect, useRef, useState } from "react";
import type { AppVersion } from "@/lib/builder/versions";

/** A small popover with every version of the app. Restoring one makes a NEW version, so history is never lost. */
export default function VersionHistory({ versions, onRestore, disabled }: { versions: AppVersion[]; onRestore: (label: string) => void; disabled: boolean }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", esc); };
  }, [open]);
  const newest = versions[versions.length - 1];
  return (
    <div ref={box} className="relative shrink-0">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="dialog" className="px-2.5 py-2 rounded-lg text-xs font-bold border border-black/10 dark:border-white/15 text-gray-600 dark:text-gray-300 hover:border-violet-500/50">🕘 History</button>
      {open && (
        <div role="dialog" aria-label="Version history" className="absolute right-0 top-full mt-2 z-30 w-80 max-h-80 overflow-y-auto rounded-2xl border border-black/10 dark:border-white/15 bg-white dark:bg-gray-900 shadow-2xl p-2">
          <p className="px-2 pt-1 pb-2 text-[11px] text-gray-500 dark:text-gray-400">Every change makes a new version. Restoring an old one adds it on top; nothing is deleted.</p>
          <ol className="space-y-1">
            {[...versions].reverse().map((v) => (
              <li key={v.label} className={`rounded-xl px-2.5 py-2 ${v === newest ? "bg-violet-500/10" : "hover:bg-black/5 dark:hover:bg-white/5"}`}>
                <div className="flex items-center gap-2">
                  <span className="px-1.5 py-0.5 rounded-md bg-violet-500/15 text-violet-700 dark:text-violet-200 text-[11px] font-black tabular-nums">{v.label}</span>
                  {v === newest && <span className="text-[10px] font-bold text-emerald-500">current</span>}
                  {v !== newest && <button disabled={disabled} onClick={() => { onRestore(v.label); setOpen(false); }} className="ml-auto text-[11px] font-black text-violet-600 dark:text-violet-300 hover:underline disabled:opacity-40">Restore</button>}
                </div>
                <p className="mt-1 text-xs text-gray-700 dark:text-gray-200 leading-snug line-clamp-2">{v.note}</p>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
