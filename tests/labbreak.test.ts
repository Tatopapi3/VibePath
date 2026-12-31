import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { LAB_GAMES } from "@/lib/play/labgames";
import { breakExperiments, declaredName, detectFeatures, explainError, insertInUpdate, recommend } from "@/lib/play/labbreak";
import { runJsGame } from "./helpers/lab";

const canvas = LAB_GAMES.filter((g) => g.kind === "canvas");
const pyCompiles = (src: string): boolean => {
  try { execFileSync("python3", ["-I", "-c", "import sys; compile(sys.stdin.read(), 'game.py', 'exec')"], { input: src, stdio: ["pipe", "pipe", "pipe"] }); return true; } catch { return false; }
};

describe("Break it experiments (JavaScript)", () => {
  for (const g of canvas) {
    it(`${g.title}: each experiment changes the code and really breaks it in the engine`, () => {
      const base = g.code.javascript;
      expect(runJsGame(base, { frames: 30, script: "none" }).errors).toEqual([]);
      const exps = breakExperiments(base, "javascript");
      expect(exps.length).toBeGreaterThanOrEqual(5);
      for (const e of exps) {
        expect(e.broken, e.id).not.toBe(base);
        if (e.outcome === "freeze") continue; // an endless loop is caught by the worker watchdog, not here
        const run = runJsGame(e.broken, { frames: 40, script: "none" });
        expect(run.errors.length, `${g.id}/${e.id} should error`).toBeGreaterThan(0);
        const help = explainError(run.errors[0].message);
        expect(help, e.id).not.toBeNull();
        expect(help!.name, `${e.id}: "${run.errors[0].message}" fell through to the generic message`).not.toBe("Something went wrong");
      }
    });
  }
  it("always offers the endless-loop experiment, flagged as a freeze", () => {
    const e = breakExperiments(LAB_GAMES[0].code.javascript, "javascript").find((x) => x.id === "js-loop");
    expect(e?.outcome).toBe("freeze");
    expect(e?.broken).toMatch(/while \(true\)/);
  });
});

describe("Break it experiments (Python)", () => {
  for (const g of canvas) {
    it(`${g.title}: the Python experiments change the code, and syntax ones stop it compiling`, () => {
      const base = g.code.python;
      expect(pyCompiles(base)).toBe(true);
      const exps = breakExperiments(base, "python");
      expect(exps.length).toBeGreaterThanOrEqual(3);
      for (const e of exps) {
        expect(e.broken, e.id).not.toBe(base);
        const shouldFail = e.id === "py-colon" || e.id === "py-indent";
        expect(pyCompiles(e.broken), `${g.id}/${e.id}`).toBe(!shouldFail);
      }
    });
  }
});

describe("helpers", () => {
  it("finds a declared name that is used several times", () => {
    expect(declaredName("const speed = 4;\nspeed += 1;\nx = speed;", "javascript")).toBe("speed");
    expect(declaredName("speed = 4\nx = speed\ny = speed", "python")).toBe("speed");
    expect(declaredName("const a = 1;", "javascript")).toBeNull();
  });
  it("inserts a line into update() for both languages and returns null when there is none", () => {
    expect(insertInUpdate("function update() {\n  go();\n}", "javascript", "boom();")).toMatch(/function update\(\) \{\n  boom\(\);/);
    expect(insertInUpdate("def update():\n    global x\n    x += 1\n", "python", "boom()")).toBe("def update():\n    global x\n    boom()\n    x += 1\n");
    expect(insertInUpdate("var a = 1", "javascript", "x")).toBeNull();
  });
  it("explains the common mistakes in plain words", () => {
    const names = [
      ["ReferenceError: playerx is not defined", "A name that doesn't exist"],
      ["NameError: name 'x' is not defined", "A name that doesn't exist"],
      ["SyntaxError: Unexpected end of input", "The code can't be read"],
      ["Line 12: IndentationError: expected an indented block", "Indentation is off"],
      ["TypeError: Assignment to constant variable.", "Changing a const"],
      ["TypeError: Cannot read properties of null (reading 'x')", "Using something that is empty"],
      ["ZeroDivisionError: division by zero", "Dividing by zero"],
      ["UnboundLocalError: local variable 'x' referenced before assignment", "A variable used before it exists here"],
    ] as const;
    for (const [msg, name] of names) expect(explainError(msg)?.name, msg).toBe(name);
    expect(explainError("something odd")?.name).toBe("Something went wrong");
    expect(explainError(null)).toBeNull();
  });
  it("recommends things tied to the game and to what the code does not use yet", () => {
    const star = LAB_GAMES.find((g) => g.id === "star-catcher")!;
    const recs = recommend("star-catcher", "javascript", star.code.javascript, false);
    expect(recs.some((r) => r.id === "sc-fall")).toBe(true);
    expect(recs.length).toBeLessThanOrEqual(8);
    expect(new Set(recs.map((r) => r.id)).size).toBe(recs.length);
    // a game that already plays sounds is not told to add them
    const f = detectFeatures(star.code.javascript, "javascript");
    expect(recs.some((r) => r.id === "gen-sound")).toBe(!f.sound);
    // text games get no drawing advice
    const guess = LAB_GAMES.find((g) => g.id === "guess-bot")!;
    expect(recommend("guess-bot", "python", guess.code.python, true).some((r) => r.id === "gen-sound")).toBe(false);
  });
  it("every canvas game gets at least three recommendations in both languages", () => {
    for (const g of canvas) for (const l of ["javascript", "python"] as const) expect(recommend(g.id, l, g.code[l], false).length, `${g.id}/${l}`).toBeGreaterThanOrEqual(3);
  });
});
