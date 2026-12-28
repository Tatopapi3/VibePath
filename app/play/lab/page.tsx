"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import ThemeToggle from "@/components/ui/ThemeToggle";
import GuideButton from "@/components/tutor/GuideButton";
import { useGuide } from "@/lib/tutor/useGuide";
import { LAB_GUIDE } from "@/lib/tutor/pageGuides";
import CodeEditor from "@/components/play/CodeEditor";
import SplitPane from "@/components/play/SplitPane";
import LabStage from "@/components/play/lab/LabStage";
import LabConsole, { type LabLog } from "@/components/play/lab/LabConsole";
import LabDocs from "@/components/play/lab/LabDocs";
import LabMissions, { missionXp } from "@/components/play/lab/LabMissions";
import LabSliders from "@/components/play/lab/LabSliders";
import { LAB_GAMES, gamesFor, labGame } from "@/lib/play/labgames";
import type { LabMission, LabMsg } from "@/lib/play/labapi";
import { applySlider, decodeShare, encodeShare, missionDone, parseSliders, type LabSlider } from "@/lib/play/labtools";
import { runPyScript } from "@/lib/play/engine";
import { usePlayProgress } from "@/lib/play/progress";
import { useTutorContext } from "@/lib/tutor/useTutorContext";
import type { Lang } from "@/lib/play/quest";

const K = {
  code: (l: Lang, g: string) => `vp-lab-v2:code:${l}:${g}`,
  mine: "vp-lab-v2:mine",
  best: (g: string) => `vp-lab-v2:best:${g}`,
  live: "vp-lab-v2:live",
  lang: "vp-lab-v2:lang",
};

interface Mine { id: string; name: string; lang: Lang; base: string; code: string }
interface Live { score: number; lives: number; over: boolean; won: boolean; time: number }

const readJson = <T,>(key: string, fallback: T): T => {
  try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; }
};
const write = (key: string, value: string) => { try { localStorage.setItem(key, value); } catch { /* private mode */ } };

