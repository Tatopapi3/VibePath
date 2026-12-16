// Gem Dash: the game students build in the Game Forge. The game loop is pure and deterministic;
// every rule (scoring, collisions, speed, lives, spawning, combos, the high-score table) is a hook the student's own function can replace.

export const COLS = 6;
export const ROWS = 10;
export const HERO_ROW = 8;
export const SPAWN_EVERY = 0.9; // seconds
export const START_LIVES = 3;
export const TOP_N = 5; // size of the high-score table
export const MAX_COMBO = 4;

export interface GameHooks {
  gemPoints: (kind: string) => unknown;
  isHit: (px: number, py: number, ix: number, iy: number) => unknown;
  fallSpeed: (score: number) => unknown;
  livesAfter: (lives: number, kind: string) => unknown;
  nextItem: (tick: number) => unknown;
  spawnColumn: (tick: number) => unknown;
  comboMultiplier: (streak: number) => unknown;
  addScore: (table: number[], score: number) => unknown;
}

export type HookName = keyof GameHooks;
export const HOOK_NAMES: HookName[] = ["gemPoints", "isHit", "fallSpeed", "livesAfter", "nextItem", "spawnColumn", "comboMultiplier", "addScore"];

/** The reference rules the game ships with. A piece the student hasn't written yet uses these. */
export const REFERENCE_HOOKS: GameHooks = {
  gemPoints: (kind) => (kind === "gem" ? 10 : kind === "ruby" ? 50 : 0),
  isHit: (px, py, ix, iy) => Math.abs(px - ix) < 1 && Math.abs(py - iy) < 1,
  fallSpeed: (score) => Math.min(2 + Math.floor(score / 50), 8),
  livesAfter: (lives, kind) => (kind === "bomb" ? Math.max(lives - 1, 0) : lives),
  nextItem: (tick) => (tick % 7 === 0 ? "bomb" : tick % 5 === 0 ? "ruby" : "gem"),
  spawnColumn: (tick) => (tick * 5) % 6,
  comboMultiplier: (streak) => Math.min(1 + Math.floor(streak / 3), MAX_COMBO),
  addScore: (table, score) => [...table, score].sort((a, b) => b - a).slice(0, TOP_N),
};

export interface Item { id: number; kind: "gem" | "ruby" | "bomb"; col: number; y: number }
export interface GameEvent { type: "catch" | "bomb" | "miss" | "hookError"; text: string; col: number; at: number }

export interface GameState {
  items: Item[];
  heroCol: number;
  score: number;
  lives: number;
  tick: number;
  speed: number;
  time: number;
  nextSpawnAt: number;
  over: boolean;
  nextId: number;
  events: GameEvent[];
  caught: number;
  /** Good items caught in a row (a bomb or a missed gem resets it). */
  streak: number;
  /** The multiplier the last catch used. */
  multiplier: number;
}

export const newGame = (): GameState => ({ items: [], heroCol: 2, score: 0, lives: START_LIVES, tick: 0, speed: 2, time: 0, nextSpawnAt: 0.4, over: false, nextId: 1, events: [], caught: 0, streak: 0, multiplier: 1 });

const KINDS = ["gem", "ruby", "bomb"] as const;

/** Calls the student's function; if it throws or returns nonsense, falls back to the reference rule. */
function safe<K extends HookName>(hooks: GameHooks, name: K, state: GameState, ...args: Parameters<GameHooks[K]>): unknown {
  try {
    const out = (hooks[name] as (...a: unknown[]) => unknown)(...args);
    if (out === undefined || out === null) throw new Error(`${name} returned nothing`);
    return out;
  } catch (err) {
    state.events.push({ type: "hookError", text: `${name}: ${err instanceof Error ? err.message : String(err)}`, col: 0, at: state.time });
    return (REFERENCE_HOOKS[name] as (...a: unknown[]) => unknown)(...args);
  }
}

const num = (v: unknown, fallback: number) => (typeof v === "number" && Number.isFinite(v) ? v : fallback);

