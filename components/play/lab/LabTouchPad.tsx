"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { PAD_BUTTONS, createPadState, dpadKeys, type PadEvent, type PadKey } from "@/lib/play/labpad";

const COARSE = "(pointer: coarse)";
const subscribe = (cb: () => void) => {
  const m = window.matchMedia(COARSE);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
const PAD_KEY = "vp-lab-pad";

/** A d-pad and two buttons under the game, only on touch screens. Sends the same key events the keyboard does. */
export default function LabTouchPad({ onInput }: { onInput: (ev: PadEvent) => void }) {
  const coarse = useSyncExternalStore(subscribe, () => window.matchMedia(COARSE).matches, () => false);
  const [hidden, setHidden] = useState(false);
  const [down, setDown] = useState<PadKey[]>([]);
  const pad = useRef(createPadState());
  const send = useRef(onInput);
  useEffect(() => { send.current = onInput; });
  useEffect(() => { try { setHidden(localStorage.getItem(PAD_KEY) === "off"); } catch { /* ignore */ } }, []);

  const apply = (events: PadEvent[]) => {
    for (const e of events) send.current(e);
    if (events.length) setDown(pad.current.held());
  };
  // never leave a key stuck when the pad disappears or the page loses focus
  useEffect(() => {
    const p = pad.current;
    const stop = () => apply(p.releaseAll());
    window.addEventListener("blur", stop);
    return () => { window.removeEventListener("blur", stop); stop(); };
  }, []);

  if (!coarse) return null;

  const toggle = () => {
    const next = !hidden;
    apply(pad.current.releaseAll());
    setHidden(next);
    try { localStorage.setItem(PAD_KEY, next ? "off" : "on"); } catch { /* ignore */ }
  };

  if (hidden) {
    return <button onClick={toggle} className="mt-2 w-full rounded-xl border border-black/10 dark:border-white/15 py-2 text-xs font-bold text-gray-500 dark:text-gray-300">🎮 Show touch controls</button>;
  }

  const stopTouch = (e: React.SyntheticEvent) => e.preventDefault();
  const common = { onContextMenu: stopTouch, style: { touchAction: "none", WebkitUserSelect: "none", userSelect: "none", WebkitTouchCallout: "none" } as React.CSSProperties };
  const on = (k: PadKey) => down.includes(k);

  const dpadPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    apply(pad.current.set(e.pointerId, dpadKeys(e.clientX - r.left, e.clientY - r.top, r.width, r.height)));
  };

  return (
    <div className="mt-3 select-none" role="group" aria-label="Touch controls" {...common}>
      <div className="flex items-center justify-between gap-4 px-2">
        <div
          role="group"
          aria-label="Direction pad"
          className="relative w-36 h-36 shrink-0 rounded-full bg-black/10 dark:bg-white/10 border border-black/10 dark:border-white/15"
          onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); dpadPointer(e); }}
          onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) dpadPointer(e); }}
          onPointerUp={(e) => apply(pad.current.release(e.pointerId))}
          onPointerCancel={(e) => apply(pad.current.release(e.pointerId))}
          onLostPointerCapture={(e) => apply(pad.current.release(e.pointerId))}
          style={common.style}
        >
          {([["up", "top-1 left-1/2 -translate-x-1/2", "▲", "Up"], ["down", "bottom-1 left-1/2 -translate-x-1/2", "▼", "Down"], ["left", "left-1 top-1/2 -translate-y-1/2", "◀", "Left"], ["right", "right-1 top-1/2 -translate-y-1/2", "▶", "Right"]] as const).map(([k, pos, glyph, name]) => (
            <span key={k} aria-label={`${name}${on(k) ? " (pressed)" : ""}`} className={`absolute ${pos} w-10 h-10 rounded-full flex items-center justify-center text-lg font-black pointer-events-none transition-colors ${on(k) ? "bg-violet-500 text-white" : "bg-white/70 dark:bg-white/10 text-gray-600 dark:text-gray-200"}`}>{glyph}</span>
          ))}
        </div>
        <div className="flex items-center gap-4">
          {PAD_BUTTONS.map((b) => (
            <button
              key={b.id}
              type="button"
              aria-label={b.aria}
              aria-pressed={on(b.key)}
              onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); apply(pad.current.set(e.pointerId, [b.key])); }}
              onPointerUp={(e) => apply(pad.current.release(e.pointerId))}
              onPointerCancel={(e) => apply(pad.current.release(e.pointerId))}
              onLostPointerCapture={(e) => apply(pad.current.release(e.pointerId))}
              onContextMenu={stopTouch}
              style={common.style}
              className={`w-16 h-16 rounded-full text-lg font-black border-2 transition-colors ${b.id === "b" ? "mt-8" : ""} ${on(b.key) ? "bg-emerald-500 border-emerald-300 text-white" : "bg-emerald-500/20 border-emerald-500/50 text-emerald-700 dark:text-emerald-200"}`}
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>
      <button onClick={toggle} className="mt-2 w-full text-center text-[11px] font-bold text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">Hide touch controls</button>
    </div>
  );
}
