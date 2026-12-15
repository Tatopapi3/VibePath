// Duel Arena engine. The student writes the decision function; this engine runs the fight.
// The engine is a JS source string so the exact same rules run in a Web Worker (JavaScript),
// in the browser main thread next to Pyodide (Python), and in vitest.

export type DuelAction = "attack" | "heal" | "dodge" | "shuriken" | "block" | "poison";
export const HERO_ATTACK = 6;
export const HERO_SHURIKEN = 14;
export const HERO_HEAL = 15;
export const SHURIKEN_COST = 2;
export const POISON_COST = 2;
export const POISON_TURNS = 3;
export const POISON_DAMAGE = 5;
export const TARGET_ATTACK = 8;
export const HEAVY_MULTIPLIER = 3;
/** A dodge also lets Kai counter for a little damage. */
export const DODGE_COUNTER = 3;

export type MonsterKey = "slime" | "wolf" | "golem" | "oni" | "bat" | "treant" | "mushroom" | "crystal" | "dragon";
export type Biome = "snow" | "forest" | "cave";

export interface DuelEnemyCfg {
  name: string;
  sprite: MonsterKey;
  hp: number;
  atk: number;
  /** Every Nth turn this enemy winds up (charging) and hits for 3x. 0 = never. */
  period?: number;
  /** Takes double damage from this move ("attack" or "shuriken"). */
  weak?: "attack" | "shuriken";
  /** Takes half damage from this move ("both" armors attack and shuriken; poison ignores armor). */
  armor?: "attack" | "shuriken" | "both";
  /** Do not expose `charging` to the student's code (they have to count turns instead). */
  hideCharging?: boolean;
}

export interface DuelCfg {
  /** "action": enemies fight one at a time and you write choose_action(hero, enemy).
   *  "target": all enemies hit you at once and you write pick_target(enemies).
   *  "plan": you write battle_plan() once and it returns the whole list of moves. */
  mode: "action" | "target" | "plan";
  biome?: Biome;
  hero: { hp: number; potions?: number; energy?: number };
  enemies: DuelEnemyCfg[];
  maxTurns: number;
  /** The enemy parries (takes no damage from) a move that repeats Kai's previous move. */
  parry?: boolean;
}

export interface DuelSnapshot {
  hero: { hp: number; maxHp: number; potions: number; energy: number };
  enemies: { id: number; name: string; sprite: MonsterKey; hp: number; maxHp: number; poison?: number }[];
}

