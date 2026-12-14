import { describe, expect, it } from "vitest";
import { REFERENCE_HOOKS, HOOK_NAMES, botMove, newGame, update, type GameHooks } from "@/lib/play/gemdash";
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
