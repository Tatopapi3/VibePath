"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MONSTERS, NINJA, drawSprite } from "./sprites";
import type { Biome, DuelCfg, DuelResult, DuelSnapshot, DuelStep } from "@/lib/play/duel";

const W = 640;
const H = 320;
const STEP_MS = 650;

function initialSnapshot(cfg: DuelCfg): DuelSnapshot {
  return {
    hero: { hp: cfg.hero.hp, maxHp: cfg.hero.hp, potions: cfg.hero.potions ?? 0, energy: cfg.hero.energy ?? 0 },
    enemies: cfg.enemies.map((e, i) => ({ id: i, name: e.name, sprite: e.sprite, hp: e.hp, maxHp: e.hp })),
  };
}

const enemyPos = (i: number, n: number) => {
  if (n === 1) return { x: 440, y: 120 };
  const xs = [330, 430, 530];
  const ys = [140, 100, 150];
  return { x: xs[i % 3], y: ys[i % 3] };
};

function bar(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, hp: number, max: number, color: string) {
  ctx.fillStyle = "rgba(10,14,30,0.55)";
  ctx.fillRect(x - 1, y - 1, w + 2, 9);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, Math.max(0, Math.round((w * hp) / max)), 7);
}

function text(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, color: string, size = 18) {
  ctx.font = `800 ${size}px ui-monospace, monospace`;
  ctx.textAlign = "center";
  ctx.lineWidth = 4;
  ctx.strokeStyle = "rgba(10,14,30,0.85)";
  ctx.strokeText(s, x, y);
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

const BG: Record<Biome, { sky: [string, string]; ground: [string, string]; speck: string }> = {
  snow: { sky: ["#27325e", "#5c74b5"], ground: ["#dbe8f7", "#bcd0ea"], speck: "rgba(255,255,255,0.8)" },
  forest: { sky: ["#0f2a1e", "#2f7a4d"], ground: ["#92d17c", "#6fb35c"], speck: "rgba(190,255,170,0.6)" },
  cave: { sky: ["#150d2b", "#3a2766"], ground: ["#6a6896", "#45446f"], speck: "rgba(200,170,255,0.7)" },
};

function scenery(ctx: CanvasRenderingContext2D, biome: Biome) {
  const horizon = Math.round(H * 0.55);
  if (biome === "forest") {
    for (let i = 0; i < 9; i++) {
      const x = i * 80 - 10 + (i % 2) * 18;
      const h = 70 + (i % 3) * 22;
      ctx.fillStyle = i % 2 ? "#14402a" : "#0f3321";
      ctx.beginPath();
      ctx.moveTo(x, horizon + 4);
      ctx.lineTo(x + 36, horizon + 4 - h);
      ctx.lineTo(x + 72, horizon + 4);
      ctx.fill();
    }
  } else if (biome === "cave") {
    ctx.fillStyle = "#0c0820";
    for (let i = 0; i < 10; i++) {
      const x = i * 68 + (i % 3) * 9;
      const h = 34 + (i % 4) * 16;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 40, 0);
      ctx.lineTo(x + 20, h);
      ctx.fill();
    }
    for (let i = 0; i < 6; i++) {
      const x = 40 + i * 110 + (i % 2) * 30;
      ctx.fillStyle = i % 2 ? "#a78bfa" : "#67e8f9";
      ctx.beginPath();
      ctx.moveTo(x, horizon + 2);
      ctx.lineTo(x + 8, horizon - 26 - (i % 3) * 8);
      ctx.lineTo(x + 16, horizon + 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = "rgba(255,255,255,0.18)";
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 120 - 20, horizon);
      ctx.lineTo(i * 120 + 40, horizon - 60 - (i % 2) * 24);
      ctx.lineTo(i * 120 + 100, horizon);
      ctx.fill();
    }
  }
}

