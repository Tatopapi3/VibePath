"use client";

import { useState } from "react";
import { MAX_PADS, type Pad } from "@/lib/sandbox/pads";
import { LANG_LABEL } from "@/lib/sandbox/types";

/** Save the current code under a name, reopen or delete earlier ones, and copy a share link. Kept in this browser only. */
export default function PadsPanel({ pads, onSave, onLoad, onDelete, onShare, message }: {
  pads: Pad[]; onSave: (name: string) => void; onLoad: (p: Pad) => void; onDelete: (p: Pad) => void; onShare: () => void; message: string | null;
}) {
  const [name, setName] = useState("");
  return (
    <section data-guide="sandbox-pads" aria-label="Saved scratchpads" className="rounded-2xl border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-gray-900">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-black text-gray-900 dark:text-white">💾 My scratchpads <span className="ml-1 text-xs font-medium text-gray-600 dark:text-gray-400">{pads.length} of {MAX_PADS}</span></h2>
        <button type="button" data-testid="sb-share" onClick={onShare} className="rounded-lg border border-black/10 px-3 py-1.5 text-xs font-bold text-gray-700 hover:bg-black/5 dark:border-white/15 dark:text-gray-200 dark:hover:bg-white/10">🔗 Copy share link</button>
      </div>
      <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); onSave(name); setName(""); }}>
        <label className="sr-only" htmlFor="sb-pad-name">Name this scratchpad</label>
        <input id="sb-pad-name" data-testid="sb-pad-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="Name it, then Save" className="min-w-0 flex-1 rounded-lg border border-black/10 bg-transparent px-3 py-1.5 text-sm text-gray-900 placeholder:text-gray-600 dark:placeholder:text-gray-400 focus:border-violet-500 focus:outline-none dark:border-white/15 dark:text-white" />
        <button type="submit" data-testid="sb-save" className="rounded-lg bg-violet-600 px-4 py-1.5 text-xs font-black text-white hover:bg-violet-500">Save</button>
      </form>
      {message && <p role="status" data-testid="sb-message" className="mt-2 text-xs font-bold text-emerald-700 dark:text-emerald-300">{message}</p>}
      {pads.length === 0 ? (
        <p className="mt-3 text-xs text-gray-600 dark:text-gray-400">Nothing saved yet. Your work is also kept automatically as you type.</p>
      ) : (
        <ul className="mt-3 divide-y divide-black/5 dark:divide-white/5" data-testid="sb-pads">
          {pads.map((p) => (
            <li key={p.id} className="flex items-center gap-2 py-2">
              <span className="min-w-0 flex-1 truncate text-sm font-semibold text-gray-800 dark:text-gray-100">{p.name} <span className="ml-1 text-[10px] font-bold uppercase text-gray-600 dark:text-gray-400">{LANG_LABEL[p.lang]}</span></span>
              <button type="button" onClick={() => onLoad(p)} aria-label={`Open ${p.name}`} className="rounded-md px-2 py-1 text-xs font-bold text-violet-700 hover:bg-violet-500/10 dark:text-violet-300">Open</button>
              <button type="button" onClick={() => onDelete(p)} aria-label={`Delete ${p.name}`} className="rounded-md px-2 py-1 text-xs font-bold text-rose-700 hover:bg-rose-500/10 dark:text-rose-300">Delete</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
