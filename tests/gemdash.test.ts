import { describe, expect, it } from "vitest";
import { REFERENCE_HOOKS, HOOK_NAMES, TOP_N, botMove, newGame, recordScore, update, type GameHooks } from "@/lib/play/gemdash";
import { FORGE_LEVELS } from "@/lib/play/quest";

const simulate = (hooks: GameHooks, seconds: number, bot: boolean) => {
  const s = newGame();
  for (let t = 0; t < seconds * 30 && !s.over; t++) update(s, 1 / 30, hooks, bot && t % 4 === 0 ? botMove(s) : 0);
  return s;
};

describe("Gem Dash engine", () => {
  it("spawns items deterministically and the autopilot scores points with the reference rules", () => {
    const a = simulate(REFERENCE_HOOKS, 40, true);
    const b = simulate(REFERENCE_HOOKS, 40, true);
    expect(a.score).toBe(b.score);
    expect(a.score).toBeGreaterThan(100);
    expect(a.tick).toBeGreaterThan(20);
  });

  it("without any movement Kai eventually loses lives to bombs", () => {
    const s = simulate(REFERENCE_HOOKS, 120, false);
    expect(s.lives).toBeLessThan(3);
  });

  it("uses the student's functions: a broken scoring rule changes the score", () => {
    const hooks: GameHooks = { ...REFERENCE_HOOKS, gemPoints: () => 1000 };
    const s = simulate(hooks, 20, true);
    expect(s.score).toBeGreaterThanOrEqual(1000);
  });

  it("falls back to the reference rule when a student function throws or returns nonsense", () => {
    const hooks: GameHooks = { ...REFERENCE_HOOKS, nextItem: () => { throw new Error("oops"); }, spawnColumn: () => "banana", fallSpeed: () => NaN };
    const s = simulate(hooks, 10, true);
    expect(s.tick).toBeGreaterThan(5);
    expect(s.items.every((i) => i.col >= 0 && i.col < 6)).toBe(true);
    expect(s.speed).toBeGreaterThan(0);
  });

  it("the reference hooks match the reference solutions taught in the Forge", () => {
    expect(HOOK_NAMES).toHaveLength(FORGE_LEVELS.length);
    for (const l of FORGE_LEVELS) {
      const name = l.entry.javascript as keyof GameHooks;
      expect(HOOK_NAMES).toContain(name);
      const fn = new Function(`${l.solution.javascript}\nreturn ${name};`)() as (...a: unknown[]) => unknown;
      for (const t of l.tests) {
        const args = (0, eval)(`[${t.js.i}]`);
        expect(JSON.stringify(fn(...args)), `${l.id}: ${t.d}`).toBe(JSON.stringify(REFERENCE_HOOKS[name](...(args as [never, never, never, never]))));
      }
    }
  });
});

describe("Gem Dash combos", () => {
  const onlyGems: GameHooks = { ...REFERENCE_HOOKS, nextItem: () => "gem", spawnColumn: () => 2, isHit: (px, py, ix, iy) => Math.abs(px - ix) < 1 && Math.abs(py - iy) < 1 };

  const catchGems = (hooks: GameHooks, n: number) => {
    const s = newGame();
    s.heroCol = 2;
    const scores: number[] = [];
    let last = 0;
    for (let t = 0; t < 30 * 200 && s.caught < n; t++) {
      update(s, 1 / 30, hooks, 0);
      if (s.score !== last) { scores.push(s.score - last); last = s.score; }
    }
    return { s, scores };
  };

  it("each catch in a streak is worth more: x1 for three, then x2, x3 and a cap at x4", () => {
    const { s, scores } = catchGems(onlyGems, 11);
    expect(scores.slice(0, 11)).toEqual([10, 10, 10, 20, 20, 20, 30, 30, 30, 40, 40]);
    expect(s.multiplier).toBe(4);
    expect(s.streak).toBe(11);
  });

  it("a bomb resets the streak, and so does a missed gem after a real streak", () => {
    const s = newGame();
    s.streak = 5; s.multiplier = 2; s.heroCol = 0;
    s.items.push({ id: 1, kind: "bomb", col: 0, y: 8 });
    update(s, 0.001, REFERENCE_HOOKS, 0);
    expect([s.streak, s.multiplier]).toEqual([0, 1]);

    const m = newGame();
    m.streak = 4; m.heroCol = 5; m.nextSpawnAt = 99;
    m.items.push({ id: 1, kind: "gem", col: 0, y: 10.5 });
    update(m, 0.001, REFERENCE_HOOKS, 0);
    expect(m.streak).toBe(0);
    expect(m.events.some((e) => e.type === "miss")).toBe(true);
  });

  it("uses the student's combo rule, clamps nonsense, and falls back when it throws", () => {
    const double: GameHooks = { ...onlyGems, comboMultiplier: () => 2 };
    expect(catchGems(double, 3).scores).toEqual([20, 20, 20]);
    const wild: GameHooks = { ...onlyGems, comboMultiplier: () => 9999 };
    expect(catchGems(wild, 1).scores).toEqual([100]); // clamped to x10
    const broken: GameHooks = { ...onlyGems, comboMultiplier: () => { throw new Error("nope"); } };
    const r = catchGems(broken, 4);
    expect(r.scores).toEqual([10, 10, 10, 20]); // reference rule took over
  });
});

describe("Gem Dash high scores", () => {
  it("records scores with the reference rule: sorted, trimmed to five, input left alone", () => {
    const table = [90, 80, 70, 60, 50];
    const r = recordScore(REFERENCE_HOOKS, table, 65);
    expect(r).toEqual({ table: [90, 80, 70, 65, 60] });
    expect(table).toEqual([90, 80, 70, 60, 50]);
    expect(recordScore(REFERENCE_HOOKS, [], 10).table).toEqual([10]);
    expect(recordScore(REFERENCE_HOOKS, table, 10).table).toEqual(table);
    expect(TOP_N).toBe(5);
  });

  it("uses the student's function, and falls back (with a message) when it throws or returns the wrong shape", () => {
    const mine: GameHooks = { ...REFERENCE_HOOKS, addScore: (t, s) => [s, ...t].slice(0, 5) };
    expect(recordScore(mine, [1, 2], 9).table).toEqual([9, 1, 2]);
    const throws: GameHooks = { ...REFERENCE_HOOKS, addScore: () => { throw new Error("boom"); } };
    const a = recordScore(throws, [5], 7);
    expect(a.table).toEqual([7, 5]);
    expect(a.error).toMatch(/addScore: boom/);
    for (const bad of [undefined, "oops", [1, 2, 3, 4, 5, 6], [1, "x"], [NaN]]) {
      const b = recordScore({ ...REFERENCE_HOOKS, addScore: () => bad }, [3], 4);
      expect(b.table, JSON.stringify(bad)).toEqual([4, 3]);
      expect(b.error, JSON.stringify(bad)).toMatch(/addScore/);
    }
  });
});