export function update(s: GameState, dt: number, hooks: GameHooks, move: -1 | 0 | 1 = 0): void {
  if (s.over) return;
  s.time += dt;
  s.events = [];
  if (move) s.heroCol = Math.max(0, Math.min(COLS - 1, s.heroCol + move));

  s.speed = Math.max(0.5, Math.min(12, num(safe(hooks, "fallSpeed", s, s.score), 2)));
  for (const it of s.items) it.y += s.speed * dt;

  while (s.time >= s.nextSpawnAt) {
    s.nextSpawnAt += SPAWN_EVERY;
    s.tick += 1;
    const rawKind = safe(hooks, "nextItem", s, s.tick);
    const kind = (KINDS as readonly string[]).includes(String(rawKind)) ? (String(rawKind) as Item["kind"]) : "gem";
    const rawCol = num(safe(hooks, "spawnColumn", s, s.tick), s.tick % COLS);
    s.items.push({ id: s.nextId++, kind, col: ((Math.round(rawCol) % COLS) + COLS) % COLS, y: -1 });
  }

  const remaining: Item[] = [];
  for (const it of s.items) {
    const hit = safe(hooks, "isHit", s, s.heroCol, HERO_ROW, it.col, it.y);
    if (hit === true || hit === 1) {
      const pts = Math.round(num(safe(hooks, "gemPoints", s, it.kind), 0));
      const before = s.lives;
      s.lives = Math.max(0, Math.min(9, Math.round(num(safe(hooks, "livesAfter", s, s.lives, it.kind), before))));
      if (it.kind === "bomb" || s.lives < before) {
        s.score = Math.max(0, s.score + pts);
        s.streak = 0;
        s.multiplier = 1;
        s.events.push({ type: "bomb", text: "Boom!", col: it.col, at: s.time });
      } else {
        // the combo rule decides how much a streak of good catches is worth (clamped so a typo can't break the game)
        const mult = Math.max(1, Math.min(10, Math.round(num(safe(hooks, "comboMultiplier", s, s.streak), 1))));
        s.multiplier = mult;
        s.streak += 1;
        s.score = Math.max(0, s.score + pts * mult);
        s.caught += 1;
        s.events.push({ type: "catch", text: pts > 0 ? (mult > 1 ? `+${pts * mult} ×${mult}` : `+${pts}`) : "0", col: it.col, at: s.time });
      }
      if (s.lives <= 0) s.over = true;
    } else if (it.y > ROWS) {
      // fell off the bottom: just gone, but a missed gem breaks the streak
      if (it.kind !== "bomb") {
        if (s.streak >= 3) s.events.push({ type: "miss", text: "Combo lost", col: it.col, at: s.time });
        s.streak = 0;
        s.multiplier = 1;
      }
    } else remaining.push(it);
  }
  s.items = remaining;
}

/** A simple autopilot so the finished game can play itself. Returns -1, 0 or 1. */
export function botMove(s: GameState): -1 | 0 | 1 {
  const danger = (col: number) => s.items.some((i) => i.kind === "bomb" && i.col === col && i.y > 3 && i.y < HERO_ROW + 0.8);
  const goods = s.items.filter((i) => i.kind !== "bomb" && i.y < HERO_ROW - 0.2).sort((a, b) => b.y - a.y);
  const target = goods.find((g) => !danger(g.col)) ?? null;
  if (danger(s.heroCol)) {
    for (const d of [1, -1] as const) { const c = s.heroCol + d; if (c >= 0 && c < COLS && !danger(c)) return d; }
  }
  if (!target) return 0;
  const dist = target.col - s.heroCol;
  const need = Math.abs(dist) / 6; // columns per second the bot can move
  if (dist !== 0 && (HERO_ROW - target.y) / Math.max(s.speed, 0.1) > need * 0.5) return dist > 0 ? 1 : -1;
  return 0;
}

const isScoreList = (v: unknown): v is number[] => Array.isArray(v) && v.length <= TOP_N && v.every((x) => typeof x === "number" && Number.isFinite(x));

/**
 * Adds a finished game's score to the saved top-5 table using the student's rule. If their function crashes or
 * returns something that isn't a list of up to five numbers, the built-in rule is used and `error` says why.
 */
export function recordScore(hooks: GameHooks, table: number[], score: number): { table: number[]; error?: string } {
  const copy = [...table];
  try {
    const out = hooks.addScore(copy, score);
    if (!isScoreList(out)) throw new Error(`addScore must return a list of at most ${TOP_N} numbers`);
    return { table: out };
  } catch (err) {
    return { table: REFERENCE_HOOKS.addScore([...table], score) as number[], error: `addScore: ${err instanceof Error ? err.message : String(err)}` };
  }
}
