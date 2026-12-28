"use client";

import { useState } from "react";
import { run } from "@/lib/practice/grade";
import CodeCell from "./CodeCell";

/** A small editor for the "try it" exercise in a section. Runs live for Python and JavaScript. */
export default function TryIt({ code, task, slug, runner }: { code: string; task: string; slug: string; runner: "python" | "javascript" | "sql" | "none" }) {
  const [text, setText] = useState(code);
  const [out, setOut] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const live = runner === "python" || runner === "javascript";

  async function go() {
    setBusy(true); setErr(null); setOut(null);
    try {
      const r = await run(runner as "python" | "javascript", text);
      setOut(r.stdout.join("\n"));
      setErr(r.error);
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally { setBusy(false); }
  }

  return (
    <div className="mt-5 rounded-2xl border border-amber-500/30 bg-amber-500/[0.07] p-4">
      <div className="text-[10px] font-black uppercase tracking-widest text-amber-700 dark:text-amber-300">🎯 Try it</div>
      <p className="mt-1 text-sm text-gray-800 dark:text-gray-100">{task}</p>
      {live ? (
        <>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            spellCheck={false}
            aria-label="Edit the example and run it"
            rows={Math.min(12, Math.max(3, text.split("\n").length + 1))}
            onKeyDown={(e) => { if ((e.metaKey || e.ctrlKey) && e.key === "Enter") { e.preventDefault(); void go(); } }}
            className="mt-3 w-full rounded-lg bg-gray-950 text-emerald-100 border border-white/10 px-3 py-2.5 font-mono text-[12.5px] leading-[1.6] focus:outline-none focus:border-violet-400"
          />
          <div className="mt-2 flex items-center gap-2">
            <button onClick={() => void go()} disabled={busy} className="px-4 py-2 rounded-xl text-xs font-black text-white bg-gradient-to-r from-emerald-500 to-teal-500 disabled:opacity-50">{busy ? "Running…" : "▶ Run"}</button>
            <button onClick={() => { setText(code); setOut(null); setErr(null); }} className="px-3 py-2 rounded-xl text-xs font-bold border border-black/10 dark:border-white/15 text-gray-600 dark:text-gray-300">Reset</button>
            <span className="text-[10px] text-gray-400 ml-auto">⌘/Ctrl + Enter</span>
          </div>
          {(out !== null || err) && (
            <pre aria-live="polite" className={`mt-2 rounded-lg px-3 py-2 text-[12.5px] font-mono whitespace-pre-wrap ${err ? "bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300" : "bg-gray-950 border border-white/10 text-gray-100"}`}>{err ?? (out || "(nothing was printed)")}</pre>
          )}
        </>
      ) : (
        <div className="mt-3"><CodeCell code={code} slug={slug} /></div>
      )}
    </div>
  );
}
