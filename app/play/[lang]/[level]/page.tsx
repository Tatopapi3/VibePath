"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import ThemeToggle from "@/components/ui/ThemeToggle";
import PixelBoard from "@/components/play/PixelBoard";
import RichText from "@/components/play/RichText";
import { LEVELS, TOOL_DOCS, biomeOf, levelById, type Lang } from "@/lib/play/levels";
import { countCodeLines, runLevelCode, type PlayOutcome, type TraceEvent } from "@/lib/play/engine";
import { isUnlocked, usePlayProgress } from "@/lib/play/progress";
import { useTutorContext } from "@/lib/tutor/useTutorContext";

const codeKey = (lang: Lang, id: number) => `vp-play-code:${lang}:${id}`;

export default function LevelPage() {
  const params = useParams<{ lang: string; level: string }>();
  const lang = params.lang === "python" || params.lang === "javascript" ? (params.lang as Lang) : null;
  const level = levelById(Number(params.level));
  const { progress, ready, complete } = usePlayProgress();

  const [code, setCode] = useState("");
  const [trace, setTrace] = useState<TraceEvent[] | null>(null);
  const [runId, setRunId] = useState(0);
  const [running, setRunning] = useState(false);
  const [outcome, setOutcome] = useState<PlayOutcome | null>(null);
  const [verdict, setVerdict] = useState<{ stars: number; xp: number; lines: number } | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [fails, setFails] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [loadingPy, setLoadingPy] = useState(false);
  const pending = useRef<PlayOutcome | null>(null);
  const editorRef = useRef<HTMLTextAreaElement>(null);

  useTutorContext("play", level ? `Code Quest ${level.id}: ${level.title}` : undefined, level && lang ? `${lang} level about ${level.concept}. Goal: ${level.goal}\n\nStudent code:\n${code}` : undefined);

  // load saved code (or the starter) when the level changes
  useEffect(() => {
    if (!level || !lang) return;
    let saved: string | null = null;
    try { saved = localStorage.getItem(codeKey(lang, level.id)); } catch { /* ignore */ }
    setCode(saved ?? level.starter[lang]);
    setTrace(null); setOutcome(null); setVerdict(null); setMessage(null); setFails(0); setShowHint(false); setRunId(0);
  }, [level, lang]);

  useEffect(() => {
    if (!level || !lang || !code) return;
    try { localStorage.setItem(codeKey(lang, level.id), code); } catch { /* ignore */ }
  }, [code, level, lang]);

  const lines = useMemo(() => (lang ? countCodeLines(code, lang) : 0), [code, lang]);

  const run = useCallback(async () => {
    if (!level || !lang || running) return;
    setRunning(true); setVerdict(null); setMessage(null);
    if (lang === "python") setLoadingPy(true);
    const out = await runLevelCode(lang, level.map, code);
    setLoadingPy(false);
    pending.current = out;
    setOutcome(out);
    setTrace(out.result.trace);
    setRunId((n) => n + 1);
  }, [level, lang, running, code]);

  // called by the board when the replay is over
  const onFinished = useCallback(() => {
    const out = pending.current;
    if (!out || !level || !lang) return;
    pending.current = null;
    setRunning(false);
    const r = out.result;
    if (out.error) { setMessage(out.error); setFails((n) => n + 1); return; }
    if (r.dead) { setMessage(r.dead + " Look before you leap!"); setFails((n) => n + 1); return; }
    if (!r.atGoal) {
      setMessage(r.trace.length ? "Kai stopped before reaching the flag. Add more commands and try again." : "Nothing happened yet. Write some commands and press Run.");
      setFails((n) => n + 1);
      return;
    }
    const l = countCodeLines(code, lang);
    const stars = 1 + (r.gemsLeft === 0 ? 1 : 0) + (l <= level.par[lang] ? 1 : 0);
    const xp = complete(lang, level.id, stars);
    setVerdict({ stars, xp, lines: l });
  }, [level, lang, code, complete]);

  if (!lang || !level) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-white dark:bg-gray-950 text-gray-600 dark:text-gray-300">
        <p>That level doesn&apos;t exist.</p>
        <Link href="/play" className="text-violet-500 font-semibold">← Back to the map</Link>
      </div>
    );
  }

  const locked = ready && !isUnlocked(progress, lang, level.id);
  const next = LEVELS.find((l) => l.id === level.id + 1);
  const tools = level.tools.map((t) => ({ key: t, ...TOOL_DOCS[t] }));

  const insert = (snippet: string) => {
    const ta = editorRef.current;
    if (!ta) return;
    const s = ta.selectionStart, e = ta.selectionEnd;
    const needsNl = s > 0 && code[s - 1] !== "\n";
    const text = (needsNl ? "\n" : "") + snippet + "\n";
    setCode(code.slice(0, s) + text + code.slice(e));
    requestAnimationFrame(() => { ta.focus(); ta.selectionStart = ta.selectionEnd = s + text.length; });
  };

  const onKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") { e.preventDefault(); void run(); return; }
    if (e.key === "Tab") {
      e.preventDefault();
      const ta = e.currentTarget;
      const s = ta.selectionStart, en = ta.selectionEnd;
      const ind = lang === "python" ? "    " : "  ";
      setCode(code.slice(0, s) + ind + code.slice(en));
      requestAnimationFrame(() => { ta.selectionStart = ta.selectionEnd = s + ind.length; });
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 flex flex-col">
      <nav className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-black/5 dark:border-white/5">
        <Link href="/play" className="flex items-center gap-2 text-sm font-semibold text-gray-600 dark:text-gray-300 hover:text-violet-500">
          <span aria-hidden>←</span> Adventure map
        </Link>
        <div className="flex items-center gap-3 text-xs font-bold">
          <span className="rounded-full px-3 py-1 bg-violet-500/10 text-violet-600 dark:text-violet-300">{lang === "python" ? "🐍 Python" : "🟨 JavaScript"}</span>
          <span className="text-amber-500">⚡ {progress.xp} XP</span>
          <ThemeToggle />
        </div>
      </nav>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-5 grid lg:grid-cols-2 gap-6">
        {/* left: board + lesson */}
        <section className="space-y-4">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-violet-500">Level {level.id} · {level.concept}</div>
            <h1 className="text-2xl font-black text-gray-900 dark:text-white">{level.title}</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{level.story}</p>
          </div>

          <div className="relative">
            <PixelBoard map={level.map} biome={biomeOf(level)} trace={trace} runId={runId} onFinished={onFinished} />
            {verdict && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/55 rounded-xl backdrop-blur-[2px]">
                <div className="text-center bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-2xl border border-black/10 dark:border-white/10 mx-4">
                  <div className="text-4xl tracking-widest" aria-label={`${verdict.stars} of 3 stars`}>
                    {[1, 2, 3].map((n) => <span key={n} className={n <= verdict.stars ? "text-amber-400" : "text-gray-300 dark:text-gray-700"}>★</span>)}
                  </div>
                  <div className="font-black text-lg text-gray-900 dark:text-white mt-1">Level complete!</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {verdict.xp > 0 ? `+${verdict.xp} XP · ` : ""}{verdict.lines} lines (3★ ≤ {level.par[lang]})
                  </div>
                  <ul className="text-xs text-left mt-3 space-y-0.5 text-gray-600 dark:text-gray-300">
                    <li>★ Reached the flag</li>
                    <li className={verdict.stars >= 2 ? "" : "opacity-50"}>{verdict.stars >= 2 || (outcome && outcome.result.gemsLeft === 0) ? "★" : "☆"} Collected every gem</li>
                    <li className={verdict.lines <= level.par[lang] ? "" : "opacity-50"}>{verdict.lines <= level.par[lang] ? "★" : "☆"} Short and sweet ({level.par[lang]} lines or fewer)</li>
                  </ul>
                  <div className="flex gap-2 mt-4 justify-center">
                    <button onClick={() => setVerdict(null)} className="px-3 py-2 rounded-lg text-xs font-bold border border-black/10 dark:border-white/15 text-gray-700 dark:text-gray-200">Try again</button>
                    {next ? (
                      <Link href={`/play/${lang}/${next.id}`} className="px-4 py-2 rounded-lg text-xs font-bold bg-gradient-to-r from-violet-500 to-fuchsia-600 text-white">Next level →</Link>
                    ) : (
                      <Link href="/play" className="px-4 py-2 rounded-lg text-xs font-bold bg-gradient-to-r from-violet-500 to-fuchsia-600 text-white">🏆 Back to the map</Link>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 px-4 py-3 text-sm text-gray-700 dark:text-gray-200">
            <span className="font-bold text-violet-600 dark:text-violet-300">Goal: </span>{level.goal}
          </div>

          <div className="rounded-2xl border border-black/10 dark:border-white/10 p-4 bg-gray-50 dark:bg-white/[0.03]">
            <div className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Mini lesson</div>
            <RichText text={level.lesson[lang]} />
          </div>
        </section>

        {/* right: editor */}
        <section className="space-y-3">
          {locked && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs text-amber-700 dark:text-amber-300">
              This level is normally unlocked by finishing the previous one. You can still try it!
            </div>
          )}
          <div className="rounded-2xl overflow-hidden border border-black/10 dark:border-white/10 bg-gray-950">
            <div className="flex items-center justify-between px-3 py-2 bg-white/5 text-[11px] font-mono text-gray-400">
              <span>{lang === "python" ? "main.py" : "main.js"}</span>
              <span>{lines} line{lines === 1 ? "" : "s"} · 3★ at {level.par[lang]}</span>
            </div>
            <textarea
              ref={editorRef}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={onKey}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              aria-label="Code editor"
              className="w-full h-72 resize-y bg-transparent text-emerald-100 font-mono text-[13px] leading-relaxed p-4 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => void run()}
              disabled={running}
              className="px-5 py-2.5 rounded-xl text-sm font-black bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/20 disabled:opacity-50 hover:brightness-110 transition"
            >
              {running ? (loadingPy ? "Loading Python…" : "Running…") : "▶ Run"}
            </button>
            <button onClick={() => { setCode(level.starter[lang]); setMessage(null); }} className="px-3 py-2 rounded-xl text-xs font-bold border border-black/10 dark:border-white/15 text-gray-600 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/5">Reset</button>
            <button onClick={() => setShowHint((v) => !v)} className="px-3 py-2 rounded-xl text-xs font-bold border border-black/10 dark:border-white/15 text-gray-600 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/5">💡 Hint</button>
            {fails >= 3 && (
              <button onClick={() => setCode(level.solution[lang])} className="px-3 py-2 rounded-xl text-xs font-bold border border-amber-500/40 text-amber-600 dark:text-amber-400 hover:bg-amber-500/10">Show solution</button>
            )}
            <span className="text-[10px] text-gray-400 ml-auto hidden sm:block">⌘/Ctrl + Enter to run</span>
          </div>

          {showHint && <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 px-4 py-3 text-sm text-amber-800 dark:text-amber-200">💡 {level.hint[lang]}</div>}
          {message && <div role="status" className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-sm text-rose-700 dark:text-rose-300 whitespace-pre-wrap">{message}</div>}

          <div className="rounded-2xl border border-black/10 dark:border-white/10 p-4">
            <div className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Toolbox: click to insert</div>
            <div className="grid sm:grid-cols-2 gap-2">
              {tools.map((t) => (
                <button key={t.key} onClick={() => insert(lang === "python" ? t.py : t.js + ";")} className="text-left rounded-lg border border-black/10 dark:border-white/10 px-3 py-2 hover:border-violet-500/50 hover:bg-violet-500/5 transition">
                  <code className="text-[12px] font-mono font-bold text-violet-600 dark:text-violet-300">{lang === "python" ? t.py : t.js}</code>
                  <div className="text-[11px] text-gray-500 dark:text-gray-400 leading-snug mt-0.5">{t.desc}</div>
                </button>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
