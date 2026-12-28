"use client";

import { useState } from "react";
import { TOKEN_CLASS, highlight } from "@/lib/cheatsheets/highlight";

/** Syntax-highlighted code with a copy button. */
export default function CodeCell({ code, slug }: { code: string; slug: string }) {
  const [copied, setCopied] = useState(false);
  const tokens = highlight(code, slug);
  return (
    <div className="group relative rounded-lg bg-gray-950 border border-white/10">
      <pre className="overflow-x-auto px-3 py-2.5 pr-14 text-[12.5px] leading-[1.6] font-mono whitespace-pre"><code>{tokens.map((t, i) => <span key={i} className={TOKEN_CLASS[t.t]}>{t.s}</span>)}</code></pre>
      <button
        onClick={() => { void navigator.clipboard?.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1200); }}
        aria-label="Copy this code"
        className="absolute top-1.5 right-1.5 px-2 py-1 rounded-md text-[10px] font-bold bg-white/10 text-gray-300 hover:bg-white/20 opacity-70 group-hover:opacity-100 focus:opacity-100 transition"
      >{copied ? "Copied ✓" : "Copy"}</button>
    </div>
  );
}
