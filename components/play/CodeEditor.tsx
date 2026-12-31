"use client";

import { useRef } from "react";

/** A plain textarea with a line-number gutter, Tab-to-indent and an optional highlighted error line. */
export default function CodeEditor({
  value,
  onChange,
  onRun,
  errorLine,
  minHeight = 320,
  label = "Your code",
  onDark = false,
}: {
  value: string;
  onChange: (v: string) => void;
  onRun?: () => void;
  errorLine?: number | null;
  minHeight?: number;
  label?: string;
  /** The editor always sits on a dark panel (Game Lab): keep the line numbers readable in both themes. */
  onDark?: boolean;
}) {
  const gutter = useRef<HTMLDivElement>(null);
  const lines = value.split("\n").length;

  const onKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") { e.preventDefault(); onRun?.(); return; }
    const ta = e.currentTarget;
    const { selectionStart: s, selectionEnd: end } = ta;
    if (e.key === "Tab") {
      e.preventDefault();
      onChange(value.slice(0, s) + "  " + value.slice(end));
      requestAnimationFrame(() => { ta.selectionStart = ta.selectionEnd = s + 2; });
    } else if (e.key === "Enter") {
      // keep the indentation of the current line, and indent after an opening { or :
      e.preventDefault();
      const lineStart = value.lastIndexOf("\n", s - 1) + 1;
      const current = value.slice(lineStart, s);
      const indent = /^[ \t]*/.exec(current)?.[0] ?? "";
      const extra = /[{:(\[]\s*$/.test(current) ? "  " : "";
      const insert = "\n" + indent + extra;
      onChange(value.slice(0, s) + insert + value.slice(end));
      requestAnimationFrame(() => { ta.selectionStart = ta.selectionEnd = s + insert.length; });
    }
  };

  return (
    <div className="flex rounded-b-2xl overflow-hidden bg-transparent" style={{ minHeight }}>
      <div ref={gutter} aria-hidden className={`select-none overflow-hidden py-4 pl-3 pr-2 text-right font-mono text-[13px] leading-[1.625] ${onDark ? "text-gray-400" : "text-gray-500 dark:text-gray-400"} border-r border-black/5 dark:border-white/5 bg-black/[0.02] dark:bg-white/[0.02]`}>
        {Array.from({ length: lines }, (_, i) => (
          <div key={i} className={errorLine === i + 1 ? "text-red-500 font-bold" : ""}>{i + 1}</div>
        ))}
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKey}
        onScroll={(e) => { if (gutter.current) gutter.current.scrollTop = e.currentTarget.scrollTop; }}
        spellCheck={false}
        wrap="off"
        aria-label={label}
        className="flex-1 min-w-0 bg-transparent p-4 font-mono text-[13px] leading-[1.625] text-gray-800 dark:text-gray-200 resize-none focus:outline-none whitespace-pre overflow-auto"
        style={{ minHeight }}
      />
    </div>
  );
}
