// Duel Arena engine. The student writes the decision function; this engine runs the fight.
// The engine is a JS source string so the exact same rules run in a Web Worker (JavaScript),
// in the browser main thread next to Pyodide (Python), and in vitest.

export type DuelAction = "attack" | "heal" | "dodge" | "shuriken";
export const HERO_ATTACK = 6;
export const HERO_SHURIKEN = 14;
export const HERO_HEAL = 15;
export const SHURIKEN_COST = 2;
export const TARGET_ATTACK = 8;
export const HEAVY_MULTIPLIER = 3;
/** A dodge also lets Kai counter for a little damage. */
export const DODGE_COUNTER = 3;

export interface DuelEnemyCfg {
  name: string;
  sprite: "slime" | "wolf" | "golem" | "oni";
  hp: number;
  atk: number;
  /** Every Nth turn this enemy winds up (charging) and hits for 3x. 0 = never. */
  period?: number;
}

export interface DuelCfg {
  /** "action": enemies fight one at a time and you write choose_action(hero, enemy).
   *  "target": all enemies hit you at once and you write pick_target(enemies). */
  mode: "action" | "target";
  hero: { hp: number; potions?: number; energy?: number };
  enemies: DuelEnemyCfg[];
  maxTurns: number;
}

export interface DuelSnapshot {
  hero: { hp: number; maxHp: number; potions: number; energy: number };
  enemies: { id: number; name: string; sprite: DuelEnemyCfg["sprite"]; hp: number; maxHp: number }[];
}

export interface DuelStep extends DuelSnapshot {
  kind: "start" | "attack" | "shuriken" | "heal" | "dodge" | "fizzle" | "enemy-hit" | "enemy-heavy" | "enemy-miss" | "end";
  text: string;
  /** Enemy id involved (target of the hero, or the attacker). */
  enemy?: number;
  amount?: number;
  /** True when this enemy is winding up a heavy hit during this turn. */
  charging?: boolean;
}

export interface DuelResult {
  outcome: "win" | "lose" | "timeout" | "error";
  turns: number;
  heroHp: number;
  heroMaxHp: number;
  steps: DuelStep[];
  error: string | null;
}

