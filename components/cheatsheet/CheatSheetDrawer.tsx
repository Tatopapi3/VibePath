"use client";

import { useEffect, useState } from "react";
import { sheetFor } from "@/lib/cheatsheets/registry";

/** A "📋 Cheat sheet" button that slides the language's sheet in beside the lesson, so nobody has to leave their place. */
export default function CheatSheetDrawer({ slug, section, variant = "floating", label }: { slug: string | undefined | null; section?: string; variant?: "floating" | "inline"; label?: string }) {
  const [open, setOpen] = useState(false);
  const sheet = sheetFor(slug);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  if (!sheet) return null;
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        data-guide="cheat-button"
        data-testid={variant === "inline" ? "cheat-inline" : "cheat-floating"}
        className={variant === "inline"
          ? "inline-flex items-center gap-2 rounded-2xl border border-violet-500/40 bg-violet-500/10 text-violet-700 dark:text-violet-200 px-5 py-3 text-sm font-black hover:bg-violet-500/15"
          : "fixed bottom-5 left-5 z-30 flex items-center gap-2 rounded-full border border-black/10 dark:border-white/15 bg-white/95 dark:bg-gray-900/95 backdrop-blur text-gray-800 dark:text-gray-100 shadow-lg px-4 py-2.5 text-sm font-bold hover:border-violet-500/50"}
      >📋 {label ?? `${sheet.title} cheat sheet`}</button>
      {open && (
        <div className="fixed inset-0 z-[60] flex" role="dialog" aria-modal="true" aria-label={`${sheet.title} cheat sheet`}>
          <button aria-label="Close the cheat sheet" onClick={() => setOpen(false)} className="flex-1 bg-black/40 backdrop-blur-[1px]" />
          <div className="w-full sm:w-[min(640px,90vw)] h-full bg-white dark:bg-gray-950 border-l border-black/10 dark:border-white/10 shadow-2xl flex flex-col">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-black/5 dark:border-white/10">
              <span className="font-black text-sm text-gray-900 dark:text-white">{sheet.emoji} {sheet.title} cheat sheet</span>
              <a href={`/cheatsheet/${sheet.slug}${section ? `#${section}` : ""}`} target="_blank" rel="noopener noreferrer" className="ml-auto text-xs font-bold text-violet-600 dark:text-violet-300 hover:underline">Open in a new tab ↗</a>
              <button onClick={() => setOpen(false)} aria-label="Close" className="w-8 h-8 rounded-lg text-xl leading-none text-gray-500 hover:bg-black/5 dark:hover:bg-white/10">×</button>
            </div>
            <iframe title={`${sheet.title} cheat sheet`} src={`/cheatsheet/${sheet.slug}?embed=1${section ? `#${section}` : ""}`} className="flex-1 w-full border-0 bg-white dark:bg-gray-950" />
          </div>
        </div>
      )}
    </>
  );
}
