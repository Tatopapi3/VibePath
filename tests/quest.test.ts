import { describe, expect, it } from "vitest";
import { execFileSync, spawn } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ALL_LEVELS, DUEL_LEVELS, FORGE_LEVELS, SHOP_LEVELS, isLevelUnlocked, questChallenge, questsCleared, type DuelLevel, type GradedLevel, type Lang } from "@/lib/play/quest";
import { duelStars, loadDuelEngine, toPyLiteral, type DuelResult } from "@/lib/play/duel";
import { MONSTERS } from "@/components/play/sprites";
import { canAutoGrade, detectEntry, gradableCases } from "@/lib/practice/grade";

const simulate = loadDuelEngine();
const jsFmt = (v: unknown) => (typeof v === "string" ? v : JSON.stringify(v));

let hasPython = true;
try { execFileSync("python3", ["--version"]); } catch { hasPython = false; }

const HARNESS = `
import sys, json
ns = {}
exec(open(sys.argv[1]).read(), ns)
fn = ns[sys.argv[2]]
for line in sys.stdin:
    print(json.dumps(fn(*json.loads(line))), flush=True)
`;

/** Runs a Python decision function in one persistent python3 process and calls it turn by turn. */
async function withPython<T>(code: string, entry: string, body: (decide: (...a: unknown[]) => Promise<unknown>) => Promise<T>): Promise<T> {
  const dir = mkdtempSync(join(tmpdir(), "vpq-"));
  writeFileSync(join(dir, "h.py"), HARNESS);
  writeFileSync(join(dir, "u.py"), code);
  const child = spawn("python3", ["-I", join(dir, "h.py"), join(dir, "u.py"), entry]);
  let buf = "";
  const waiters: ((s: string) => void)[] = [];
  child.stdout.on("data", (d) => {
    buf += d.toString();
    let i;
    while ((i = buf.indexOf("\n")) >= 0) { const line = buf.slice(0, i); buf = buf.slice(i + 1); waiters.shift()?.(line); }
  });
  const errs: string[] = [];
  child.stderr.on("data", (d) => errs.push(d.toString()));
  const decide = (...a: unknown[]) => new Promise<unknown>((resolve, reject) => {
    waiters.push((l) => resolve(JSON.parse(l)));
    child.once("exit", () => reject(new Error(errs.join(""))));
    child.stdin.write(JSON.stringify(a) + "\n");
  });
  try { return await body(decide); } finally { child.kill(); }
}

async function playJs(level: DuelLevel, code: string): Promise<DuelResult> {
  const fn = new Function(`${code}\nreturn ${level.entry.javascript};`)() as (...a: unknown[]) => unknown;
  return simulate(level.cfg, fn, true);
}
async function playPy(level: DuelLevel, code: string): Promise<DuelResult> {
  return withPython(code, level.entry.python, (decide) => simulate(level.cfg, decide, false));
}

describe("quest content", () => {
  it("has three realms with the expected number of levels", () => {
    expect(DUEL_LEVELS).toHaveLength(20);
    expect(FORGE_LEVELS).toHaveLength(8);
    expect(SHOP_LEVELS).toHaveLength(6);
    expect(new Set(ALL_LEVELS.map((l) => l.id)).size).toBe(ALL_LEVELS.length);
  });

  it("unlocks levels in order inside each realm", () => {
    expect(isLevelUnlocked({}, "python", DUEL_LEVELS[0])).toBe(true);
    expect(isLevelUnlocked({}, "python", DUEL_LEVELS[1])).toBe(false);
    expect(isLevelUnlocked({ "python:duel-1": 1 }, "python", DUEL_LEVELS[1])).toBe(true);
    expect(isLevelUnlocked({ "python:duel-1": 1 }, "javascript", DUEL_LEVELS[1])).toBe(false);
    expect(questsCleared({ "python:duel-1": 2, "python:forge-1": 1, "javascript:forge-1": 3 }, "python")).toBe(2);
  });

  for (const lang of ["python", "javascript"] as Lang[]) {
    it(`${lang}: every level has a lesson, starter, solution, hint and a matching function name`, () => {
      for (const l of ALL_LEVELS) {
        expect(l.lesson[lang].length, l.id).toBeGreaterThan(150);
        expect(l.starter[lang], l.id).toContain(l.entry[lang]);
        expect(l.solution[lang], l.id).toContain(l.entry[lang]);
        expect(l.starter[lang], l.id).not.toBe(l.solution[lang]);
      }
    });
    it(`${lang}: graded levels are auto-gradable with at least 3 tests`, () => {
      for (const l of [...FORGE_LEVELS, ...SHOP_LEVELS]) {
        const c = questChallenge(l, lang);
        expect(canAutoGrade(c), l.id).toBe(true);
        expect(gradableCases(c).length, l.id).toBeGreaterThanOrEqual(3);
        expect(detectEntry(c.starterCode), l.id).toBe(l.entry[lang]);
      }
    });
  }
});

