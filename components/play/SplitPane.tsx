"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

const MIN = 24;

/**
 * Lesson on one side, game on the other. On wide screens the divider can be dragged (or moved with the
 * arrow keys) and the lesson can be collapsed so the code gets the full width. On small screens the two
 * sides become tabs.
 */
export default function SplitPane({
  left, right, leftLabel = "Story & lesson", rightLabel = "Game & code", leftIcon = "📖", rightIcon = "🎮", storageKey = "vp-split-v1", defaultPct = 38, max = 62, initialTab = "left",
}: {
  left: ReactNode; right: ReactNode; leftLabel?: string; rightLabel?: string; leftIcon?: string; rightIcon?: string; storageKey?: string; defaultPct?: number; max?: number; initialTab?: "left" | "right";
}) {
  const MAX = max;
  const KEY = storageKey;
  const [pct, setPct] = useState(defaultPct);
  const [collapsed, setCollapsed] = useState(false);
  const [tab, setTab] = useState<"left" | "right">(initialTab);
  const [dragging, setDragging] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || "null") as { pct?: number; collapsed?: boolean } | null;
      if (raw && typeof raw.pct === "number") setPct(Math.min(MAX, Math.max(MIN, raw.pct)));
      if (raw?.collapsed) setCollapsed(true);
    } catch { /* ignore */ }
  }, [KEY, MAX]);
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify({ pct, collapsed })); } catch { /* ignore */ }
  }, [KEY, pct, collapsed]);

  const move = useCallback((clientX: number) => {
    const r = wrap.current?.getBoundingClientRect();
    if (!r) return;
    setPct(Math.min(MAX, Math.max(MIN, ((clientX - r.left) / r.width) * 100)));
  }, [MAX]);

  return (
    <div>
      <div className="lg:hidden mb-4 inline-flex rounded-full bg-black/5 dark:bg-white/10 p-1 text-xs font-bold" role="tablist">
        {(["left", "right"] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`px-4 py-1.5 rounded-full ${tab === t ? "bg-gradient-to-r from-violet-500 to-fuchsia-600 text-white" : "text-gray-500 dark:text-gray-400"}`}>
            {t === "left" ? `${leftIcon} ${leftLabel}` : `${rightIcon} ${rightLabel}`}
          </button>
        ))}
      </div>

      <div ref={wrap} className="lg:flex lg:items-start" style={{ ["--lw" as string]: `${pct}%` }}>
        <div data-guide="split-left" className={`${tab === "left" ? "block" : "hidden"} ${collapsed ? "lg:hidden" : "lg:block"} lg:w-[var(--lw)] lg:shrink-0 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto lg:pr-2 space-y-4`}>
          {left}
        </div>

        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize lesson panel"
          aria-valuenow={Math.round(pct)}
          aria-valuemin={MIN}
          aria-valuemax={MAX}
          tabIndex={0}
          onPointerDown={(e) => { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); setDragging(true); }}
          onPointerMove={(e) => { if (dragging) move(e.clientX); }}
          onPointerUp={() => setDragging(false)}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") setPct((p) => Math.max(MIN, p - 3));
            if (e.key === "ArrowRight") setPct((p) => Math.min(MAX, p + 3));
          }}
          className={`hidden lg:flex ${collapsed ? "w-6" : "w-4"} shrink-0 self-stretch cursor-col-resize items-start justify-center group`}
        >
          <button
            onClick={() => setCollapsed((c) => !c)}
            onPointerDown={(e) => e.stopPropagation()}
            title={collapsed ? "Show the lesson" : "Hide the lesson for more room"}
            aria-label={collapsed ? "Show the lesson" : "Hide the lesson"}
            className="sticky top-6 mt-2 w-5 h-9 rounded-md border border-black/10 dark:border-white/15 bg-white dark:bg-gray-900 text-[10px] text-gray-500 hover:text-violet-500 hover:border-violet-400"
          >
            {collapsed ? "▶" : "◀"}
          </button>
        </div>

        <div data-guide="split-right" className={`${tab === "right" ? "block" : "hidden"} lg:block lg:flex-1 min-w-0`}>{right}</div>
      </div>
    </div>
  );
}
