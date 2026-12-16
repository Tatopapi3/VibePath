"use client";

import { useEffect, useRef } from "react";

export interface LabLog { text: string; level?: "log" | "error" }

/** print() / console.log output and the friendly error box. */
export default function LabConsole({ logs, error, onClear }: { logs: LabLog[]; error: { message: string; line: number | null } | null; onClear: () => void }) {
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [logs.length]);
  return (
    <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-gray-950 text-gray-100 overflow-hidden">
      <div className="flex items-center justify-between px-3 py-1.5 bg-white/5 text-[11px] font-mono text-gray-400">
        <span>Console {logs.length > 0 && `(${logs.length})`}</span>
        <button onClick={onClear} className="hover:text-white">clear</button>
      </div>
      {error && (
        <div role="alert" className="px-3 py-2 bg-rose-500/15 border-b border-rose-500/30 text-[13px] text-rose-200">
          <b>{error.line ? `Line ${error.line}: ` : ""}</b>{error.message}
        </div>
      )}
      <div className="h-28 overflow-auto px-3 py-2 font-mono text-[12px] leading-relaxed" aria-live="polite">
        {logs.length === 0 && !error && <span className="text-gray-500">Use print(...) or console.log(...) to see your values here.</span>}
        {logs.map((l, i) => <div key={i} className={l.level === "error" ? "text-rose-300" : ""}>{l.text}</div>)}
        <div ref={end} />
      </div>
    </div>
  );
}