describe("duel arena", () => {
  it("every JavaScript reference solution wins with 3 stars; the starter does not win", async () => {
    for (const l of DUEL_LEVELS) {
      const sol = await playJs(l, l.solution.javascript);
      expect(sol.outcome, `${l.id} solution`).toBe("win");
      expect(duelStars(sol, l.par, l.hpStar), `${l.id} stars (turns ${sol.turns}, hp ${sol.heroHp}/${sol.heroMaxHp})`).toBe(3);
      const start = await playJs(l, l.starter.javascript);
      expect(start.outcome, `${l.id} starter`).not.toBe("win");
    }
  });

  it("naive 'always attack' fails every level that needs a smarter rule", async () => {
    for (const l of DUEL_LEVELS.filter((x) => x.cfg.mode === "action" && x.n >= 2)) {
      const r = await simulate(l.cfg, () => "attack", true);
      expect(r.outcome, l.id).not.toBe("win");
    }
  });

  it("picking the first enemy loses every pack fight; a plain attack-only plan loses the plan fight", async () => {
    for (const l of DUEL_LEVELS.filter((x) => x.cfg.mode === "target")) expect((await simulate(l.cfg, () => 0, true)).outcome, l.id).not.toBe("win");
    for (const l of DUEL_LEVELS.filter((x) => x.cfg.mode === "plan")) expect((await simulate(l.cfg, () => Array(30).fill("attack"), true)).outcome, l.id).not.toBe("win");
  });

  it("every level has a story scene, a try-it experiment, an act and a biome", () => {
    for (const l of DUEL_LEVELS) {
      expect(l.dialogue?.length, l.id).toBeGreaterThanOrEqual(2);
      for (const line of l.dialogue ?? []) expect(["kai", "sensei", ...Object.keys(MONSTERS)], `${l.id}: ${line.who}`).toContain(line.who);
      expect(l.tryIt?.length, l.id).toBeGreaterThan(20);
      expect([1, 2, 3], l.id).toContain(l.act);
      expect(["snow", "forest", "cave"], l.id).toContain(l.cfg.biome);
    }
    expect(DUEL_LEVELS.map((l) => l.n)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
  });

  it("new moves behave: block halves damage and charges energy, poison ticks, weak spots double, repeats get parried", async () => {
    const base = { hero: { hp: 40, potions: 0 }, maxTurns: 6, mode: "action" as const };
    const blocked = await simulate({ ...base, enemies: [{ name: "T", sprite: "slime", hp: 99, atk: 6 }] }, () => "block", true);
    expect(blocked.steps.find((s) => s.kind === "enemy-hit")?.amount).toBe(3);
    expect(blocked.steps.filter((s) => s.kind === "block")[1].hero.energy).toBe(2);
    const poisoned = await simulate({ ...base, hero: { hp: 40, energy: 2 }, enemies: [{ name: "T", sprite: "slime", hp: 99, atk: 1, armor: "both" }] }, (_h: unknown, e: unknown) => ((e as { poisoned: number }).poisoned === 0 ? "poison" : "block"), true);
    const ticks = poisoned.steps.filter((s) => s.kind === "poison-tick");
    expect(ticks.length).toBeGreaterThanOrEqual(3);
    expect(ticks[0].amount).toBe(5);
    const weak = await simulate({ ...base, enemies: [{ name: "T", sprite: "bat", hp: 99, atk: 1, weak: "attack" }] }, () => "attack", true);
    expect(weak.steps.find((s) => s.kind === "attack")?.amount).toBe(12);
    const parry = await simulate({ ...base, parry: true, enemies: [{ name: "T", sprite: "slime", hp: 99, atk: 1 }] }, () => "attack", true);
    expect(parry.steps.filter((s) => s.kind === "parry").length).toBeGreaterThan(0);
  });

  it("enemy waves appear one at a time and the plan mode runs a returned list", async () => {
    const waves = await simulate({ mode: "action", hero: { hp: 99 }, maxTurns: 30, enemies: [{ name: "A", sprite: "slime", hp: 6, atk: 1 }, { name: "B", sprite: "bat", hp: 6, atk: 1 }] }, () => "attack", true);
    expect(waves.outcome).toBe("win");
    expect(waves.steps.some((s) => s.kind === "spawn" && s.text.startsWith("B"))).toBe(true);
    expect(waves.steps.every((s) => s.enemies.length === 1)).toBe(true);
    const plan = await simulate({ mode: "plan", hero: { hp: 99 }, maxTurns: 30, enemies: [{ name: "A", sprite: "slime", hp: 12, atk: 1 }] }, () => ["attack", "attack"], true);
    expect(plan.outcome).toBe("win");
    const bad = await simulate({ mode: "plan", hero: { hp: 99 }, maxTurns: 30, enemies: [{ name: "A", sprite: "slime", hp: 12, atk: 1 }] }, () => "attack", true);
    expect(bad.outcome).toBe("error");
  });

  it("reports a friendly step for unknown moves and survives errors in student code", async () => {
    const l = DUEL_LEVELS[0];
    const r = await simulate(l.cfg, () => "wait", true);
    expect(r.steps.some((s) => s.kind === "fizzle")).toBe(true);
    const e = await simulate(l.cfg, () => { throw new Error("boom"); }, true);
    expect(e.outcome).toBe("error");
    expect(e.error).toBe("boom");
  });

  it("serialises game state as valid Python literals", () => {
    expect(toPyLiteral({ hp: 3, name: "a\"b", charging: true, xs: [null, false] })).toBe('{"hp": 3, "name": "a\\"b", "charging": True, "xs": [None, False]}');
  });

  it.skipIf(!hasPython)("every Python reference solution wins with 3 stars; the starter does not win", async () => {
    for (const l of DUEL_LEVELS) {
      const sol = await playPy(l, l.solution.python);
      expect(sol.outcome, `${l.id} python solution`).toBe("win");
      expect(duelStars(sol, l.par, l.hpStar), `${l.id} python stars`).toBe(3);
      const start = await playPy(l, l.starter.python);
      expect(start.outcome, `${l.id} python starter`).not.toBe("win");
    }
  }, 60000);
});

describe("game forge and workshop", () => {
  const graded = [...FORGE_LEVELS, ...SHOP_LEVELS] as GradedLevel[];

  it("JavaScript solutions pass their tests and starters fail at least one", () => {
    for (const l of graded) {
      const entry = l.entry.javascript;
      const call = (src: string, input: string) => {
        const fn = new Function(`${src}\nreturn ${entry};`)() as (...a: unknown[]) => unknown;
        return jsFmt(fn(...(0, eval)(`[${input}]`)));
      };
      for (const t of l.tests) expect(call(l.solution.javascript, t.js.i), `${l.id}: ${t.d}`).toBe(t.js.o);
      expect(l.tests.some((t) => call(l.starter.javascript, t.js.i) !== t.js.o), `${l.id} starter`).toBe(true);
    }
  });

  it.skipIf(!hasPython)("every Python starter fails at least one test, including the new combo and high-score levels", () => {
    const run = (src: string) => { try { return execFileSync("python3", ["-I", "-c", src], { timeout: 15000 }).toString().trim(); } catch { return "ERROR"; } };
    for (const l of graded) {
      const entry = l.entry.python;
      expect(l.tests.some((t) => run(`${l.starter.python}\nprint(str(${entry}(${t.py.i})))`) !== t.py.o), `${l.id} python starter`).toBe(true);
    }
  });

  it("the Forge ends with Combos and the High Score Table, with real-life notes and the right prerequisites", () => {
    const [combos, scores] = FORGE_LEVELS.slice(6) as GradedLevel[];
    expect([combos.id, combos.entry.python, combos.entry.javascript, combos.effect]).toEqual(["forge-7", "combo_multiplier", "comboMultiplier", "combo"]);
    expect([scores.id, scores.entry.python, scores.entry.javascript, scores.effect]).toEqual(["forge-8", "add_score", "addScore", "scores"]);
    for (const l of [combos, scores]) {
      expect(l.usedIn?.length, l.id).toBeGreaterThan(20);
      expect(l.tests.length, l.id).toBeGreaterThanOrEqual(6);
      expect(l.level, l.id).toBe("hard");
      expect(l.hint.length, l.id).toBeGreaterThanOrEqual(2);
    }
    expect(scores.needs).toEqual([7, 19]);
  });

  it.skipIf(!hasPython)("Python solutions pass their tests", () => {
    const run = (src: string) => execFileSync("python3", ["-I", "-c", src], { timeout: 15000 }).toString().trim();
    for (const l of graded) {
      const entry = l.entry.python;
      for (const t of l.tests) expect(run(`${l.solution.python}\nprint(str(${entry}(${t.py.i})))`), `${l.id}: ${t.d}`).toBe(t.py.o);
    }
  });
});
