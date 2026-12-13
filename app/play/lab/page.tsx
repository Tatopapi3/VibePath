"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { LAB_GAMES } from "@/lib/play/lab";
import { runPyScript } from "@/lib/play/engine";
import { usePlayProgress } from "@/lib/play/progress";
import { useTutorContext } from "@/lib/tutor/useTutorContext";
import type { Lang } from "@/lib/play/levels";

function iframeDoc(code: string): string {
  // Escape a stray closing script tag so learners can't break out of the srcdoc by accident.
  const safe = code.replace(/<\/script/gi, "<\\/script");
  return `<!doctype html><html><body style="margin:0;background:#0b1020;display:flex;justify-content:center">
<canvas id="c" width="480" height="320" style="max-width:100%;image-rendering:pixelated"></canvas>
<script>
window.onerror = function (m, s, l) { parent.postMessage({ labError: m + " (line " + (l - 3) + ")" }, "*"); };
</script>
<script>${safe}</script></body></html>`;
}

export default function GameLab() {
  const { progress, markLab } = usePlayProgress();
  const [lang, setLang] = useState<Lang>("javascript");
  const games = useMemo(() => LAB_GAMES.filter((g) => g.lang === lang), [lang]);
  const [gameId, setGameId] = useState(games[0].id);
  const game = LAB_GAMES.find((g) => g.id === gameId) ?? games[0];
  const [code, setCode] = useState(game.code);
  const [runKey, setRunKey] = useState(0);
  const [srcDoc, setSrcDoc] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const frameRef = useRef<HTMLIFrameElement>(null);

  useTutorContext("play", `Game Lab: ${game.title}`, `${game.lang} game being edited:\n${code}`);

  useEffect(() => {
    const onMsg = (e: MessageEvent) => { if (e.data && typeof e.data.labError === "string") setError(e.data.labError); };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, []);

  const choose = (g: (typeof LAB_GAMES)[number]) => {
    setGameId(g.id); setCode(g.code); setError(null); setOutput(""); setSrcDoc(""); setRunKey(0);
  };
  const switchLang = (l: Lang) => {
    setLang(l);
    choose(LAB_GAMES.find((g) => g.lang === l)!);
  };

  const run = async () => {
    setError(null);
    if (game.lang === "javascript") {
      setSrcDoc(iframeDoc(code));
      setRunKey((k) => k + 1);
      setTimeout(() => frameRef.current?.focus(), 100);
    } else {
      setRunning(true);
      const r = await runPyScript(code);
      setOutput(r.output);
      setError(r.error);
      setRunning(false);
    }
  };

  // run once on first load of each game so there is always something to look at
  useEffect(() => { void run(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [gameId]);

  const done = (m: string) => progress.labDone.includes(`${game.id}:${m}`);

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <nav className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-black/5 dark:border-white/5">
        <Link href="/play" className="flex items-center gap-2 text-sm font-semibold text-gray-600 dark:text-gray-300 hover:text-violet-500">← Adventure map</Link>
        <div className="flex items-center gap-3 text-xs font-bold">
          <span className="text-violet-500">⚡ {progress.xp} XP</span>
          <ThemeToggle />
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
        <h1 className="text-3xl font-black text-gray-900 dark:text-white">🎮 Game Lab</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-2xl">
          These are real, running games. Change a number, press Run, and see what happens. That is how every programmer learns a codebase.
        </p>

        <div className="mt-5 inline-flex rounded-full bg-black/5 dark:bg-white/10 p-1 text-xs" role="tablist">
          {(["javascript", "python"] as Lang[]).map((l) => (
            <button key={l} role="tab" aria-selected={lang === l} onClick={() => switchLang(l)} className={`px-3 py-1.5 rounded-full font-bold ${lang === l ? "bg-gradient-to-r from-violet-500 to-fuchsia-600 text-white" : "text-gray-500 dark:text-gray-400"}`}>
              {l === "python" ? "🐍 Python" : "🟨 JavaScript"}
            </button>
          ))}
        </div>

        <div className="mt-4 grid sm:grid-cols-3 gap-3">
          {games.map((g) => (
            <button key={g.id} onClick={() => choose(g)} className={`text-left rounded-2xl border p-4 transition ${g.id === game.id ? "border-violet-500/60 bg-violet-500/10" : "border-black/10 dark:border-white/10 hover:border-violet-500/30"}`}>
              <div className="text-2xl">{g.emoji}</div>
              <div className="font-black text-sm text-gray-900 dark:text-white mt-1">{g.title}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{g.blurb}</div>
            </button>
          ))}
        </div>

        <div className="mt-6 grid lg:grid-cols-2 gap-5">
          <div className="space-y-3">
            <div className="rounded-2xl overflow-hidden border border-black/10 dark:border-white/10 bg-gray-950">
              <div className="flex items-center justify-between px-3 py-2 bg-white/5 text-[11px] font-mono text-gray-400">
                <span>{game.lang === "python" ? "game.py" : "game.js"}</span>
                <span>edit me ✏️</span>
              </div>
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                spellCheck={false}
                aria-label="Game code"
                onKeyDown={(e) => {
                  if (e.key === "Tab") {
                    e.preventDefault();
                    const ta = e.currentTarget, s = ta.selectionStart, en = ta.selectionEnd;
                    const ind = game.lang === "python" ? "    " : "  ";
                    setCode(code.slice(0, s) + ind + code.slice(en));
                    requestAnimationFrame(() => { ta.selectionStart = ta.selectionEnd = s + ind.length; });
                  }
                  if ((e.metaKey || e.ctrlKey) && e.key === "Enter") { e.preventDefault(); void run(); }
                }}
                className="w-full h-[26rem] resize-y bg-transparent text-emerald-100 font-mono text-[12.5px] leading-relaxed p-4 focus:outline-none"
              />
            </div>
            <div className="flex gap-2">
              <button onClick={() => void run()} disabled={running} className="px-5 py-2.5 rounded-xl text-sm font-black bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/20 disabled:opacity-50">
                {running ? "Running…" : game.lang === "python" ? "▶ Run" : "▶ Run / restart"}
              </button>
              <button onClick={() => setCode(game.code)} className="px-3 py-2 rounded-xl text-xs font-bold border border-black/10 dark:border-white/15 text-gray-600 dark:text-gray-300">Reset code</button>
            </div>
          </div>

          <div className="space-y-4">
            {game.lang === "javascript" ? (
              <iframe
                key={runKey}
                ref={frameRef}
                title="Game preview"
                sandbox="allow-scripts"
                srcDoc={srcDoc}
                tabIndex={0}
                className="w-full aspect-[3/2] rounded-2xl border-4 border-black/20 bg-[#0b1020]"
              />
            ) : (
              <pre aria-label="Program output" className="rounded-2xl bg-gray-950 text-gray-100 font-mono text-[12.5px] leading-relaxed p-4 h-[26rem] overflow-auto border border-white/10 whitespace-pre-wrap">
                {output || (running ? "Loading Python…" : "Press Run to see your game play out.")}
              </pre>
            )}
            {error && <div role="status" className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-sm text-rose-700 dark:text-rose-300 whitespace-pre-wrap">{error}</div>}

            <div className="rounded-2xl border border-black/10 dark:border-white/10 p-4">
              <div className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Missions: tick them off as you do them (+15 XP each)</div>
              <ul className="space-y-2">
                {game.missions.map((m) => (
                  <li key={m}>
                    <label className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-200 cursor-pointer">
                      <input type="checkbox" checked={done(m)} onChange={() => markLab(`${game.id}:${m}`)} className="mt-1 accent-violet-500" />
                      <span className={done(m) ? "line-through opacity-60" : ""}>{m}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
