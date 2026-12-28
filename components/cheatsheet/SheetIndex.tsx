"use client";

import Link from "next/link";
import { cheatSheetHandled, useCheatProgress } from "@/lib/cheatsheets/progress";
import { useGuide } from "@/lib/tutor/useGuide";
import { CHEATSHEET_INDEX_GUIDE } from "@/lib/tutor/pageGuides";

export interface SheetCard { slug: string; title: string; emoji: string; intro: string; sections: number; rows: number; ready: boolean }

export default function SheetIndex({ cards }: { cards: SheetCard[] }) {
  const { progress, ready } = useCheatProgress();
  useGuide(CHEATSHEET_INDEX_GUIDE, { auto: true, maxAuto: 1, delayMs: 1400 });
  return (
    <div data-guide="sheet-cards" className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {cards.map((c) => {
        const seen = ready ? progress.seen[c.slug]?.length ?? 0 : 0;
        const done = ready && cheatSheetHandled(progress, c.slug);
        const body = (
          <>
            <div className="flex items-center justify-between"><span className="text-3xl" aria-hidden>{c.emoji}</span>{c.ready ? (done ? <span className="text-[10px] font-black text-emerald-500">✓ Walked through</span> : <span className="text-[10px] font-black uppercase tracking-widest text-violet-500">Start here</span>) : <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Coming soon</span>}</div>
            <h2 className="mt-3 text-lg font-black text-gray-900 dark:text-white">{c.title}</h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400 leading-relaxed line-clamp-3">{c.intro}</p>
            {c.ready && (
              <>
                <div className="mt-3 flex gap-2 text-[11px] font-bold text-gray-600 dark:text-gray-300"><span className="px-2 py-1 rounded-lg bg-black/5 dark:bg-white/10">{c.sections} sections</span><span className="px-2 py-1 rounded-lg bg-black/5 dark:bg-white/10">{c.rows} examples</span></div>
                <div className="mt-3 h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden"><div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500" style={{ width: `${Math.round((seen / c.sections) * 100)}%` }} /></div>
              </>
            )}
          </>
        );
        return c.ready ? (
          <Link key={c.slug} href={`/cheatsheet/${c.slug}`} className="block rounded-3xl border border-black/10 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] p-5 hover:border-violet-500/40 hover:shadow-xl hover:shadow-violet-500/10 transition">{body}</Link>
        ) : (
          <div key={c.slug} className="rounded-3xl border border-dashed border-black/15 dark:border-white/15 p-5 opacity-70">{body}</div>
        );
      })}
    </div>
  );
}
