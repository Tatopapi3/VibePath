"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BOMB, GEM, NINJA, RUBY, drawSprite } from "./sprites";
import { COLS, HERO_ROW, ROWS, TOP_N, botMove, newGame, recordScore, update, type GameHooks, type GameState } from "@/lib/play/gemdash";

const SCORES_KEY = "vp-gemdash-scores";
const T = 48;
const W = COLS * T;
const H = ROWS * T;

function render(ctx: CanvasRenderingContext2D, s: GameState, popups: { text: string; col: number; born: number; bad: boolean }[], now: number) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#1b2350");
  g.addColorStop(1, "#3a4a8a");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "rgba(255,255,255,0.05)";
  for (let c = 0; c < COLS; c += 2) ctx.fillRect(c * T, 0, T, H);
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  for (let i = 0; i < 24; i++) ctx.fillRect((i * 97) % W, (i * 53 + Math.floor(s.time * 8)) % H, 2, 2);
  ctx.fillStyle = "#dbe8f7";
  ctx.fillRect(0, (HERO_ROW + 1) * T, W, T);
  for (const it of s.items) drawSprite(ctx, it.kind === "gem" ? GEM : it.kind === "ruby" ? RUBY : BOMB, it.col * T + 4, it.y * T + 4, T - 8);
  drawSprite(ctx, NINJA, s.heroCol * T, HERO_ROW * T - 2, T);
  ctx.font = "800 16px ui-monospace, monospace";
  ctx.textAlign = "center";
  for (const p of popups) {
    const k = (now - p.born) / 700;
    if (k > 1) continue;
    ctx.fillStyle = p.bad ? "#fb7185" : p.text.includes("×") ? "#f59e0b" : "#fde047";
    ctx.fillText(p.text, p.col * T + T / 2, HERO_ROW * T - 6 - k * 40);
  }
}

