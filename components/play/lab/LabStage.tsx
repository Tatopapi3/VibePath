"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LAB_HEIGHT, LAB_WIDTH, type LabMsg } from "@/lib/play/labapi";
import { createLabRunner, labSupported, type LabRunner } from "@/lib/play/labworker";
import { createLabSound } from "@/lib/play/labsound";
import LabTouchPad from "./LabTouchPad";
import type { Lang } from "@/lib/play/quest";

const GAME_KEYS = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "]);

/** The game screen: a canvas owned by a worker, keyboard/mouse capture, pause, mute, fullscreen and a stuck-loop watchdog. */
export default function LabStage({ lang, code, runSignal, instanceKey, best, onMsg }: {
  lang: Lang;
  code: string;
  /** Bump to (re)run the current code. */
  runSignal: number;
  /** Change to start with a fresh worker (new game or language). */
  instanceKey: string;
  best: number;
  onMsg: (m: LabMsg) => void;
}) {
  const holder = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const runner = useRef<LabRunner | null>(null);
  const sound = useRef(createLabSound());
  const codeRef = useRef({ lang, code });
  const onMsgRef = useRef(onMsg);
  const [rebuild, setRebuild] = useState(0);
  // A frozen worker never hears a later Run. Track what was asked for and what the game actually started, so that after
  // the watchdog swaps in a fresh worker the newest request is not lost.
  const requested = useRef<string | null>(null);
  const acked = useRef<string | null>(null);
  const rerunAfterRebuild = useRef(false);
  const lastKey = useRef(instanceKey);
  const [stuck, setStuck] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [focused, setFocused] = useState(false);
  const supported = typeof window === "undefined" ? true : labSupported();

  useEffect(() => { codeRef.current = { lang, code }; onMsgRef.current = onMsg; });

  useEffect(() => {
    if (!labSupported() || !holder.current) return;
    const canvas = document.createElement("canvas");
    canvas.width = LAB_WIDTH;
    canvas.height = LAB_HEIGHT;
    canvas.className = "w-full h-auto block bg-[#0b1020]";
    canvas.style.imageRendering = "auto";
    holder.current.appendChild(canvas);
    const r = createLabRunner(
      canvas,
      best,
      (m) => {
        if (m.type === "sound") { if (m.name) sound.current.effect(m.name); else sound.current.beep(m.freq ?? 440, m.ms ?? 150); return; }
        if (m.type === "loading") setLoading(m.what);
        if (m.type === "started") acked.current = requested.current;
        if (m.type === "started" || m.type === "error") setLoading(null);
        onMsgRef.current(m);
      },
      // a frozen worker can never run anything again: throw it away now, a fresh one starts on the next Run
      () => { rerunAfterRebuild.current = requested.current !== null && requested.current !== acked.current; setStuck(true); setRebuild((n) => n + 1); }
    );
    runner.current = r;
    setPaused(false);
    if (rerunAfterRebuild.current) {
      // the learner already fixed the code while the old worker was frozen: run the newest version on the new worker
      rerunAfterRebuild.current = false;
      setStuck(false);
      r.run(codeRef.current.lang, codeRef.current.code);
    } else if (lastKey.current !== instanceKey) { requested.current = null; acked.current = null; lastKey.current = instanceKey; }
    return () => {
      r.dispose();
      canvas.remove();
      runner.current = null;
    };
    // best is read once per worker on purpose: the worker keeps its own best from then on
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instanceKey, rebuild]);

  useEffect(() => {
    if (runSignal === 0) return;
    setPaused(false);
    setStuck(false);
    requested.current = codeRef.current.code;
    runner.current?.run(codeRef.current.lang, codeRef.current.code);
  }, [runSignal]);

  const togglePause = useCallback(() => {
    setPaused((p) => {
      if (p) runner.current?.resume(); else runner.current?.pause();
      return !p;
    });
  }, []);

  const pos = (e: React.PointerEvent) => {
    const r = holder.current?.getBoundingClientRect();
    if (!r) return { x: 0, y: 0 };
    return { x: ((e.clientX - r.left) / r.width) * LAB_WIDTH, y: ((e.clientY - r.top) / r.height) * LAB_HEIGHT };
  };

  if (!supported) {
    return <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-6 text-sm text-amber-700 dark:text-amber-300">Game Lab needs a newer browser (it draws games with OffscreenCanvas). Try the latest Chrome, Edge, Firefox or Safari 16.4+.</div>;
  }

  return (
    // on touch screens the game and its pad stay pinned to the top while the rest of the page scrolls under them
    <div className="[@media(pointer:coarse)]:sticky [@media(pointer:coarse)]:top-0 [@media(pointer:coarse)]:z-20 [@media(pointer:coarse)]:bg-white dark:[@media(pointer:coarse)]:bg-gray-950 [@media(pointer:coarse)]:pb-2">
    <div ref={box} className="rounded-2xl border-4 border-black/25 bg-[#0b1020] overflow-hidden">
      <div
        tabIndex={0}
        role="application"
        aria-label="Game screen: click it, then use the keyboard"
        className="relative outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
        style={{ touchAction: "none" }}
        onFocus={() => setFocused(true)}
        onBlur={() => { setFocused(false); runner.current?.input({ kind: "key", key: "left", down: false }); runner.current?.input({ kind: "key", key: "right", down: false }); runner.current?.input({ kind: "key", key: "up", down: false }); runner.current?.input({ kind: "key", key: "down", down: false }); runner.current?.input({ kind: "key", key: "space", down: false }); }}
        onKeyDown={(e) => {
          if (e.metaKey || e.ctrlKey || e.altKey) return;
          if (GAME_KEYS.has(e.key)) e.preventDefault();
          if (!e.repeat) runner.current?.input({ kind: "key", key: e.key, down: true });
        }}
        onKeyUp={(e) => runner.current?.input({ kind: "key", key: e.key, down: false })}
        onPointerMove={(e) => runner.current?.input({ kind: "mouse", ...pos(e) })}
        onPointerDown={(e) => { (e.currentTarget as HTMLElement).focus(); runner.current?.input({ kind: "mouse", ...pos(e), down: true }); }}
        onPointerUp={(e) => runner.current?.input({ kind: "mouse", ...pos(e), down: false })}
      >
        <div ref={holder} />
        {loading && <div className="absolute inset-0 flex items-center justify-center bg-black/60 text-sm font-bold text-white">Loading {loading}… (first time only)</div>}
        {paused && <div className="absolute inset-0 flex items-center justify-center bg-black/50 text-2xl font-black text-white pointer-events-none">Paused</div>}
        {stuck && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/80 p-6 text-center">
            <div className="text-sm font-bold text-rose-300">Your game stopped responding. Is there a loop that never ends?</div>
            <div className="text-xs text-gray-300">Fix the code, then press ▶ Run (live reload will also try again as you type).</div>
          </div>
        )}
      </div>
      <div className="flex items-center justify-between gap-2 px-3 py-2 bg-black/40 text-xs">
        <div className="flex gap-2">
          <button onClick={togglePause} className="px-2.5 py-1 rounded-lg font-bold bg-white/10 text-gray-200 hover:bg-white/20" aria-label={paused ? "Resume" : "Pause"}>{paused ? "▶ Resume" : "⏸ Pause"}</button>
          <button onClick={() => { const m = !muted; setMuted(m); sound.current.setMuted(m); }} className="px-2.5 py-1 rounded-lg font-bold bg-white/10 text-gray-200 hover:bg-white/20" aria-label={muted ? "Unmute" : "Mute"}>{muted ? "🔇 Sound off" : "🔊 Sound on"}</button>
        </div>
        <span className={`hidden sm:inline text-[11px] font-bold ${focused ? "text-emerald-300" : "text-amber-300"}`}>{focused ? "✓ Game has the keyboard" : "👆 Click the game to use your keyboard"}</span>
        <button onClick={() => void box.current?.requestFullscreen?.()} className="px-2.5 py-1 rounded-lg font-bold bg-white/10 text-gray-200 hover:bg-white/20" aria-label="Fullscreen">⛶ Full screen</button>
      </div>
    </div>
    <LabTouchPad onInput={(ev) => runner.current?.input(ev)} />
    </div>
  );
}