export const DUEL_ENGINE_SRC = `
async function simulate(cfg, decide, camel) {
  var HA = ${HERO_ATTACK}, HS = ${HERO_SHURIKEN}, HH = ${HERO_HEAL}, COST = ${SHURIKEN_COST}, TA = ${TARGET_ATTACK}, HEAVY = ${HEAVY_MULTIPLIER}, COUNTER = ${DODGE_COUNTER};
  var key = function (s) { return camel ? s.replace(/_([a-z])/g, function (m, c) { return c.toUpperCase(); }) : s; };
  var hero = { hp: cfg.hero.hp, maxHp: cfg.hero.hp, potions: cfg.hero.potions || 0, energy: cfg.hero.energy || 0 };
  var enemies = cfg.enemies.map(function (e, i) {
    return { id: i, name: e.name, sprite: e.sprite, hp: e.hp, maxHp: e.hp, atk: e.atk, period: e.period || 0, t: 0 };
  });
  var steps = [];
  var snap = function () {
    return {
      hero: { hp: hero.hp, maxHp: hero.maxHp, potions: hero.potions, energy: hero.energy },
      enemies: enemies.map(function (e) { return { id: e.id, name: e.name, sprite: e.sprite, hp: e.hp, maxHp: e.maxHp }; })
    };
  };
  var push = function (kind, text, extra) {
    var s = snap(); s.kind = kind; s.text = text;
    if (extra) for (var k in extra) s[k] = extra[k];
    steps.push(s);
  };
  var heroView = function () {
    var v = {}; v.hp = hero.hp; v[key("max_hp")] = hero.maxHp; v.potions = hero.potions; v.energy = hero.energy; return v;
  };
  var charging = function (e) { return e.period > 0 && ((e.t + 1) % e.period === 0); };
  var enemyView = function (e) {
    var v = {}; v.name = e.name; v.hp = e.hp; v[key("max_hp")] = e.maxHp; v.charging = charging(e); return v;
  };
  var alive = function () { return enemies.filter(function (e) { return e.hp > 0; }); };
  var finish = function (outcome, turns, error) {
    push("end", outcome === "win" ? "Victory!" : outcome === "lose" ? "Kai is down..." : outcome === "timeout" ? "The fight drags on and Kai gives up." : "Your code hit an error.");
    return { outcome: outcome, turns: turns, heroHp: Math.max(0, hero.hp), heroMaxHp: hero.maxHp, steps: steps, error: error || null };
  };

  push("start", cfg.mode === "target" ? "A pack attacks! Choose who to hit." : enemies[0].name + " blocks the way!");
  var turn = 0;
  while (true) {
    if (!alive().length) return finish("win", turn);
    if (hero.hp <= 0) return finish("lose", turn);
    if (turn >= cfg.maxTurns) return finish("timeout", turn);

    if (cfg.mode === "target") {
      var living = alive();
      var pick;
      try { pick = await decide(living.map(enemyView)); } catch (err) { return finish("error", turn, String((err && err.message) || err)); }
      var idx = typeof pick === "number" ? pick : Number(pick);
      if (!Number.isInteger(idx) || idx < 0 || idx >= living.length) {
        push("fizzle", "Kai swings at nothing (pick_target must return a number from 0 to " + (living.length - 1) + ").");
      } else {
        var tgt = living[idx];
        tgt.hp = Math.max(0, tgt.hp - TA);
        push("attack", "Kai hits " + tgt.name + " for " + TA + ".", { enemy: tgt.id, amount: TA });
      }
      alive().forEach(function (e) {
        hero.hp = Math.max(0, hero.hp - e.atk);
        push("enemy-hit", e.name + " hits Kai for " + e.atk + ".", { enemy: e.id, amount: e.atk });
      });
      turn++;
      continue;
    }

    var cur = alive()[0];
    var action;
    try { action = await decide(heroView(), enemyView(cur)); } catch (err2) { return finish("error", turn, String((err2 && err2.message) || err2)); }
    action = typeof action === "string" ? action.trim().toLowerCase() : "";
    var dodging = false;
    var windUp = charging(cur);
    if (action === "attack") {
      cur.hp = Math.max(0, cur.hp - HA);
      push("attack", "Kai slashes " + cur.name + " for " + HA + ".", { enemy: cur.id, amount: HA, charging: windUp });
    } else if (action === "shuriken") {
      if (hero.energy >= COST) {
        hero.energy -= COST;
        cur.hp = Math.max(0, cur.hp - HS);
        push("shuriken", "Kai throws a shuriken for " + HS + "!", { enemy: cur.id, amount: HS, charging: windUp });
      } else push("fizzle", "Not enough energy for a shuriken (needs " + COST + ").", { charging: windUp });
    } else if (action === "heal") {
      if (hero.potions > 0) {
        hero.potions -= 1;
        var before = hero.hp;
        hero.hp = Math.min(hero.maxHp, hero.hp + HH);
        push("heal", "Kai drinks a potion (+" + (hero.hp - before) + " HP).", { amount: hero.hp - before, charging: windUp });
      } else push("fizzle", "No potions left!", { charging: windUp });
    } else if (action === "dodge") {
      dodging = true;
      cur.hp = Math.max(0, cur.hp - COUNTER);
      push("dodge", "Kai sidesteps and counters for " + COUNTER + ".", { enemy: cur.id, amount: COUNTER, charging: windUp });
    } else {
      push("fizzle", "Kai doesn't know the move \\"" + action + "\\". Return attack, heal, dodge or shuriken.", { charging: windUp });
    }
    if (cur.hp > 0) {
      var dmg = windUp ? cur.atk * HEAVY : cur.atk;
      if (dodging) push("enemy-miss", cur.name + (windUp ? "'s big hit" : " attacks") + " but Kai dodges it!", { enemy: cur.id });
      else {
        hero.hp = Math.max(0, hero.hp - dmg);
        push(windUp ? "enemy-heavy" : "enemy-hit", cur.name + (windUp ? " smashes Kai for " : " hits Kai for ") + dmg + ".", { enemy: cur.id, amount: dmg });
      }
      cur.t++;
    }
    hero.energy = Math.min(5, hero.energy + 1);
    turn++;
  }
}
return simulate;
`;

/** Compiles the engine into a callable (used by the Python path, the worker and tests). */
export function loadDuelEngine(): (cfg: DuelCfg, decide: (...a: unknown[]) => unknown, camel: boolean) => Promise<DuelResult> {
  return new Function(DUEL_ENGINE_SRC)() as never;
}

/** JSON is almost valid Python; this fixes true/false/null so state can be passed as a literal. */
export function toPyLiteral(v: unknown): string {
  if (v === true) return "True";
  if (v === false) return "False";
  if (v === null || v === undefined) return "None";
  if (typeof v === "number") return String(v);
  if (typeof v === "string") return JSON.stringify(v);
  if (Array.isArray(v)) return "[" + v.map(toPyLiteral).join(", ") + "]";
  if (typeof v === "object") return "{" + Object.entries(v as Record<string, unknown>).map(([k, x]) => `${JSON.stringify(k)}: ${toPyLiteral(x)}`).join(", ") + "}";
  return "None";
}