export default function GemDash({
  hooks,
  mine,
  onHookError,
}: {
  hooks: GameHooks;
  /** Which of the six rules are the student's own code (the rest use the built-in versions). */
  mine: Record<keyof GameHooks, boolean>;
  onHookError?: (msg: string) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<GameState>(newGame());
  const popups = useRef<{ text: string; col: number; born: number; bad: boolean }[]>([]);
  const hooksRef = useRef(hooks);
  const moveRef = useRef<-1 | 0 | 1>(0);
  const botRef = useRef(false);
  const [running, setRunning] = useState(false);
  const [bot, setBot] = useState(false);
  const [hud, setHud] = useState({ score: 0, lives: 3, speed: 2, over: false, best: 0, streak: 0, multiplier: 1 });
  const [table, setTable] = useState<number[]>([]);
  const [justAdded, setJustAdded] = useState<number | null>(null);
  const errorSent = useRef(new Set<string>());
  const onErr = useRef(onHookError);
  useEffect(() => { hooksRef.current = hooks; onErr.current = onHookError; botRef.current = bot; });

  // best score is remembered in this browser
  useEffect(() => {
    try {
      setHud((h) => ({ ...h, best: Number(localStorage.getItem("vp-gemdash-best") || 0) }));
      const saved = JSON.parse(localStorage.getItem(SCORES_KEY) || "[]") as unknown;
      if (Array.isArray(saved)) setTable(saved.filter((x): x is number => typeof x === "number" && Number.isFinite(x)).slice(0, TOP_N));
    } catch { /* ignore */ }
  }, []);

  const start = useCallback(() => {
    stateRef.current = newGame();
    popups.current = [];
    errorSent.current = new Set();
    setJustAdded(null);
    setHud((h) => ({ ...h, score: 0, lives: 3, speed: 2, over: false, streak: 0, multiplier: 1 }));
    setRunning(true);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.imageSmoothingEnabled = false;
    let raf = 0;
    let last = performance.now();
    let botClock = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = stateRef.current;
      if (running && !s.over) {
        let move = moveRef.current;
        moveRef.current = 0;
        if (botRef.current) { botClock += dt; if (botClock > 0.12) { botClock = 0; move = botMove(s); } }
        update(s, dt, hooksRef.current, move);
        for (const e of s.events) {
          if (e.type === "hookError") {
            if (!errorSent.current.has(e.text)) { errorSent.current.add(e.text); onErr.current?.(e.text); }
          } else popups.current.push({ text: e.text, col: e.col, born: now, bad: e.type === "bomb" || e.type === "miss" });
        }
        if (s.events.length || Math.floor(s.time * 4) !== Math.floor((s.time - dt) * 4)) {
          setHud((h) => ({ ...h, score: s.score, lives: s.lives, speed: s.speed, streak: s.streak, multiplier: s.multiplier }));
        }
        if (s.over) {
          setRunning(false);
          if (s.score > 0) {
            // the high-score rule is the student's own function once they have written it
            let current: number[] = [];
            try { const raw = JSON.parse(localStorage.getItem(SCORES_KEY) || "[]") as unknown; if (Array.isArray(raw)) current = raw.filter((x): x is number => typeof x === "number" && Number.isFinite(x)); } catch { /* ignore */ }
            const rec = recordScore(hooksRef.current, current, s.score);
            if (rec.error && !errorSent.current.has(rec.error)) { errorSent.current.add(rec.error); onErr.current?.(rec.error); }
            try { localStorage.setItem(SCORES_KEY, JSON.stringify(rec.table)); } catch { /* ignore */ }
            setTable(rec.table);
            setJustAdded(rec.table.indexOf(s.score));
          }
          setHud((h) => {
            const best = Math.max(h.best, s.score);
            try { localStorage.setItem("vp-gemdash-best", String(best)); } catch { /* ignore */ }
            return { ...h, score: s.score, lives: 0, over: true, best };
          });
        }
      }
      render(ctx, s, popups.current, now);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [running]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === "TEXTAREA" || el.tagName === "INPUT")) return;
      if (e.key === "ArrowLeft" || e.key === "a") { moveRef.current = -1; e.preventDefault(); }
      if (e.key === "ArrowRight" || e.key === "d") { moveRef.current = 1; e.preventDefault(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const names: [keyof GameHooks, string][] = [["gemPoints", "scoring"], ["isHit", "collisions"], ["fallSpeed", "speed"], ["livesAfter", "lives"], ["nextItem", "spawner"], ["spawnColumn", "columns"], ["comboMultiplier", "combos"], ["addScore", "high scores"]];

  return (
    <div>
      <div className="flex items-center justify-between text-sm font-black mb-2">
        <span className="text-amber-500">★ {hud.score}</span>
        <span className="text-rose-500" aria-label={`${hud.lives} lives`}>{"♥".repeat(hud.lives) || "—"}</span>
        <span className="text-sky-500" title="Fall speed from your fall_speed rule">⏬ {hud.speed}</span>
        <span className={hud.multiplier > 1 && hud.streak > 0 ? "text-orange-500" : "text-gray-400"} title="Catches in a row, and what each one is worth" aria-label={`streak ${hud.streak}, multiplier ${hud.multiplier}`}>🔥 {hud.streak}{hud.multiplier > 1 ? ` ×${hud.multiplier}` : ""}</span>
        <span className="text-gray-400 text-xs">best {hud.best}</span>
      </div>
      <div className="relative mx-auto" style={{ maxWidth: W }}>
        <canvas ref={canvasRef} width={W} height={H} className="w-full h-auto block rounded-2xl border border-black/10 dark:border-white/10" style={{ imageRendering: "pixelated" }} role="img" aria-label="Gem Dash game" />
        {!running && (
          <div className="absolute inset-0 rounded-2xl bg-slate-950/70 flex flex-col items-center justify-center gap-3 text-center p-4">
            {hud.over && <div className="text-xl font-black text-white">Game over · {hud.score} points</div>}
            <button onClick={start} className="px-6 py-3 rounded-2xl font-black text-sm text-white bg-gradient-to-r from-emerald-500 to-teal-500 shadow-lg hover:brightness-110">{hud.over ? "↻ Play again" : "▶ Play Gem Dash"}</button>
            <p className="text-[11px] text-slate-300 max-w-[220px]">Catch gems and rubies, dodge bombs. ← → keys or the buttons below.</p>
          </div>
        )}
      </div>
      <div className="mt-3 flex items-center justify-center gap-2">
        <button onPointerDown={() => { moveRef.current = -1; }} className="w-16 h-11 rounded-xl border border-black/10 dark:border-white/15 bg-gray-50 dark:bg-gray-900 text-lg font-black active:scale-95" aria-label="Move left">◀</button>
        <button onClick={() => setBot((b) => !b)} className={`px-3 h-11 rounded-xl border text-xs font-bold ${bot ? "border-violet-500 bg-violet-500/15 text-violet-600 dark:text-violet-300" : "border-black/10 dark:border-white/15 text-gray-500"}`} aria-pressed={bot}>🤖 {bot ? "Bot is playing" : "Let the bot play"}</button>
        <button onPointerDown={() => { moveRef.current = 1; }} className="w-16 h-11 rounded-xl border border-black/10 dark:border-white/15 bg-gray-50 dark:bg-gray-900 text-lg font-black active:scale-95" aria-label="Move right">▶</button>
      </div>
      <section className="mt-4 rounded-2xl border border-black/10 dark:border-white/10 p-3" aria-label="High scores">
        <h3 className="text-xs font-black uppercase tracking-widest text-gray-500 dark:text-gray-400">🏆 Top {TOP_N}</h3>
        {!mine.addScore ? (
          <p className="mt-1.5 text-xs text-gray-400">Pass Game Forge level 8 (High Score Table) and your own function keeps this board.</p>
        ) : table.length === 0 ? (
          <p className="mt-1.5 text-xs text-gray-400">Finish a game to put your first score on the board.</p>
        ) : (
          <ol className="mt-1.5 space-y-1 text-sm font-bold tabular-nums">
            {table.map((v, i) => (
              <li key={i} className={`flex justify-between rounded-lg px-2 py-1 ${justAdded === i ? "bg-amber-400/20 text-amber-600 dark:text-amber-300" : "text-gray-700 dark:text-gray-200"}`}>
                <span>{i + 1}.</span><span>{v}</span>
              </li>
            ))}
          </ol>
        )}
      </section>
      <ul className="mt-3 flex flex-wrap justify-center gap-1.5" aria-label="Which rules are your code">
        {names.map(([k, label]) => (
          <li key={k} className={`text-[10px] font-bold px-2 py-1 rounded-full ${mine[k] ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300" : "bg-black/5 dark:bg-white/10 text-gray-400"}`}>
            {mine[k] ? "✓ your code" : "built-in"} · {label}
          </li>
        ))}
      </ul>
    </div>
  );
}
