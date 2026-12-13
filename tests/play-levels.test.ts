import { describe, expect, it } from "vitest";
import { LEVELS } from "@/lib/play/levels";
import { createWorld, countCodeLines, API_NAMES } from "@/lib/play/engine";

// Run a JavaScript solution against a level using the same engine source the app ships.
function runJs(map: string[], code: string) {
  const w = createWorld(map);
  const names = API_NAMES.map((n) => n[0]);
  try {
    new Function(...names, code)(...names.map((n) => w.api[n]));
  } catch (e) {
    if (!String((e as Error).message).includes("GAME_OVER")) throw e;
  }
  return w.result();
}

function reachable(map: string[]): { goal: boolean; gems: boolean } {
  const H = map.length, W = map[0].length;
  let sx = 0, sy = 0;
  map.forEach((r, y) => [...r].forEach((c, x) => { if (c === "S") { sx = x; sy = y; } }));
  const seen = new Set<string>([`${sx},${sy}`]);
  const q = [[sx, sy]];
  while (q.length) {
    const [x, y] = q.shift()!;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const c = map[ny][nx];
      if (c === "#" || c === "~" || c === "^" || seen.has(`${nx},${ny}`)) continue;
      seen.add(`${nx},${ny}`);
      q.push([nx, ny]);
    }
  }
  let goal = false, gems = true;
  map.forEach((r, y) => [...r].forEach((c, x) => {
    if (c === "G" && seen.has(`${x},${y}`)) goal = true;
    if (c === "*" && !seen.has(`${x},${y}`)) gems = false;
  }));
  return { goal, gems };
}

describe("Code Quest levels", () => {
  for (const level of LEVELS) {
    describe(`level ${level.id} ${level.title}`, () => {
      it("has a rectangular map with one start and one goal", () => {
        expect(new Set(level.map.map((r) => r.length)).size).toBe(1);
        const flat = level.map.join("");
        expect([...flat].filter((c) => c === "S")).toHaveLength(1);
        expect([...flat].filter((c) => c === "G")).toHaveLength(1);
      });
      it("is solvable and all gems are reachable", () => {
        expect(reachable(level.map)).toEqual({ goal: true, gems: true });
      });
      it("the JavaScript solution earns 3 stars", () => {
        const r = runJs(level.map, level.solution.javascript);
        expect(r.dead).toBeNull();
        expect(r.atGoal).toBe(true);
        expect(r.gemsLeft).toBe(0);
        expect(countCodeLines(level.solution.javascript, "javascript")).toBeLessThanOrEqual(level.par.javascript);
      });
      it("the Python solution is within par", () => {
        expect(countCodeLines(level.solution.python, "python")).toBeLessThanOrEqual(level.par.python);
      });
      it("the starter code does not already win", () => {
        // Starters with an empty `while` would spin forever outside the worker's timeout, so skip them.
        if (/\bwhile\b/.test(level.starter.javascript)) return;
        const r = runJs(level.map, level.starter.javascript);
        expect(r.atGoal && r.gemsLeft === 0).toBe(false);
      });
    });
  }
  it("python and javascript solutions call the same commands in the same order", () => {
    const norm = (s: string) => [...s.matchAll(/\b(move_?[A-Za-z]*|look|is_?[Cc]lear|at_?[Gg]oal|say)\b/g)].map((m) => m[1].replace(/_/g, "").toLowerCase());
    for (const l of LEVELS) expect(norm(l.solution.python), `level ${l.id}`).toEqual(norm(l.solution.javascript));
  });
});