function draw(ctx: CanvasRenderingContext2D, snap: DuelSnapshot, step: DuelStep | null, t: number, biome: Biome) {
  const pal = BG[biome];
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, pal.sky[0]);
  g.addColorStop(0.55, pal.sky[1]);
  g.addColorStop(0.56, pal.ground[0]);
  g.addColorStop(1, pal.ground[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = pal.speck;
  for (let i = 0; i < 18; i++) ctx.fillRect((i * 83) % W, (i * 37) % 120, 3, 3);
  scenery(ctx, biome);
  ctx.fillStyle = "rgba(0,0,0,0.08)";
  ctx.fillRect(0, 232, W, 3);

  const kind = step?.kind ?? "start";
  const p = Math.min(1, t / 600);
  const lunge = Math.sin(Math.PI * p);
  const shake = (amp: number) => (t > 0 && t < 450 ? Math.round(Math.sin(t / 22) * amp) : 0);

  // hero
  let hx = 70;
  const hy = 150;
  let heroAlpha = 1;
  if (kind === "attack") hx += lunge * 150;
  if (kind === "shuriken") hx += lunge * 20;
  if (kind === "enemy-hit" || kind === "enemy-heavy") hx += shake(kind === "enemy-heavy" ? 9 : 4);
  if (kind === "dodge" || kind === "enemy-miss") { hx -= 22 * Math.min(1, t / 150); heroAlpha = 0.55; }
  if (kind === "fizzle") hx += shake(3);
  ctx.globalAlpha = snap.hero.hp <= 0 ? 0.35 : heroAlpha;
  ctx.fillStyle = "rgba(0,0,0,0.12)";
  ctx.fillRect(70, 236, 90, 8);
  drawSprite(ctx, NINJA, hx, hy, 96);
  ctx.globalAlpha = 1;
  if ((kind === "enemy-hit" || kind === "enemy-heavy") && t < 260) {
    ctx.fillStyle = step?.blocked ? "rgba(103,232,249,0.4)" : "rgba(255,60,90,0.35)";
    ctx.fillRect(hx, hy, 96, 96);
  }
  if (kind === "block" || (step?.blocked && (kind === "enemy-hit" || kind === "enemy-heavy"))) {
    ctx.strokeStyle = "rgba(103,232,249,0.9)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(hx + 52, hy + 52, 62, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
  }
  bar(ctx, 60, 128, 100, snap.hero.hp, snap.hero.maxHp, snap.hero.hp / snap.hero.maxHp > 0.5 ? "#34d399" : snap.hero.hp / snap.hero.maxHp > 0.25 ? "#fbbf24" : "#ef4444");
  text(ctx, `${snap.hero.hp}/${snap.hero.maxHp}`, 110, 120, "#fff", 12);

  // enemies
  const n = snap.enemies.length;
  snap.enemies.forEach((e, i) => {
    const pos = enemyPos(i, n);
    const size = e.sprite === "oni" ? 120 : 96;
    let ex = pos.x;
    let ey = pos.y;
    const involved = step?.enemy === e.id;
    if (involved && (kind === "enemy-hit" || kind === "enemy-heavy" || kind === "enemy-miss")) ex -= lunge * (kind === "enemy-heavy" ? 160 : 110);
    if (involved && (kind === "attack" || kind === "shuriken" || kind === "dodge" || kind === "poison-tick")) ex += shake(5);
    if (involved && kind === "spawn") ex += (1 - Math.min(1, t / 450)) * 200;
    if (e.sprite === "oni") ey -= 20;
    ctx.globalAlpha = e.hp <= 0 ? 0.2 : 1;
    ctx.fillStyle = "rgba(0,0,0,0.12)";
    ctx.fillRect(pos.x, 236, size, 8);
    drawSprite(ctx, MONSTERS[e.sprite], ex, ey, size, true);
    ctx.globalAlpha = 1;
    if ((e.poison ?? 0) > 0 && e.hp > 0) {
      ctx.fillStyle = "rgba(74,222,128,0.28)";
      ctx.fillRect(ex, ey, size, size);
      ctx.fillStyle = "#4ade80";
      for (let i = 0; i < 3; i++) ctx.fillRect(ex + 14 + i * 28, ey + size - 10 - ((t / 40 + i * 9) % 22), 5, 5);
    }
    if (involved && kind === "parry" && t < 500) {
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(ex + 20, ey + 20); ctx.lineTo(ex + size - 20, ey + size - 20);
      ctx.moveTo(ex + size - 20, ey + 20); ctx.lineTo(ex + 20, ey + size - 20);
      ctx.stroke();
    }
    if (involved && (kind === "attack" || kind === "shuriken" || kind === "dodge") && t > 200 && t < 420) {
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.fillRect(ex, ey, size, size);
    }
    if (e.hp > 0) {
      bar(ctx, pos.x + 4, ey - 14, size - 8, e.hp, e.maxHp, "#ef4444");
      if (n > 1) text(ctx, `${e.hp}`, pos.x + size / 2, ey - 20, "#fff", 12);
    }
    // wind-up warning
    if (step?.charging && step.enemy === e.id && e.hp > 0 && (kind === "attack" || kind === "shuriken" || kind === "heal" || kind === "fizzle" || kind === "dodge")) text(ctx, "!!", pos.x + size / 2, ey - 28, "#fbbf24", 22);
    // floaters
    if (step?.enemy === e.id && kind === "poison-tick" && step.amount) text(ctx, `-${step.amount}`, pos.x + size / 2, ey + 20 - (t / 700) * 30, "#4ade80", 22);
    if (step?.enemy === e.id && kind === "poison") text(ctx, "poisoned!", pos.x + size / 2, ey + 20 - (t / 700) * 26, "#4ade80", 16);
    if (step?.enemy === e.id && kind === "parry") text(ctx, "parried!", pos.x + size / 2, ey + 20 - (t / 700) * 26, "#fff", 18);
    if (step?.amount && step.enemy === e.id && t > 150 && (kind === "attack" || kind === "shuriken" || kind === "dodge")) {
      text(ctx, `-${step.amount}`, pos.x + size / 2, ey + 20 - ((t - 150) / 600) * 36, kind === "shuriken" ? "#a78bfa" : "#fff", 22);
    }
  });

  // shuriken in flight
  if (kind === "shuriken" && step?.enemy != null && t < 500) {
    const target = enemyPos(step.enemy, n);
    const k = Math.min(1, t / 400);
    const x = 150 + (target.x + 40 - 150) * k;
    const y = 185 + (target.y + 50 - 185) * k;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(t / 30);
    ctx.fillStyle = "#c4b5fd";
    ctx.fillRect(-9, -3, 18, 6);
    ctx.fillRect(-3, -9, 6, 18);
    ctx.restore();
  }

  // hero floaters
  if (kind === "heal" && step?.amount != null && t > 100) text(ctx, `+${step.amount}`, 110, 110 - ((t - 100) / 600) * 30, "#34d399", 22);
  if ((kind === "enemy-hit" || kind === "enemy-heavy") && step?.amount) text(ctx, `-${step.amount}`, 110, 110 - (t / 700) * 30, kind === "enemy-heavy" ? "#fb7185" : "#fca5a5", kind === "enemy-heavy" ? 28 : 22);
  if (kind === "enemy-miss") text(ctx, "dodged!", 110, 106 - (t / 700) * 24, "#67e8f9", 18);
  if (kind === "fizzle") text(ctx, "?", 110, 108 - (t / 700) * 20, "#fbbf24", 24);
  if (kind === "block") text(ctx, "guard!", 110, 106 - (t / 700) * 20, "#67e8f9", 18);
  if (kind === "spawn" && step) text(ctx, step.text, W / 2, 40, "#fde047", 20);
  if (kind === "heal" && t < 500) {
    ctx.fillStyle = "#34d399";
    for (let i = 0; i < 6; i++) ctx.fillRect(80 + ((i * 37) % 60), 170 - ((t / 500) * 50 + i * 9), 4, 4);
  }

  if (kind === "end" && step) {
    ctx.fillStyle = "rgba(8,12,28,0.55)";
    ctx.fillRect(0, 110, W, 90);
    text(ctx, step.text, W / 2, 165, snap.hero.hp > 0 && snap.enemies.every((e) => e.hp <= 0) ? "#fde047" : "#fca5a5", 34);
  }
}

export default function DuelBoard({
  cfg,
  result,
  runId,
  onFinished,
}: {
  cfg: DuelCfg;
  result: DuelResult | null;
  runId: number;
  onFinished: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const finishedRef = useRef(onFinished);
  useEffect(() => { finishedRef.current = onFinished; });

  const steps = result?.steps ?? [];
  const step = steps[idx] ?? null;
  const snap = step ?? initialSnapshot(cfg);

  // advance through the recorded fight
  useEffect(() => {
    if (!result || runId === 0) return;
    let i = 0;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    const kickoff = setTimeout(() => { if (!cancelled) { setIdx(0); setPlaying(true); } }, 0);
    const tick = () => {
      if (cancelled) return;
      if (i >= result.steps.length - 1) { setPlaying(false); finishedRef.current(); return; }
      i++;
      setIdx(i);
      timer = setTimeout(tick, i === result.steps.length - 1 ? 900 : STEP_MS);
    };
    timer = setTimeout(tick, 500);
    return () => { cancelled = true; clearTimeout(timer); clearTimeout(kickoff); };
  }, [runId, result]);

  // animate the current step
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.imageSmoothingEnabled = false;
    const started = performance.now();
    let raf = 0;
    const loop = (now: number) => {
      const t = now - started;
      draw(ctx, snap, step, t, cfg.biome ?? "snow");
      if (t < 1100) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [snap, step, cfg.biome]);

  const skip = useCallback(() => { setIdx(Math.max(0, steps.length - 1)); }, [steps.length]);

  return (
    <div>
      <div className="relative rounded-2xl overflow-hidden border border-black/10 dark:border-white/10 bg-slate-900">
        <canvas ref={canvasRef} width={W} height={H} className="w-full h-auto block" style={{ imageRendering: "pixelated" }} role="img" aria-label="Battle arena" />
        <div className="absolute left-2 bottom-2 flex gap-1.5 text-[11px] font-black">
          <span className="px-2 py-1 rounded-lg bg-black/55 text-emerald-300" title="Potions">🧪 {snap.hero.potions}</span>
          <span className="px-2 py-1 rounded-lg bg-black/55 text-violet-300" title="Energy (shuriken costs 2)">⚡ {snap.hero.energy}</span>
        </div>
        {playing && steps.length > 2 && (
          <button onClick={skip} className="absolute right-2 bottom-2 px-2 py-1 rounded-lg bg-black/55 text-[11px] font-bold text-white hover:bg-black/75">Skip ⏭</button>
        )}
      </div>
      <div className="mt-2 rounded-xl border border-black/10 dark:border-white/10 bg-gray-50 dark:bg-gray-900/50 p-3 h-24 overflow-auto text-[12px] font-mono leading-relaxed text-gray-600 dark:text-gray-300" aria-live="polite">
        {steps.length === 0 ? <span className="text-gray-400">Press Run to start the fight.</span> : steps.slice(0, idx + 1).map((s, i) => <div key={i} className={i === idx ? "text-gray-900 dark:text-white font-bold" : ""}>{s.text}</div>)}
      </div>
    </div>
  );
}
