"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import DuelBoard from "./DuelBoard";
import { duelStars, runDuel, type DuelResult } from "@/lib/play/duel";
import type { DuelLevel as DuelLevelData, Lang } from "@/lib/play/quest";

const codeKey = (lang: Lang, id: string) => `vp-quest-code:${lang}:${id}`;

export interface LevelOutcome { stars: number; xp: number }

export default function DuelLevel({
  level,
  lang,
  onComplete,
  onCode,
}: {
  level: DuelLevelData;
  lang: Lang;
  onComplete: (stars: number) => number;
  onCode?: (code: string) => void;
}) {
  const [code, setCode] = useState("");
  const [result, setResult] = useState<DuelResult | null>(null);
  const [runId, setRunId] = useState(0);
  const [running, setRunning] = useState(false);
  const [loadingPy, setLoadingPy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [verdict, setVerdict] = useState<LevelOutcome | null>(null);
  const [fails, setFails] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const pending = useRef<DuelResult | null>(null);
  const cb = useRef({ onComplete, onCode });
  useEffect(() => { cb.current = { onComplete, onCode }; });

  useEffect(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem(codeKey(lang, level.id)); } catch { /* ignore */ }
    setCode(saved ?? level.starter[lang]);
    setResult(null); setRunId(0); setRunning(false); setMessage(null); setVerdict(null); setFails(0); setShowHint(false); setShowSolution(false);
  }, [level, lang]);

  useEffect(() => {
    if (!code) return;
    try { localStorage.setItem(codeKey(lang, level.id), code); } catch { /* ignore */ }
    cb.current.onCode?.(code);
  }, [code, level.id, lang]);

  const stars = useCallback((r: DuelResult) => duelStars(r, level.par, level.hpStar), [level]);

  const run = useCallback(async () => {
    if (running) return;
    setRunning(true); setVerdict(null); setMessage(null);
    if (lang === "python") setLoadingPy(true);
    const r = await runDuel(lang, level.cfg, code, level.entry[lang]);
    setLoadingPy(false);
    if (r.outcome === "error" && r.steps.length === 0) {
      setRunning(false); setResult(null); setMessage(r.error); setFails((n) => n + 1);
      return;
    }
    pending.current = r;
    setResult(r);
    setRunId((n) => n + 1);
  }, [running, lang, level, code]);

  const finished = useCallback(() => {
    const r = pending.current;
    if (!r) return;
    pending.current = null;
    setRunning(false);
    if (r.outcome === "error") { setMessage(r.error ?? "Your code hit an error."); setFails((n) => n + 1); return; }
    if (r.outcome === "win") {
      const s = stars(r);
      setVerdict({ stars: s, xp: cb.current.onComplete(s) });
      return;
    }
    setFails((n) => n + 1);
    setMessage(r.outcome === "timeout"
      ? "The fight took too long. Find a way to deal damage faster."
      : "Kai was defeated. Read the battle log, find the turn where things went wrong, and change a rule.");
  }, [stars]);

  const onKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") { e.preventDefault(); void run(); return; }
    if (e.key === "Tab") {
      e.preventDefault();
      const ta = e.currentTarget;
      const { selectionStart: s, selectionEnd: end } = ta;
      const next = code.slice(0, s) + "  " + code.slice(end);
      setCode(next);
      requestAnimationFrame(() => { ta.selectionStart = ta.selectionEnd = s + 2; });
    }
  };

  const fileName = lang === "python" ? "brain.py" : "brain.js";
  const info = useMemo(() => level.cfg, [level]);

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <DuelBoard cfg={info} result={result} runId={runId} onFinished={finished} />
        {verdict && (
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 vp-pop">
            <div className="font-black text-emerald-700 dark:text-emerald-300">Victory! {"★".repeat(verdict.stars)}{"☆".repeat(3 - verdict.stars)}{verdict.xp > 0 ? ` +${verdict.xp} XP` : ""}</div>
            <p className="text-xs text-emerald-800/80 dark:text-emerald-200/80 mt-1">
              {verdict.stars < 3 ? `For 3 stars: win with at least ${Math.round((level.hpStar ?? 0.5) * 100)}% HP in ${level.par} turns or fewer.` : "Flawless. Kai is unstoppable."}
            </p>
          </div>
        )}
        {message && <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-800 dark:text-amber-200 whitespace-pre-wrap">{message}</div>}
      </div>

      <div className="space-y-3">
        <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-gray-50 dark:bg-gray-950 overflow-hidden">
          <div className="flex items-center justify-between px-3 py-2 text-[11px] font-mono text-gray-500 border-b border-black/5 dark:border-white/5">
            <span>{fileName}</span>
            <span>Kai&apos;s brain · {level.entry[lang]}()</span>
          </div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={onKey}
            spellCheck={false}
            aria-label="Your code"
            className="w-full min-h-[260px] bg-transparent p-4 font-mono text-[13px] leading-relaxed text-gray-800 dark:text-gray-200 resize-y focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={run} disabled={running} className="px-5 py-2.5 rounded-xl font-black text-sm text-white bg-gradient-to-r from-rose-500 to-orange-500 shadow-lg shadow-rose-500/20 hover:brightness-110 disabled:opacity-60">
            {loadingPy ? "Loading Python…" : running ? "Fighting…" : "⚔️ Fight!"}
          </button>
          <button onClick={() => { setCode(level.starter[lang]); setMessage(null); }} disabled={running} className="px-3 py-2.5 rounded-xl text-sm font-bold border border-black/10 dark:border-white/15 text-gray-600 dark:text-gray-300">Reset</button>
          <button onClick={() => setShowHint((v) => !v)} className="px-3 py-2.5 rounded-xl text-sm font-bold border border-black/10 dark:border-white/15 text-gray-600 dark:text-gray-300">💡 Hint</button>
          <span className="ml-auto text-[11px] text-gray-400">⌘/Ctrl + Enter</span>
        </div>
        {showHint && <div className="rounded-xl bg-violet-500/10 border border-violet-500/20 p-3 text-xs text-violet-700 dark:text-violet-300">💡 {level.hint[lang]}</div>}
        {fails >= 3 && !showSolution && <button onClick={() => setShowSolution(true)} className="text-xs font-bold text-gray-500 hover:text-gray-900 dark:hover:text-white">Stuck? Show a solution</button>}
        {showSolution && <pre className="rounded-xl bg-gray-900 text-gray-100 text-[12px] leading-relaxed p-3 overflow-x-auto font-mono border border-white/10">{level.solution[lang]}</pre>}
      </div>
    </div>
  );
}
