"use client";

import { useEffect, useState } from "react";
import { run, type PracticeLang } from "@/lib/practice/grade";
import { pythonRuntimeReady, type RunResult } from "@/lib/practice/runners";

/**
 * "Prove it in code": a scratch editor under a quiz question so learners can test
 * an answer by running it. Pre-filled with a starter snippet; they can edit freely.
 */
export default function QuizWorkspace({ lang, starter: given }: { lang: PracticeLang; starter: string }) {
  const starter = given || (lang === "python" ? "# Write code here to test the idea\n" : "// Write code here to test the idea\n");
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState(starter);
  const [result, setResult] = useState<RunResult | null>(null);
  const [running, setRunning] = useState(false);
  const [pyLoading, setPyLoading] = useState(false);

  // a new question brings a new starter
  useEffect(() => {
    setCode(starter);
    setResult(null);
  }, [starter]);

  async function handleRun() {
    if (running) return;
    setRunning(true);
    if (lang === "python" && !pythonRuntimeReady()) {
      setPyLoading(true);
      await new Promise((r) => setTimeout(r, 50));
    }
    const r = await run(lang, code);
    setPyLoading(false);
    setResult(r);
    setRunning(false);
  }

  return (
    <div className="mb-5 rounded-2xl border border-emerald-500/25 bg-emerald-500/5 overflow-hidden" data-testid="quiz-workspace">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full flex items-center justify-between px-4 py-2.5 text-left text-xs font-bold text-emerald-700 dark:text-emerald-300"
      >
        <span>🧪 Prove it in code: run it and see for yourself</span>
        <span aria-hidden>{open ? "−" : "+"}</span>
      </button>
      {open && (
        <div className="px-4 pb-4 space-y-2.5">
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === "Enter") { e.preventDefault(); void handleRun(); }
              if (e.key === "Tab") {
                e.preventDefault();
                const ta = e.currentTarget, s = ta.selectionStart, en = ta.selectionEnd;
                const ind = lang === "python" ? "    " : "  ";
                setCode(code.slice(0, s) + ind + code.slice(en));
                requestAnimationFrame(() => { ta.selectionStart = ta.selectionEnd = s + ind.length; });
              }
            }}
            spellCheck={false}
            aria-label="Quiz code workspace"
            rows={Math.min(12, Math.max(5, code.split("\n").length + 1))}
            className="w-full bg-gray-950 text-emerald-100 border border-white/10 rounded-xl p-3 font-mono text-[12px] leading-relaxed resize-y focus:outline-none focus:border-emerald-500/50"
          />
          <div className="flex items-center gap-2">
            <button onClick={() => void handleRun()} disabled={running} className="text-xs font-bold bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-4 py-2 rounded-lg disabled:opacity-50">
              {pyLoading ? "Loading Python…" : running ? "Running…" : "▶ Run"}
            </button>
            <button onClick={() => { setCode(starter); setResult(null); }} className="text-xs font-medium text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white px-3 py-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5">Reset</button>
            <span className="ml-auto text-[10px] text-gray-400 hidden sm:block">Edit it and re-run to test your own idea</span>
          </div>
          {pyLoading && <p className="text-[11px] text-emerald-700 dark:text-emerald-300">Downloading the Python runtime (first run only)…</p>}
          {result && (
            <div className="rounded-xl bg-gray-950 border border-white/10 p-3 font-mono text-[11px] leading-relaxed max-h-40 overflow-auto" aria-label="Workspace output">
              {result.error ? (
                <pre className="text-red-400 whitespace-pre-wrap">{result.error}</pre>
              ) : result.stdout.length ? (
                <pre className="text-gray-200 whitespace-pre-wrap">{result.stdout.join("\n")}</pre>
              ) : (
                <span className="text-gray-500">No output.</span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