export default function GameLab() {
  const { progress, markLab } = usePlayProgress();
  const [lang, setLang] = useState<Lang>("javascript");
  const [gameId, setGameId] = useState("sandbox");
  const [mineId, setMineId] = useState<string | null>(null);
  const [code, setCode] = useState(() => labGame("sandbox")!.code.javascript);
  const [mine, setMine] = useState<Mine[]>([]);
  const [runSignal, setRunSignal] = useState(0);
  const [loadN, setLoadN] = useState(0);
  const [logs, setLogs] = useState<LabLog[]>([]);
  const [error, setError] = useState<{ message: string; line: number | null } | null>(null);
  const [liveState, setLiveState] = useState<Live>({ score: 0, lives: 0, over: false, won: false, time: 0 });
  const [liveReload, setLiveReload] = useState(true);
  const [side, setSide] = useState<"missions" | "docs">("missions");
  const [saved, setSaved] = useState<"idle" | "saving" | "saved">("idle");
  const [notice, setNotice] = useState<string | null>(null);
  const [output, setOutput] = useState("");
  const [running, setRunning] = useState(false);
  const skipLive = useRef(true);
  const liveRef = useRef(liveState);
  const bestRef = useRef(0);
  const [bestInit, setBestInit] = useState(0);

  const game = labGame(gameId) ?? LAB_GAMES[0];
  const isText = game.kind === "text";
  const mission = useMemo(() => game.missions[lang] ?? [], [game, lang]);
  const sliders = useMemo(() => (isText ? [] : parseSliders(code)), [code, isText]);
  const currentMine = mineId ? mine.find((m) => m.id === mineId) : undefined;

  useTutorContext("play", `Game Lab: ${currentMine?.name ?? game.title}`, `${lang} game being edited:\n${code.slice(0, 6000)}`);

  useGuide(LAB_GUIDE, { auto: true, maxAuto: 2, delayMs: 1800 });

  const flash = useCallback((msg: string) => { setNotice(msg); setTimeout(() => setNotice(null), 2500); }, []);

  // ---- loading a game / saved copy into the editor
  const load = useCallback((l: Lang, id: string, mId: string | null, list: Mine[]) => {
    const g = labGame(id) ?? LAB_GAMES[0];
    const m = mId ? list.find((x) => x.id === mId) : undefined;
    const next = m ? m.code : localStorage.getItem(K.code(l, g.id)) ?? g.code[l] ?? "";
    skipLive.current = true;
    setLang(l); setGameId(g.id); setMineId(m?.id ?? null); setCode(next);
    setLogs([]); setError(null); setOutput(""); setSaved("idle");
    bestRef.current = Number(localStorage.getItem(K.best(g.id)) || 0);
    setBestInit(bestRef.current);
    setLoadN((n) => n + 1);
    setRunSignal((n) => n + 1);
  }, []);

  // first visit: restore language, saved copies, and open a shared link if there is one
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const list = readJson<Mine[]>(K.mine, []);
      const storedLang = localStorage.getItem(K.lang) ?? localStorage.getItem("vp-play-lang");
      const l: Lang = storedLang === "python" ? "python" : "javascript";
      setMine(list);
      setLiveReload(localStorage.getItem(K.live) !== "0");
      const m = location.hash.match(/^#g=(.+)$/);
      if (m) {
        const shared = await decodeShare(m[1]);
        if (cancelled) return;
        history.replaceState(null, "", location.pathname);
        if (shared && labGame(shared.game)) {
          const entry: Mine = { id: crypto.randomUUID(), name: `Shared ${labGame(shared.game)!.title}`, lang: shared.lang, base: shared.game, code: shared.code };
          const next = [entry, ...list];
          setMine(next); write(K.mine, JSON.stringify(next));
          load(shared.lang, shared.game, entry.id, next);
          flash("Opened a shared game. Read the code before you trust it, then make it yours!");
          return;
        }
      }
      if (!cancelled) load(l, "sandbox", null, list);
    })();
    return () => { cancelled = true; };
  }, [load, flash]);

  const select = (l: Lang, id: string, mId: string | null = null) => {
    write(K.lang, l);
    load(l, gamesFor(l).some((g) => g.id === id) ? id : "sandbox", mId, mine);
  };

  // ---- autosave and live reload
  useEffect(() => {
    if (skipLive.current) { skipLive.current = false; return; }
    setSaved("saving");
    const save = setTimeout(() => {
      if (mineId) {
        const next = mine.map((m) => (m.id === mineId ? { ...m, code } : m));
        setMine(next); write(K.mine, JSON.stringify(next));
      } else write(K.code(lang, gameId), code);
      setSaved("saved");
    }, 500);
    const rerun = !isText && liveReload ? setTimeout(() => { setLogs([]); setError(null); setRunSignal((n) => n + 1); }, 900) : null;
    return () => { clearTimeout(save); if (rerun) clearTimeout(rerun); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  const runNow = useCallback(async () => {
    setLogs([]); setError(null);
    if (isText) {
      setRunning(true);
      const r = await runPyScript(code);
      setOutput(r.output);
      setError(r.error ? { message: r.error, line: Number(r.error.match(/^Line (\d+)/)?.[1]) || null } : null);
      setRunning(false);
    } else setRunSignal((n) => n + 1);
  }, [code, isText]);

  // ---- messages from the game
  const isDone = useCallback((m: LabMission) => progress.labDone.includes(`${gameId}:${lang}:${m.text}`), [progress.labDone, gameId, lang]);
  const check = useCallback((m: LabMission) => markLab(`${gameId}:${lang}:${m.text}`, missionXp(m)), [markLab, gameId, lang]);
  const onMsg = useCallback((m: LabMsg) => {
    if (m.type === "log") setLogs((l) => [...l.slice(-199), { text: m.text, level: m.level }]);
    else if (m.type === "error") setError({ message: m.message, line: m.line });
    else if (m.type === "best") { bestRef.current = Math.max(bestRef.current, m.value); write(K.best(gameId), String(bestRef.current)); }
    else if (m.type === "state") {
      const s = { score: m.score, lives: m.lives, over: m.over, won: m.won, time: m.time };
      liveRef.current = s;
      setLiveState(s);
      for (const ms of mission) if (ms.check.kind !== "manual" && missionDone(ms, { ...s, bestScore: bestRef.current })) check(ms);
    }
  }, [gameId, mission, check]);

  const changeSlider = (s: LabSlider, v: number) => { setCode((c) => applySlider(c, s, v)); };

  const share = async () => {
    const s = await encodeShare({ game: gameId, lang, code });
    const url = `${location.origin}/play/lab#g=${s}`;
    try { await navigator.clipboard.writeText(url); flash(url.length > 8000 ? "Link copied (it is long, some apps may cut it)" : "Link copied! Anyone who opens it gets your version."); } catch { flash("Couldn't copy automatically"); }
  };
  const saveCopy = () => {
    const name = window.prompt("Name your game", `My ${game.title}`)?.trim();
    if (!name) return;
    const entry: Mine = { id: crypto.randomUUID(), name: name.slice(0, 40), lang, base: gameId, code };
    const next = [entry, ...mine];
    setMine(next); write(K.mine, JSON.stringify(next));
    setMineId(entry.id);
    flash(`Saved "${entry.name}" under My games`);
  };
  const deleteMine = (id: string) => {
    const next = mine.filter((m) => m.id !== id);
    setMine(next); write(K.mine, JSON.stringify(next));
    if (mineId === id) select(lang, gameId, null);
  };
  const reset = () => {
    if (!window.confirm("Put the original code back? Your changes to this game will be lost.")) return;
    try { localStorage.removeItem(K.code(lang, gameId)); } catch { /* ignore */ }
    const base = game.code[lang] ?? "";
    if (mineId) { const next = mine.map((m) => (m.id === mineId ? { ...m, code: base } : m)); setMine(next); write(K.mine, JSON.stringify(next)); }
    skipLive.current = true;
    setCode(base); setLogs([]); setError(null); setRunSignal((n) => n + 1);
  };
  const toggleLive = () => { const v = !liveReload; setLiveReload(v); write(K.live, v ? "1" : "0"); };

  const games = gamesFor(lang);
  const doneCount = mission.filter(isDone).length;
  const file = isText ? "game.py" : lang === "python" ? "game.py" : "game.js";

  const editor = (
    <div className="space-y-3 min-w-0">
      <div className="rounded-2xl overflow-hidden border border-black/10 dark:border-white/10 bg-gray-950">
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-white/5 text-[11px] font-mono text-gray-400">
          <span>{currentMine ? currentMine.name : file}{currentMine ? ` · ${file}` : ""}</span>
          <span className="flex items-center gap-3">
            <span aria-live="polite">{saved === "saving" ? "saving…" : saved === "saved" ? "✓ saved" : "autosaves"}</span>
            {!isText && <label className="flex items-center gap-1 cursor-pointer"><input type="checkbox" checked={liveReload} onChange={toggleLive} className="accent-emerald-500" /> live reload</label>}
          </span>
        </div>
        <CodeEditor value={code} onChange={setCode} onRun={() => void runNow()} errorLine={error?.line} minHeight={540} label={`${game.title} code`} />
      </div>
      <div className="flex flex-wrap gap-2">
        <button onClick={() => void runNow()} disabled={running} className="px-5 py-2.5 rounded-xl text-sm font-black bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/20 disabled:opacity-50">{running ? "Running…" : "▶ Run"}</button>
        <button onClick={reset} className="px-3 py-2 rounded-xl text-xs font-bold border border-black/10 dark:border-white/15 text-gray-600 dark:text-gray-300">↺ Reset</button>
        <button onClick={saveCopy} className="px-3 py-2 rounded-xl text-xs font-bold border border-black/10 dark:border-white/15 text-gray-600 dark:text-gray-300">💾 Save as my game</button>
        {!isText && <button onClick={() => void share()} className="px-3 py-2 rounded-xl text-xs font-bold border border-black/10 dark:border-white/15 text-gray-600 dark:text-gray-300">🔗 Share</button>}
        <span className="self-center text-[10px] text-gray-400 ml-auto">⌘/Ctrl + Enter runs · Tab indents</span>
      </div>
    </div>
  );

  const preview = (
    <div className="space-y-4 min-w-0">
      {isText ? (
        <pre aria-label="Program output" className="rounded-2xl bg-gray-950 text-gray-100 font-mono text-[12.5px] leading-relaxed p-4 h-[22rem] overflow-auto border border-white/10 whitespace-pre-wrap">{output || (running ? "Loading Python…" : "Press Run to see your program play out.")}</pre>
      ) : (
        <LabStage lang={lang} code={code} runSignal={runSignal} instanceKey={`${lang}:${gameId}:${loadN}`} best={bestInit} onMsg={onMsg} />
      )}
      <LabSliders sliders={sliders} onChange={changeSlider} />
      {isText ? (error && <div role="alert" className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-sm text-rose-700 dark:text-rose-300 whitespace-pre-wrap">{error.message}</div>) : <LabConsole logs={logs} error={error} onClear={() => { setLogs([]); setError(null); }} />}

      <div data-guide="lab-side" className="rounded-2xl border border-black/10 dark:border-white/10 p-4">
        <div className="inline-flex rounded-full bg-black/5 dark:bg-white/10 p-1 text-xs" role="tablist">
          {(["missions", "docs"] as const).map((t) => (
            <button key={t} role="tab" aria-selected={side === t} onClick={() => setSide(t)} className={`px-3 py-1.5 rounded-full font-bold ${side === t ? "bg-gradient-to-r from-violet-500 to-fuchsia-600 text-white" : "text-gray-500 dark:text-gray-400"}`}>
              {t === "missions" ? `🎯 Missions ${doneCount}/${mission.length}` : "📖 Docs"}
            </button>
          ))}
        </div>
        <div className="mt-4">
          {side === "missions" ? <LabMissions missions={mission} isDone={isDone} onCheck={check} /> : isText ? <p className="text-sm text-gray-500">This one is a plain Python program: it prints its story. Edit the code and press Run.</p> : <LabDocs lang={lang} />}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <nav className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-black/5 dark:border-white/5">
        <Link href="/play" className="flex items-center gap-2 text-sm font-semibold text-gray-600 dark:text-gray-300 hover:text-violet-500">← Adventure map</Link>
        <div className="flex items-center gap-3 text-xs font-bold">
          <span className="text-violet-500">⚡ {progress.xp} XP</span>
          <GuideButton />
          <ThemeToggle />
        </div>
      </nav>

      <main className="max-w-[92rem] mx-auto px-4 sm:px-6 py-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-black text-gray-900 dark:text-white">🎮 Game Lab</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-2xl">Real games you can change, break and rebuild. Edit the code, drag the sliders, press Run. Same tools in Python and JavaScript.</p>
          </div>
          <div className="inline-flex rounded-full bg-black/5 dark:bg-white/10 p-1 text-xs" role="tablist" aria-label="Language">
            {(["javascript", "python"] as Lang[]).map((l) => (
              <button key={l} role="tab" aria-selected={lang === l} onClick={() => select(l, gameId, null)} className={`px-3 py-1.5 rounded-full font-bold ${lang === l ? "bg-gradient-to-r from-violet-500 to-fuchsia-600 text-white" : "text-gray-500 dark:text-gray-400"}`}>
                {l === "python" ? "🐍 Python" : "🟨 JavaScript"}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 flex gap-3 overflow-x-auto pb-2" role="listbox" aria-label="Pick a game">
          {games.map((g) => {
            const active = g.id === gameId && !mineId;
            return (
              <button key={g.id} role="option" aria-selected={active} onClick={() => select(lang, g.id, null)} className={`shrink-0 w-44 text-left rounded-2xl border p-3 transition ${active ? "border-violet-500/60 bg-violet-500/10" : "border-black/10 dark:border-white/10 hover:border-violet-500/30"}`}>
                <div className="flex items-center justify-between"><span className="text-2xl">{g.emoji}</span>{g.kind === "text" && <span className="text-[9px] font-black uppercase tracking-wider text-gray-400">text</span>}</div>
                <div className="font-black text-sm text-gray-900 dark:text-white mt-1">{g.title}</div>
                <div className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-2">{g.blurb}</div>
              </button>
            );
          })}
        </div>

        {mine.filter((m) => m.lang === lang).length > 0 && (
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
            <span className="font-bold text-gray-400 uppercase tracking-widest text-[10px]">My games</span>
            {mine.filter((m) => m.lang === lang).map((m) => (
              <span key={m.id} className={`inline-flex items-center rounded-full border ${mineId === m.id ? "border-violet-500/60 bg-violet-500/10" : "border-black/10 dark:border-white/10"}`}>
                <button onClick={() => select(lang, m.base, m.id)} className="pl-3 pr-1.5 py-1 font-bold text-gray-700 dark:text-gray-200">{m.name}</button>
                <button onClick={() => deleteMine(m.id)} aria-label={`Delete ${m.name}`} className="pr-2.5 pl-1 py-1 text-gray-400 hover:text-rose-500">×</button>
              </span>
            ))}
          </div>
        )}

        {notice && <div role="status" className="mt-3 rounded-xl bg-violet-500/10 border border-violet-500/30 px-4 py-2 text-sm text-violet-700 dark:text-violet-200">{notice}</div>}

        <div className="mt-5">
          <SplitPane left={editor} right={preview} leftLabel="Code" rightLabel="Game" leftIcon="✏️" storageKey="vp-lab-split-v2" defaultPct={50} max={70} />
        </div>
      </main>
    </div>
  );
}