export interface DuelStep extends DuelSnapshot {
  kind: "start" | "spawn" | "attack" | "shuriken" | "heal" | "dodge" | "block" | "poison" | "poison-tick" | "parry" | "fizzle" | "enemy-hit" | "enemy-heavy" | "enemy-miss" | "end";
  text: string;
  /** Enemy id involved (target of the hero, or the attacker). */
  enemy?: number;
  amount?: number;
  /** True when this enemy is winding up a heavy hit during this turn. */
  charging?: boolean;
  /** True when Kai's block halved the hit he took. */
  blocked?: boolean;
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
  var PCOST = ${POISON_COST}, PTURNS = ${POISON_TURNS}, PDMG = ${POISON_DAMAGE};
  var key = function (s) { return camel ? s.replace(/_([a-z])/g, function (m, c) { return c.toUpperCase(); }) : s; };
  var hero = { hp: cfg.hero.hp, maxHp: cfg.hero.hp, potions: cfg.hero.potions || 0, energy: cfg.hero.energy || 0 };
  var enemies = cfg.enemies.map(function (e, i) {
    return { id: i, name: e.name, sprite: e.sprite, hp: e.hp, maxHp: e.hp, atk: e.atk, period: e.period || 0, t: 0, weak: e.weak || "", armor: e.armor || "", hide: !!e.hideCharging, poison: 0 };
  });
  var steps = [];
  var focus = 0;
  var lastAction = "";
  var shown = function () { return cfg.mode === "target" ? enemies : [enemies[focus]]; };
  var snap = function () {
    return {
      hero: { hp: hero.hp, maxHp: hero.maxHp, potions: hero.potions, energy: hero.energy },
      enemies: shown().map(function (e) { return { id: e.id, name: e.name, sprite: e.sprite, hp: e.hp, maxHp: e.maxHp, poison: e.poison }; })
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
    var v = {}; v.name = e.name; v.hp = e.hp; v[key("max_hp")] = e.maxHp; v.atk = e.atk; v.poisoned = e.poison; v.charging = e.hide ? false : charging(e); return v;
  };
  var alive = function () { return enemies.filter(function (e) { return e.hp > 0; }); };
  var finish = function (outcome, turns, error, msg) {
    push("end", msg || (outcome === "win" ? "Victory!" : outcome === "lose" ? "Kai is down..." : outcome === "timeout" ? "The fight drags on and Kai gives up." : "Your code hit an error."));
    return { outcome: outcome, turns: turns, heroHp: Math.max(0, hero.hp), heroMaxHp: hero.maxHp, steps: steps, error: error || null };
  };

  push("start", cfg.mode === "target" ? "A pack attacks! Choose who to hit." : enemies[0].name + " blocks the way!");

  var plan = null;
  if (cfg.mode === "plan") {
    try { plan = await decide(); } catch (e0) { return finish("error", 0, String((e0 && e0.message) || e0)); }
    if (!Array.isArray(plan)) return finish("error", 0, "The battle plan must be a list of moves, like [\\"attack\\", \\"dodge\\"].");
    if (!plan.length) return finish("error", 0, "Your plan is empty. Add some moves to the list.");
    plan = plan.slice(0, 60);
  }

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
    if (cur.id !== focus) { focus = cur.id; push("spawn", cur.name + " appears!", { enemy: cur.id }); }
    var action;
    if (plan) {
      if (turn >= plan.length) return finish("timeout", turn, null, "The plan ran out before the fight was over. Make it longer.");
      action = plan[turn];
    } else {
      try { action = await decide(heroView(), enemyView(cur)); } catch (err2) { return finish("error", turn, String((err2 && err2.message) || err2)); }
    }
    action = typeof action === "string" ? action.trim().toLowerCase() : "";
    var dodging = false, blocking = false;
    var windUp = charging(cur);
    var repeated = !!cfg.parry && action === lastAction && (action === "attack" || action === "shuriken");
    var strike = function (kind, base) {
      var d = base, note = "";
      if (cur.weak === kind) { d = base * 2; note = " (weak spot!)"; }
      else if (cur.armor === kind || cur.armor === "both") { d = Math.floor(base / 2); note = " (armored)"; }
      return { d: d, note: note };
    };
    if (action === "attack" || action === "shuriken") {
      if (action === "shuriken" && hero.energy < COST) {
        push("fizzle", "Not enough energy for a shuriken (needs " + COST + ").", { charging: windUp });
      } else if (repeated) {
        if (action === "shuriken") hero.energy -= COST;
        push("parry", cur.name + " parries the repeated move!", { enemy: cur.id, amount: 0, charging: windUp });
      } else if (action === "attack") {
        var a = strike("attack", HA);
        cur.hp = Math.max(0, cur.hp - a.d);
        push("attack", "Kai slashes " + cur.name + " for " + a.d + a.note + ".", { enemy: cur.id, amount: a.d, charging: windUp });
      } else {
        hero.energy -= COST;
        var sh = strike("shuriken", HS);
        cur.hp = Math.max(0, cur.hp - sh.d);
        push("shuriken", "Kai throws a shuriken for " + sh.d + sh.note + "!", { enemy: cur.id, amount: sh.d, charging: windUp });
      }
    } else if (action === "poison") {
      if (hero.energy >= PCOST) {
        hero.energy -= PCOST;
        cur.poison = PTURNS;
        push("poison", "Kai flings a poison dart. " + cur.name + " is poisoned for " + PTURNS + " turns.", { enemy: cur.id, charging: windUp });
      } else push("fizzle", "Not enough energy for poison (needs " + PCOST + ").", { charging: windUp });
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
    } else if (action === "block") {
      blocking = true;
      push("block", "Kai raises his guard (half damage, +2 energy).", { charging: windUp });
    } else {
      push("fizzle", "Kai doesn't know the move \\"" + action + "\\". Try attack, heal, dodge, block, shuriken or poison.", { charging: windUp });
    }
    lastAction = action;
    if (cur.hp > 0) {
      var dmg = windUp ? cur.atk * HEAVY : cur.atk;
      if (dodging) push("enemy-miss", cur.name + (windUp ? "'s big hit" : " attacks") + " but Kai dodges it!", { enemy: cur.id });
      else {
        if (blocking) dmg = Math.floor(dmg / 2);
        hero.hp = Math.max(0, hero.hp - dmg);
        push(windUp ? "enemy-heavy" : "enemy-hit", cur.name + (windUp ? " smashes Kai for " : " hits Kai for ") + dmg + (blocking ? " (blocked half)." : "."), { enemy: cur.id, amount: dmg, blocked: blocking });
      }
      cur.t++;
      if (cur.poison > 0 && hero.hp > 0) {
        cur.hp = Math.max(0, cur.hp - PDMG);
        cur.poison -= 1;
        push("poison-tick", cur.name + " takes " + PDMG + " poison damage.", { enemy: cur.id, amount: PDMG });
      }
    }
    hero.energy = Math.min(5, hero.energy + (blocking ? 2 : 1));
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
  const lineNo = [...raw.matchAll(/<your code>", line (\d+)/g)].pop()?.[1];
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
  const name = JSON.stringify(entry);
  try {
    await py.runPythonAsync(PY_GUARD_SRC);
    // A fresh namespace per fight: state (counters, classes) starts clean and nothing leaks between levels.
    py.globals.set("_vp_code", code);
    await py.runPythonAsync('import json\n_vp_ns = {"__name__": "__main__"}\nexec(compile(_vp_code, "<your code>", "exec"), _vp_ns)');
    const defined = await py.runPythonAsync(`callable(_vp_ns.get(${name}))`);
    if (!defined) return emptyResult(`Define a function called ${entry}.`);
    const simulate = loadDuelEngine();
    return await simulate(
      cfg,
      async (...args: unknown[]) => {
        // JSON carries lists, dicts, numbers and strings back to the engine uniformly.
        const out = await py.runPythonAsync(`json.dumps(_vp_ns[${name}](${args.map(toPyLiteral).join(", ")}))`);
        return JSON.parse(String(out));
      },
      false
    );
  } catch (err) {
    return emptyResult(friendlyPy(err instanceof Error ? err.message : String(err)));
  } finally {
    try { await py.runPythonAsync("import sys; sys.settrace(None)"); } catch { /* ignore */ }
  }
}

export function runDuel(lang: "python" | "javascript", cfg: DuelCfg, code: string, entry: string): Promise<DuelResult> {
  return lang === "python" ? runPyDuel(cfg, code, entry) : runJsDuel(cfg, code, entry);
}
