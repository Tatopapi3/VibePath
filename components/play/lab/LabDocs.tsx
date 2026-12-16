"use client";

import { useMemo, useState } from "react";
import { LAB_API, LAB_KEYS, LAB_SOUNDS, LAB_SPRITES, type LabGroup } from "@/lib/play/labapi";
import type { Lang } from "@/lib/play/quest";

const GROUPS: LabGroup[] = ["Your game", "Drawing", "Input", "Collisions & math", "Sound", "Game state"];

/** Searchable cheat sheet. Click a signature to copy it. */
export default function LabDocs({ lang }: { lang: Lang }) {
  const [q, setQ] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return LAB_API.filter((e) => !needle || `${e.js} ${e.py} ${e.doc} ${e.group}`.toLowerCase().includes(needle));
  }, [q]);
  const copy = (s: string) => { void navigator.clipboard?.writeText(s); setCopied(s); setTimeout(() => setCopied(null), 1200); };

  return (
    <div>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search: sprite, key, score, collide…" aria-label="Search the docs" className="w-full rounded-xl border border-black/10 dark:border-white/15 bg-transparent px-3 py-2 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:border-violet-500" />
      <p className="mt-2 text-[11px] text-gray-500 dark:text-gray-400">Screen is 480 × 320. <b>x, y</b> is the top-left corner (circles use their centre). 0,0 is the top-left of the screen and y grows downward. Colours are words or hex codes like &quot;#ff8800&quot;.</p>
      {GROUPS.map((g) => {
        const list = rows.filter((e) => e.group === g);
        if (!list.length) return null;
        return (
          <div key={g} className="mt-4">
            <div className="text-[10px] font-bold uppercase tracking-widest text-violet-500">{g}</div>
            <ul className="mt-1.5 space-y-2">
              {list.map((e) => {
                const sig = lang === "python" ? e.pySig : e.jsSig;
                return (
                  <li key={e.js + e.group}>
                    <button onClick={() => copy(sig)} title="Click to copy" className="font-mono text-[12px] font-bold text-gray-900 dark:text-white text-left hover:text-violet-500">{sig}{copied === sig && <span className="ml-2 text-emerald-500 font-sans text-[10px]">copied</span>}</button>
                    <div className="text-[12px] text-gray-600 dark:text-gray-400">{e.doc}</div>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
      {(!q || "sprites sounds keys".includes(q.toLowerCase())) && (
        <div className="mt-5 space-y-2 text-[12px] text-gray-600 dark:text-gray-400">
          <div><b className="text-gray-900 dark:text-white">Sprites:</b> {LAB_SPRITES.join(", ")}</div>
          <div><b className="text-gray-900 dark:text-white">Sounds:</b> {LAB_SOUNDS.join(", ")}</div>
          <div><b className="text-gray-900 dark:text-white">Keys:</b> {LAB_KEYS.join(", ")}</div>
        </div>
      )}
      {rows.length === 0 && <p className="mt-4 text-sm text-gray-500">Nothing matches &quot;{q}&quot;.</p>}
    </div>
  );
}
