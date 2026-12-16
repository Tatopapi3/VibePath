/* eslint-disable @typescript-eslint/no-explicit-any */
// Headless Game Lab runner for tests: real engine + a fake canvas that fingerprints every frame.
import { labEngine } from "@/lib/play/labengine";
import { LAB_HEIGHT, LAB_WIDTH } from "@/lib/play/labapi";
import { SPRITE_TABLE } from "@/lib/play/labsprites";

export type KeyEvent = { frame: number; key: string; down: boolean };

/** Deterministic pseudo-random key presses so every game gets exercised the same way in JS and Python. */
export function autoScript(frames: number, seed = 1): KeyEvent[] {
  let s = seed >>> 0;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const keys = ["left", "right", "up", "down", "space", "left", "right", "space"];
  const out: KeyEvent[] = [];
  let held: string | null = null;
  for (let f = 3; f < frames; f += 4 + Math.floor(rnd() * 14)) {
    if (held) out.push({ frame: f, key: held, down: false });
    held = keys[Math.floor(rnd() * keys.length)];
    out.push({ frame: f, key: held, down: true });
    if (rnd() < 0.3) { out.push({ frame: f + 1, key: held, down: false }); out.push({ frame: f + 2, key: held, down: true }); }
  }
  return out;
}

export interface LabRun {
  errors: { message: string; line: number | null }[];
  logs: string[];
  sounds: number;
  drawCalls: number;
  frameHashes: number[];
  score: number;
  lives: number;
  over: boolean;
  won: boolean;
  bestPosted: number;
  restarts: number;
}

export function fakeCtx(onOp: (name: string, args: any[]) => void) {
  const ctx: any = { fillStyle: "", strokeStyle: "", lineWidth: 1, font: "", textAlign: "left", textBaseline: "top" };
  for (const n of ["fillRect", "beginPath", "arc", "fill", "moveTo", "lineTo", "stroke", "fillText", "strokeRect", "save", "restore"]) {
    ctx[n] = (...a: any[]) => onOp(n, [ctx.fillStyle, ...a]);
  }
  return ctx;
}

export function runJsGame(code: string, opts: { frames?: number; script?: KeyEvent[] | "auto" | "none"; mouse?: boolean } = {}): LabRun {
  const frames = opts.frames ?? 600;
  const script = opts.script === "none" ? [] : opts.script === undefined || opts.script === "auto" ? autoScript(frames) : opts.script;
  const run: LabRun = { errors: [], logs: [], sounds: 0, drawCalls: 0, frameHashes: [], score: 0, lives: 0, over: false, won: false, bestPosted: 0, restarts: 0 };
  let h = 0;
  const ctx = fakeCtx((name, args) => {
    run.drawCalls++;
    const sig = name + JSON.stringify(args.map((a) => (typeof a === "number" ? Math.round(a) : a)));
    for (let i = 0; i < sig.length; i++) h = (h * 31 + sig.charCodeAt(i)) | 0;
  });
  // deterministic Math.random for the duration of the run
  const realRandom = Math.random;
  let seed = 12345;
  Math.random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  try {
    const engine = labEngine({
      ctx, width: LAB_WIDTH, height: LAB_HEIGHT, sprites: SPRITE_TABLE, best: 0,
      onRestart: () => { run.restarts++; },
      post: (m: any) => {
        if (m.type === "error") run.errors.push({ message: m.message, line: m.line });
        else if (m.type === "log") run.logs.push(m.text);
        else if (m.type === "sound") run.sounds++;
        else if (m.type === "best") run.bestPosted = m.value;
      },
    });
    if (!engine.loadJs(code)) return run;
    engine.start();
    for (let f = 0; f < frames && !engine.isCrashed(); f++) {
      for (const ev of script) if (ev.frame === f) engine.input({ kind: "key", key: ev.key, down: ev.down });
      if (opts.mouse !== false && f % 17 === 0) engine.input({ kind: "mouse", x: (f * 7) % LAB_WIDTH, y: (f * 3) % LAB_HEIGHT });
      h = 0;
      engine.step();
      run.frameHashes.push(h);
    }
    run.score = engine.game.score; run.lives = engine.game.lives; run.over = engine.game.over; run.won = engine.game.won;
  } finally {
    Math.random = realRandom;
  }
  return run;
}
