"use client";

import { useEffect, useRef } from "react";
import type { Biome } from "@/lib/play/levels";
import type { TraceEvent } from "@/lib/play/engine";
import { BIOMES, FLAG, NINJA, GEM, SPIKE, drawFloor, drawRock, drawSprite, drawTree, drawWater } from "./sprites";

const T = 48; // internal pixels per tile; CSS scales the canvas

interface Props {
  map: string[];
  biome: Biome;
  /** Replays this trace whenever `runId` changes. */
  trace: TraceEvent[] | null;
  runId: number;
  onFinished?: () => void;
}

interface HeroState {
  x: number;
  y: number;
  flip: boolean;
  shake: number;
  dead: boolean;
  bubble: string | null;
  pop: { x: number; y: number; t: number }[];
}

export default function PixelBoard({ map, biome, trace, runId, onFinished }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hero = useRef<HeroState>({ x: 0, y: 0, flip: false, shake: 0, dead: false, bubble: null, pop: [] });
  const gems = useRef<Set<string>>(new Set());
  const finished = useRef(onFinished);
  useEffect(() => {
    finished.current = onFinished;
  });

  const W = map[0].length;
  const H = map.length;

  // (Re)build the static state whenever the level changes or a new run starts.
  useEffect(() => {
    let sx = 0, sy = 0;
    const g = new Set<string>();
    map.forEach((row, y) => [...row].forEach((c, x) => {
      if (c === "S") { sx = x; sy = y; }
      if (c === "*") g.add(`${x},${y}`);
    }));
    gems.current = g;
    hero.current = { x: sx, y: sy, flip: false, shake: 0, dead: false, bubble: null, pop: [] };

    if (!trace || !trace.length) {
      if (trace && runId > 0) finished.current?.();
      return;
    }

    let cancelled = false;
    const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
    const tween = (from: number, to: number, ms: number, apply: (v: number) => void) =>
      new Promise<void>((resolve) => {
        const t0 = performance.now();
        const tick = () => {
          if (cancelled) return resolve();
          const k = Math.min(1, (performance.now() - t0) / ms);
          apply(from + (to - from) * k);
          k < 1 ? requestAnimationFrame(tick) : resolve();
        };
        tick();
      });

    (async () => {
      await wait(250);
      for (const ev of trace) {
        if (cancelled) return;
        const h = hero.current;
        if (ev.t === "move") {
          if (ev.dir === "left") h.flip = true;
          if (ev.dir === "right") h.flip = false;
          const fx = h.x, fy = h.y;
          await tween(0, 1, 170, (k) => { h.x = fx + (ev.x - fx) * k; h.y = fy + (ev.y - fy) * k; });
          h.x = ev.x; h.y = ev.y;
        } else if (ev.t === "bump") {
          await tween(0, 1, 200, (k) => { h.shake = Math.sin(k * Math.PI * 4) * (1 - k) * 5; });
          h.shake = 0;
        } else if (ev.t === "gem") {
          gems.current.delete(`${ev.x},${ev.y}`);
          h.pop.push({ x: ev.x, y: ev.y, t: performance.now() });
          await wait(80);
        } else if (ev.t === "say") {
          h.bubble = ev.text;
          await wait(1100);
          h.bubble = null;
        } else if (ev.t === "dead") {
          h.dead = true;
          await wait(700);
        }
      }
      if (!cancelled) finished.current?.();
    })();

    return () => { cancelled = true; };
  }, [map, trace, runId]);

  // Render loop (also drives idle animation: water, ninja bob).
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    const pal = BIOMES[biome];
    let raf = 0;
    const frame = (time: number) => {
      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, W * T, H * T);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const c = map[y][x];
        if (c === "#") { drawFloor(ctx, pal, x, y, T); (biome === "cave" ? drawRock : drawTree)(ctx, pal, x, y, T); }
        else if (c === "~") drawWater(ctx, pal, x, y, T, time);
        else {
          drawFloor(ctx, pal, x, y, T);
          if (c === "^") drawSprite(ctx, SPIKE, x * T, y * T, T);
          if (c === "G") drawSprite(ctx, FLAG, x * T, y * T + Math.sin(time / 260) * 1.5, T);
        }
      }
      gems.current.forEach((k) => {
        const [gx, gy] = k.split(",").map(Number);
        drawSprite(ctx, GEM, gx * T, gy * T + Math.sin(time / 300 + gx) * 2 - 1, T * 0.9);
      });
      const h = hero.current;
      h.pop = h.pop.filter((p) => time - p.t < 450);
      for (const p of h.pop) {
        const k = (time - p.t) / 450;
        ctx.fillStyle = `rgba(255,255,255,${1 - k})`;
        ctx.beginPath();
        ctx.arc(p.x * T + T / 2, p.y * T + T / 2 - k * 14, 6 + k * 10, 0, Math.PI * 2);
        ctx.fill();
      }
      const bob = h.dead ? 0 : Math.sin(time / 220) * 1.5;
      ctx.save();
      if (h.dead) ctx.globalAlpha = 0.55;
      drawSprite(ctx, NINJA, h.x * T + h.shake, h.y * T + bob, T, h.flip);
      ctx.restore();
      if (h.dead) {
        ctx.fillStyle = "rgba(239,68,68,0.28)";
        ctx.fillRect(h.x * T, h.y * T, T, T);
      }
      if (h.bubble) {
        const text = h.bubble.slice(0, 24);
        ctx.font = "bold 14px ui-monospace, monospace";
        const w = ctx.measureText(text).width + 16;
        const bx = Math.min(Math.max(h.x * T + T / 2 - w / 2, 2), W * T - w - 2);
        const by = Math.max(h.y * T - 30, 2);
        ctx.fillStyle = "#fff";
        ctx.fillRect(bx, by, w, 24);
        ctx.strokeStyle = "#1f2937";
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, w, 24);
        ctx.fillStyle = "#1f2937";
        ctx.fillText(text, bx + 8, by + 17);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [map, biome, W, H]);

  return (
    <canvas
      ref={canvasRef}
      width={W * T}
      height={H * T}
      aria-label="Game board"
      className="block w-full h-auto rounded-xl border-4 border-black/20 shadow-xl"
      style={{ imageRendering: "pixelated", maxWidth: W * T * 1.1 }}
    />
  );
}
