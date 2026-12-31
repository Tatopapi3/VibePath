"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import CodeEditor from "@/components/play/CodeEditor";
import LabStage from "./LabStage";
import LabConsole, { type LabLog } from "./LabConsole";
import { breakExperiments, explainError, recommend, type BreakExperiment } from "@/lib/play/labbreak";
import { runPyScript } from "@/lib/play/engine";
import type { LabMsg } from "@/lib/play/labapi";
import type { Lang } from "@/lib/play/quest";
import { useTutorStore } from "@/lib/tutor/store";

const key = (l: Lang, g: string) => `vp-lab-v2:break:${l}:${g}`;
const KIND: Record<string, string> = { try: "🎛️ Try", break: "💥 Break", build: "🧱 Build" };

/**
 * A second sandbox next to the game: a scratch copy of the code to change freely and break on purpose, with the way
 * back always one click away (reset to the original, or the last version that ran), guided "break it" experiments
 * whose errors are explained in plain words, and recommendations for what to try next.
 */
export default function LabBreakIt({ lang, gameId, gameTitle, isText, original, mainCode }: {
  lang: Lang; gameId: string; gameTitle: string; isText: boolean; original: string; mainCode: string;
}) {
  const [code, setCode] = useState(original);
  const [runSignal, setRunSignal] = useState(0);
  const [loadN, setLoadN] = useState(0);
  const [logs, setLogs] = useState<LabLog[]>([]);
  const [error, setError] = useState<{ message: string; line: number | null } | null>(null);
  const [lastWorking, setLastWorking] = useState<string | null>(null);
  const [active, setActive] = useState<BreakExperiment | null>(null);
  const [output, setOutput] = useState("");
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState<"idle" | "ok" | "error" | "freeze">("idle");
  const [copied, setCopied] = useState<string | null>(null);
  const pending = useRef<{ code: string; timer: ReturnType<typeof setTimeout> | null }>({ code: "", timer: null });
  const stuckTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const started = useRef<string | null>(null);
  const askTutor = useTutorStore((s) => s.askTutor);

  // a different game or language: bring that game's scratch copy (or the original) into the sandbox
  useEffect(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem(key(lang, gameId)); } catch { /* ignore */ }
    setCode(saved ?? original);
    setLastWorking(null); setLogs([]); setError(null); setActive(null); setOutput(""); setStatus("idle");
    setLoadN((n) => n + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, gameId]);

  useEffect(() => {
    const t = setTimeout(() => { try { localStorage.setItem(key(lang, gameId), code); } catch { /* private mode */ } }, 400);
    return () => clearTimeout(t);
  }, [code, lang, gameId]);

  const markRun = useCallback((src: string) => {
    if (pending.current.timer) clearTimeout(pending.current.timer);
    pending.current.code = src;
    started.current = null;
    // a run counts as "working" once the game has started and run for a moment without an error
    pending.current.timer = setTimeout(() => {
      if (started.current !== src) return; // never started (a frozen worker, or still loading): not proven to work
      setLastWorking(src); setStatus((s) => (s === "idle" || s === "ok" ? "ok" : s));
    }, 1500);
    if (stuckTimer.current) clearTimeout(stuckTimer.current);
  }, []);

  const run = useCallback(async (src: string = code) => {
    setLogs([]); setError(null); setStatus("idle");
    if (isText) {
      setRunning(true);
      const r = await runPyScript(src);
      setOutput(r.output);
      if (r.error) { setError({ message: r.error, line: Number(r.error.match(/^Line (\d+)/)?.[1]) || null }); setStatus("error"); }
      else { setLastWorking(src); setStatus("ok"); }
      setRunning(false);
    } else {
      markRun(src);
      setRunSignal((n) => n + 1);
    }
  }, [code, isText, markRun]);

  const onMsg = useCallback((m: LabMsg) => {
    if (m.type === "log") setLogs((l) => [...l.slice(-99), { text: m.text, level: m.level }]);
    else if (m.type === "started") {
      started.current = pending.current.code;
      // the timer above only passes if the start arrived before it fires; if the start was slow, give it another moment
      if (pending.current.timer) clearTimeout(pending.current.timer);
      const src = pending.current.code;
      pending.current.timer = setTimeout(() => { setLastWorking(src); setStatus((s) => (s === "idle" || s === "ok" ? "ok" : s)); }, 1500);
    } else if (m.type === "error") {
      if (pending.current.timer) clearTimeout(pending.current.timer);
      setError({ message: m.message, line: m.line });
      setStatus("error");
    }
  }, []);

  const apply = (e: BreakExperiment & { broken: string }) => {
    setActive(e);
    if (!lastWorking && code === original) setLastWorking(code); // the untouched game is the version to come back to
    setCode(e.broken);
    void run(e.broken);
    // the stuck-loop watchdog posts no error: say so after a moment if the game never reports one
    if (e.outcome === "freeze") {
      if (stuckTimer.current) clearTimeout(stuckTimer.current);
      stuckTimer.current = setTimeout(() => setStatus((s) => (s === "idle" || s === "ok" ? "freeze" : s)), 2500);
    }
  };

  const resetToOriginal = () => { setCode(original); setActive(null); setError(null); setLogs([]); void run(original); };
  const restoreLast = () => { if (lastWorking) { setCode(lastWorking); setActive(null); setError(null); void run(lastWorking); } };
  const copyMain = () => { setCode(mainCode); setActive(null); setError(null); void run(mainCode); };

  const experiments = useMemo(() => breakExperiments(original, lang), [original, lang]);
  const recs = useMemo(() => recommend(gameId, lang, code, isText), [gameId, lang, code, isText]);
  const help = explainError(error?.message);
  const changed = code !== original;

  const copy = async (id: string, text: string) => {
    try { await navigator.clipboard.writeText(text); setCopied(id); setTimeout(() => setCopied(null), 1500); } catch { /* clipboard blocked */ }
  };

  return (
    <section data-testid="break-it" data-guide="lab-break" aria-label="Break it sandbox" className="rounded-3xl border border-rose-500/30 bg-gradient-to-br from-rose-500/[0.06] via-transparent to-amber-500/[0.06] p-4 sm:p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-[10px] font-black uppercase tracking-widest text-rose-600 dark:text-rose-300">Extra sandbox</div>
          <h2 className="text-xl font-black text-gray-900 dark:text-white">🔨 Break it</h2>
          <p className="mt-1 max-w-2xl text-sm text-gray-600 dark:text-gray-300">A scratch copy of <b>{gameTitle}</b>. Change anything, break it on purpose, read the error, then fix it. Your real game above is never touched, and you can always go back.</p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <button data-testid="break-run" onClick={() => void run()} disabled={running} className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2 font-black text-white shadow-md shadow-emerald-500/20 disabled:opacity-50">{running ? "Running…" : "▶ Run"}</button>
          <button data-testid="break-reset" onClick={resetToOriginal} disabled={!changed && status !== "error"} className="rounded-xl border border-black/10 dark:border-white/15 px-3 py-2 font-bold text-gray-700 dark:text-gray-200 disabled:opacity-40">↺ Reset to working version</button>
          <button data-testid="break-restore" onClick={restoreLast} disabled={!lastWorking || lastWorking === code} className="rounded-xl border border-black/10 dark:border-white/15 px-3 py-2 font-bold text-gray-700 dark:text-gray-200 disabled:opacity-40">↩ Restore last working</button>
          <button data-testid="break-copy" onClick={copyMain} className="rounded-xl border border-black/10 dark:border-white/15 px-3 py-2 font-bold text-gray-700 dark:text-gray-200">⇦ Copy my game here</button>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 overflow-hidden rounded-2xl border border-black/10 bg-gray-950 dark:border-white/10">
          <div className="flex items-center justify-between bg-white/5 px-3 py-2 font-mono text-[11px] text-gray-400">
            <span>sandbox · {isText || lang === "python" ? "game.py" : "game.js"}</span>
            <span>{changed ? "edited" : "same as the game"}</span>
          </div>
          <CodeEditor onDark value={code} onChange={setCode} onRun={() => void run()} errorLine={error?.line} minHeight={360} label={`${gameTitle} sandbox code`} />
        </div>
        <div className="min-w-0 space-y-3">
          {isText ? (
            <pre aria-label="Sandbox output" className="h-[18rem] overflow-auto whitespace-pre-wrap rounded-2xl border border-white/10 bg-gray-950 p-4 font-mono text-[12.5px] leading-relaxed text-gray-100">{output || (running ? "Loading Python…" : "Press Run to see what it prints.")}</pre>
          ) : (
            <LabStage lang={lang} code={code} runSignal={runSignal} instanceKey={`break:${lang}:${gameId}:${loadN}`} best={0} onMsg={onMsg} />
          )}
          <div data-testid="break-status" className="text-xs font-bold" aria-live="polite">
            {status === "ok" && <span className="text-emerald-600 dark:text-emerald-400">✓ Running. This version is saved as your last working one.</span>}
            {status === "error" && <span className="text-rose-600 dark:text-rose-400">✕ It broke. That&apos;s the point! Read the message below.</span>}
            {status === "freeze" && <span className="text-amber-600 dark:text-amber-400">⏸ The game stopped responding. An endless loop never lets the next frame happen.</span>}
          </div>
          {!isText && <LabConsole logs={logs} error={error} onClear={() => { setLogs([]); setError(null); }} />}
          {isText && error && <div role="alert" className="whitespace-pre-wrap rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">{error.message}</div>}
          {(help || status === "freeze") && (
            <div data-testid="break-explain" className="rounded-2xl border border-violet-500/30 bg-violet-500/10 p-4 text-sm">
              <div className="text-[10px] font-black uppercase tracking-widest text-violet-600 dark:text-violet-300">What that means</div>
              {status === "freeze" && !help ? (
                <>
                  <p className="mt-1 font-black text-gray-900 dark:text-white">A loop that never ends</p>
                  <p className="mt-1 text-gray-700 dark:text-gray-200">The game calls update() 60 times a second, and each call has to finish. A loop with no way out never finishes, so nothing else can happen.</p>
                  <p className="mt-1 text-gray-700 dark:text-gray-200"><b>Fix:</b> make sure every loop has a condition that eventually becomes false, then press Run.</p>
                </>
              ) : help && (
                <>
                  <p className="mt-1 font-black text-gray-900 dark:text-white">{help.name}</p>
                  <p className="mt-1 text-gray-700 dark:text-gray-200">{help.plain}</p>
                  <p className="mt-1 text-gray-700 dark:text-gray-200"><b>Fix:</b> {help.fix}</p>
                </>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                <button data-testid="break-ask" onClick={() => askTutor(`My Game Lab sandbox (${lang}) just broke with this error: "${error?.message ?? "the game froze"}". Explain what it means in plain words, point at the line, and tell me how to fix it without rewriting my whole game.\n\nMy sandbox code:\n${code.slice(0, 3000)}`)} className="rounded-lg bg-gradient-to-r from-violet-600 to-fuchsia-600 px-3 py-1.5 text-xs font-black text-white">🎓 Ask the tutor about this</button>
                <button onClick={restoreLast} disabled={!lastWorking || lastWorking === code} className="rounded-lg border border-black/10 px-3 py-1.5 text-xs font-bold text-gray-700 disabled:opacity-40 dark:border-white/15 dark:text-gray-200">↩ Undo my break</button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <div data-testid="break-experiments">
          <h3 className="text-sm font-black text-gray-900 dark:text-white">💥 Guided break-it experiments</h3>
          <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">Each one changes your sandbox in a different way so you meet the common errors on purpose, where it is safe.</p>
          <ul className="mt-3 space-y-2">
            {experiments.map((e) => (
              <li key={e.id} className={`rounded-xl border p-3 ${active?.id === e.id ? "border-rose-500/50 bg-rose-500/10" : "border-black/10 dark:border-white/10"}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm font-bold text-gray-900 dark:text-white">{e.title}</div>
                  <button data-testid={`break-apply-${e.id}`} onClick={() => apply(e)} className="rounded-lg bg-rose-600 px-3 py-1 text-xs font-black text-white hover:bg-rose-800">Break it</button>
                </div>
                <p className="mt-1 text-xs text-gray-600 dark:text-gray-300">{e.change}</p>
                <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400"><b>You should see:</b> {e.expect}</p>
              </li>
            ))}
          </ul>
        </div>
        <div data-testid="break-recs">
          <h3 className="text-sm font-black text-gray-900 dark:text-white">💡 Recommendations</h3>
          <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">Ideas based on this game and on what your code doesn&apos;t use yet.</p>
          <ul className="mt-3 space-y-2">
            {recs.map((r) => (
              <li key={r.id} className="rounded-xl border border-black/10 p-3 dark:border-white/10">
                <div className="flex items-center gap-2"><span className="rounded-full bg-black/5 px-2 py-0.5 text-[10px] font-black dark:bg-white/10">{KIND[r.kind]}</span><span className="text-sm font-bold text-gray-900 dark:text-white">{r.title}</span></div>
                <p className="mt-1 text-xs text-gray-600 dark:text-gray-300">{r.body}</p>
                {r.snippet && (
                  <div className="mt-2 flex items-center gap-2">
                    <code className="min-w-0 flex-1 truncate rounded-lg bg-gray-950 px-2 py-1 font-mono text-[11px] text-gray-100">{r.snippet}</code>
                    <button onClick={() => void copy(r.id, r.snippet!)} className="shrink-0 rounded-lg border border-black/10 px-2 py-1 text-[11px] font-bold text-gray-600 dark:border-white/15 dark:text-gray-300">{copied === r.id ? "Copied ✓" : "Copy"}</button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