/** 1 star for winning, 2 if Kai finishes with enough HP (half by default), 3 if also within the par number of turns. */
export function duelStars(r: DuelResult, par: number, hpStar = 0.5): number {
  if (r.outcome !== "win") return 0;
  return 1 + (r.heroHp >= r.heroMaxHp * hpStar ? 1 : 0) + (r.turns <= par ? 1 : 0);
}

// ── Running student code ────────────────────────────────────────────────

const JS_WORKER_SRC = `
self.onmessage = async (e) => {
  const { engine, code, entry, cfg } = e.data;
  try {
    const simulate = new Function(engine)();
    const src = String(code).replace(/^[ \\t]*export[ \\t]+(?=(default[ \\t]+)?(function|const|let|var|class)\\b)/gm, "");
    const fn = new Function(src + "\\n;return (typeof " + entry + " === 'function') ? " + entry + " : undefined;")();
    if (typeof fn !== "function") { self.postMessage({ error: "Define a function called " + entry + "." }); return; }
    const result = await simulate(cfg, (...a) => fn(...a), true);
    self.postMessage({ result });
  } catch (err) {
    self.postMessage({ error: (err && err.message) || String(err) });
  }
};
`;

const emptyResult = (error: string): DuelResult => ({ outcome: "error", turns: 0, heroHp: 0, heroMaxHp: 1, steps: [], error });

export function runJsDuel(cfg: DuelCfg, code: string, entry: string): Promise<DuelResult> {
  return new Promise((resolve) => {
    let url = "";
    let worker: Worker;
    try {
      url = URL.createObjectURL(new Blob([JS_WORKER_SRC], { type: "text/javascript" }));
      worker = new Worker(url);
    } catch (err) {
      resolve(emptyResult(err instanceof Error ? err.message : String(err)));
      return;
    }
    const done = (r: DuelResult) => { clearTimeout(timer); worker.terminate(); URL.revokeObjectURL(url); resolve(r); };
    const timer = setTimeout(() => done(emptyResult("Your code ran for too long. Check for a loop that never ends.")), 3000);
    worker.onmessage = (ev: MessageEvent<{ result?: DuelResult; error?: string }>) => {
      if (ev.data.result) {
        const r = ev.data.result;
        done(r);
      } else done(emptyResult(ev.data.error ?? "Unknown error"));
    };
    worker.onerror = (ev) => done(emptyResult(ev.message || "Your code has an error."));
    worker.postMessage({ engine: DUEL_ENGINE_SRC, code, entry, cfg });
  });
}

function friendlyPy(raw: string): string {
  const lines = raw.trim().split("\n").filter(Boolean);
  const last = lines[lines.length - 1] ?? raw;
  const lineNo = [...raw.matchAll(/File "<exec>", line (\d+)/g)].pop()?.[1];
  const msg = last.replace(/^(\w+\.)*(\w+Error|Exception|_TooLong):\s*/, (_m, _p, name) => (name === "_TooLong" ? "" : `${name}: `));
  return lineNo && !/ran for too long/.test(msg) ? `Line ${lineNo}: ${msg}` : msg;
}

export async function runPyDuel(cfg: DuelCfg, code: string, entry: string): Promise<DuelResult> {
  const { loadPyodideOnce, PY_GUARD_SRC } = await import("@/lib/practice/runners");
  let py;
  try {
    py = await loadPyodideOnce();
  } catch (err) {
    return emptyResult(err instanceof Error ? err.message : String(err));
  }
  py.setStdout({ batched: () => {} });
  py.setStderr({ batched: () => {} });
  try {
    await py.runPythonAsync(PY_GUARD_SRC);
    await py.runPythonAsync(code);
    const defined = await py.runPythonAsync(`callable(globals().get(${JSON.stringify(entry)}))`);
    if (!defined) return emptyResult(`Define a function called ${entry}.`);
    const simulate = loadDuelEngine();
    const result = await simulate(
      cfg,
      async (...args: unknown[]) => {
        const out = await py.runPythonAsync(`${entry}(${args.map(toPyLiteral).join(", ")})`);
        return out;
      },
      false
    );
    return result;
  } catch (err) {
    return emptyResult(friendlyPy(err instanceof Error ? err.message : String(err)));
  } finally {
    try { await py.runPythonAsync("import sys; sys.settrace(None)"); } catch { /* ignore */ }
  }
}

export function runDuel(lang: "python" | "javascript", cfg: DuelCfg, code: string, entry: string): Promise<DuelResult> {
  return lang === "python" ? runPyDuel(cfg, code, entry) : runJsDuel(cfg, code, entry);
}
