"use client";

import Link from "next/link";
import { cheatSheetHandled, useCheatProgress } from "@/lib/cheatsheets/progress";
import { sheetFor } from "@/lib/cheatsheets/registry";

/**
 * "Unit 0" of every language that has a cheat sheet: the first thing on the path, ahead of unit 1.
 * Read it (the tutor walks you through it), then every lesson after it is already familiar ground.
 */
export default function StartHere({ slug, color = "#8b5cf6", firstUnitHref }: { slug: string; color?: string; firstUnitHref?: string }) {
  const { progress, ready } = useCheatProgress();
  const sheet = sheetFor(slug);
  if (!sheet) return null;
  const done = ready && cheatSheetHandled(progress, slug);
  const seen = ready ? progress.seen[slug]?.length ?? 0 : 0;
  return (
    <section
      data-guide="start-here"
      data-testid="cheat-first"
      aria-label={`${sheet.title} cheat sheet, the first step`}
      className="rounded-2xl border-2 overflow-hidden"
      style={{ borderColor: done ? "#10b98155" : color + "99", background: color + "14" }}
    >
      <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4 min-w-0 flex-1">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center text-sm font-black text-white flex-shrink-0" style={{ background: done ? "#10b981" : color }} aria-hidden>{done ? "✓" : "0"}</div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-bold text-gray-900 dark:text-white">{sheet.emoji} {sheet.title} cheat sheet</h2>
              <span className={`text-[10px] font-black uppercase tracking-widest rounded-full px-2 py-0.5 ${done ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "bg-violet-600 text-white"}`}>{done ? "Read" : "Start here"}</span>
            </div>
            <p className="mt-0.5 text-xs text-gray-600 dark:text-gray-400">
              {done
                ? "Done. It stays one click away inside every lesson, quiz and exercise."
                : seen > 0
                  ? `${seen} sections read. The tutor can walk you through the rest.`
                  : "A 5-minute map of the code you will use in every lesson below. The tutor walks you through it."}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          <Link
            href={`/cheatsheet/${slug}${done ? "" : "?start=1"}`}
            className={`rounded-xl px-4 py-2 text-xs font-black ${done ? "border border-black/10 dark:border-white/15 text-gray-700 dark:text-gray-200 hover:border-violet-500/40" : "text-white bg-gradient-to-r from-violet-600 to-fuchsia-600 shadow-md shadow-violet-500/25 hover:brightness-110"}`}
          >{done ? "Open it again" : "🧭 Walk me through it"}</Link>
          {firstUnitHref && !done && <Link href={firstUnitHref} className="text-[11px] font-bold text-gray-500 dark:text-gray-400 hover:underline">Skip to unit 1</Link>}
        </div>
      </div>
    </section>
  );
}
