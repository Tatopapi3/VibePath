/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import vm from "node:vm";
import { join } from "node:path";
import games from "@/lib/play/labgames.json";
import { LAB_API, LAB_HEIGHT, LAB_SOUNDS, LAB_SPRITES, LAB_WIDTH, type LabGameDef, type LabMsg } from "@/lib/play/labapi";
import { labEngine } from "@/lib/play/labengine";
import { LAB_PY_SHIM } from "@/lib/play/labpy";
import { SPRITE_TABLE } from "@/lib/play/labsprites";
import { labWorkerSource } from "@/lib/play/labworker";
import { applySlider, decodeShare, encodeShare, missionDone, parseSliders } from "@/lib/play/labtools";
import { autoScript, fakeCtx, runJsGame, type LabRun } from "./helpers/lab";

const GAMES = games as unknown as LabGameDef[];
const CANVAS = GAMES.filter((g) => g.kind === "canvas");
const only = process.env.LAB_ONLY;

let py = "";
try { py = execFileSync("python3", ["--version"]).toString(); } catch { /* no python */ }

function runPyGames(list: { id: string; src: string; frames?: number; script?: unknown; mouse?: boolean }[]): Record<string, LabRun> {
  const input = JSON.stringify({ shim: LAB_PY_SHIM, sprites: Object.keys(SPRITE_TABLE), games: list.map((g) => ({ frames: 600, script: autoScript(g.frames ?? 600), ...g })) });
  const out = execFileSync("python3", ["-I", join(process.cwd(), "scripts/lab/pyrun.py")], { input, timeout: 120000, maxBuffer: 1 << 28 }).toString();
  return JSON.parse(out);
}

const engineFor = (extra: Partial<Parameters<typeof labEngine>[0]> = {}) => {
  const posts: LabMsg[] = [];
  const ops: string[] = [];
  const e = labEngine({ ctx: fakeCtx((n, a) => ops.push(n + ":" + a.join(","))), width: LAB_WIDTH, height: LAB_HEIGHT, sprites: SPRITE_TABLE, post: (m) => posts.push(m), ...extra });
  return { e, posts, ops };
};

describe("Game Lab API", () => {
  it("every documented function exists in the JS engine and in the Python shim", () => {
    const { e } = engineFor();
    const callable = LAB_API.filter((x) => x.kind === "fn" && !x.js.includes(".") && !["setup", "update", "draw"].includes(x.js));
    for (const x of callable) expect(typeof e.api[x.js], `JS ${x.js}`).toBe("function");
    if (!py) return;
    const names = callable.map((x) => x.py);
    const src = `${LAB_PY_SHIM}\nmissing = [n for n in ${JSON.stringify(names)} if n not in _EXPORTS]\nprint(missing)`;
    const out = execFileSync("python3", ["-I", "-c", `_vp = None\n${src}`]).toString().trim();
    expect(out).toBe("[]");
  });

  it("documents the game object and mouse the same way in both languages", () => {
    const { e } = engineFor();
    for (const x of LAB_API.filter((a) => a.kind === "prop" && a.js.startsWith("game."))) expect(x.js.slice(5) in e.game, x.js).toBe(true);
    for (const x of LAB_API.filter((a) => a.kind === "prop" && a.js.startsWith("mouse."))) expect(x.js.slice(6) in e.mouse, x.js).toBe(true);
    expect(LAB_SPRITES.every((s) => SPRITE_TABLE[s])).toBe(true);
    expect(LAB_SOUNDS.length).toBeGreaterThan(5);
  });
});

describe("Game Lab engine (JavaScript)", () => {
  it("calls setup once, then update and draw every frame, wiping the screen first", () => {
    const { e, ops } = engineFor();
    const r = e.loadJs("let n = 0; function setup(){ game.score = 100 } function update(){ n++ } function draw(){ rect(0,0,10,10,'red'); text(n, 5, 5) }");
    expect(r).toBe(true);
    e.start();
    e.step(); e.step(); e.step();
    expect(e.game.score).toBe(100);
    expect(ops.filter((o) => o.startsWith("fillText:#ffffff,3")).length).toBeGreaterThan(0); // text(n) drew 3 after 3 frames
    expect(ops.filter((o) => o.startsWith("fillRect:#0b1020,0,0,480,320")).length).toBe(3);
  });

  it("keyDown vs keyPressed, with arrow-key names normalised", () => {
    const { e } = engineFor();
    e.loadJs("let down=0, pressed=0; function update(){ if(keyDown('left')) down++; if(keyPressed('left')) pressed++ }");
    e.start();
    e.input({ kind: "key", key: "ArrowLeft", down: true });
    e.step(); e.step(); e.step();
    expect(e.game).toBeTruthy();
    e.input({ kind: "key", key: "ArrowLeft", down: false });
    const posts: string[] = [];
    // read the counters through console.log
    const t = engineFor();
    t.e.loadJs("let down=0, pressed=0; function update(){ if(keyDown('left')) down++; if(keyPressed('left')) pressed++; if(game.frame===3) console.log(down+','+pressed) }");
    t.e.start();
    t.e.input({ kind: "key", key: "ArrowLeft", down: true });
    t.e.step(); t.e.step(); t.e.step();
    posts.push(...t.posts.filter((p) => p.type === "log").map((p: any) => p.text));
    expect(posts).toEqual(["3,1"]);
  });

  it("game.lose ends the game, shows the overlay, and R restarts", () => {
    let restarts = 0;
    const { e, ops, posts } = engineFor({ onRestart: () => { restarts++; } });
    e.loadJs("function update(){ game.score = 7; if(game.frame===2) game.lose('Ouch') }");
    e.start();
    e.step(); e.step(); e.step();
    expect(e.game.over).toBe(true);
    expect(ops.some((o) => o.startsWith("fillText:") && o.includes("Game over"))).toBe(true);
    expect(posts.some((p: any) => p.type === "best" && p.value === 7)).toBe(true);
    e.input({ kind: "key", key: "r", down: true });
    expect(restarts).toBe(1);
  });

  it("lives: setting lives shows hearts and ends the game at 0, but games that never use lives never lose them", () => {
    const a = engineFor();
    a.e.loadJs("function setup(){ game.lives = 2 } function update(){ if(game.frame===1) game.lives = 0 }");
    a.e.start(); a.e.step(); a.e.step();
    expect(a.e.game.over).toBe(true);
    const b = engineFor();
    b.e.loadJs("function update(){ game.score++ }");
    b.e.start(); for (let i = 0; i < 20; i++) b.e.step();
    expect(b.e.game.over).toBe(false);
  });

  it("hit / overlap / clamp / distance behave", () => {
    const { e } = engineFor();
    const { hit, overlap, clamp, distance, randInt } = e.api;
    expect(hit({ x: 0, y: 0, w: 10, h: 10 }, { x: 5, y: 5, w: 10, h: 10 })).toBe(true);
    expect(hit({ x: 0, y: 0, w: 10, h: 10 }, { x: 10, y: 0, w: 10, h: 10 })).toBe(false);
    expect(overlap(0, 0, 4, 4, 3, 3, 4, 4)).toBe(true);
    expect(clamp(15, 0, 10)).toBe(10);
    expect(distance(0, 0, 3, 4)).toBe(5);
    for (let i = 0; i < 50; i++) expect([1, 2, 3]).toContain(randInt(1, 3));
  });

  it("player code may reuse engine names for their own variables without errors", () => {
    const { e } = engineFor();
    expect(e.loadJs("let line = 3; const text = 'hi'; let width2 = line * 2; function update(){ line++ } function draw(){ rect(0,0,line,line) }")).toBe(true);
    e.start(); e.step();
    expect(e.isCrashed()).toBe(false);
  });

  it("reports errors with a friendly message and the player's line number", () => {
    const a = engineFor();
    a.e.loadJs("let x = 1;\nlet y = 2;\nfunction update() {\n  undefinedThing.go();\n}");
    a.e.start(); a.e.step();
    const err: any = a.posts.find((p) => p.type === "error");
    expect(err.message).toMatch(/undefinedThing/);
    expect(err.line).toBe(4);
    const b = engineFor();
    expect(b.e.loadJs("function update( {")).toBe(false);
    expect((b.posts.find((p) => p.type === "error") as any).message).toMatch(/Unexpected|token/i);
    const c = engineFor();
    c.e.loadJs("function draw(){ sprite('nope', 1, 1) }");
    c.e.start(); c.e.step();
    expect((c.posts.find((p) => p.type === "error") as any).message).toMatch(/no sprite called "nope"/);
  });

  it("console.log reaches the console panel", () => {
    const { e, posts } = engineFor();
    e.loadJs("console.log('hello', 3, [1,2])");
    expect(posts.filter((p) => p.type === "log").map((p: any) => p.text)).toEqual(["hello 3 [1,2]"]);
  });

  it("sound and beep post to the page", () => {
    const { e, posts } = engineFor();
    e.api.sound("coin"); e.api.beep(440, 100);
    expect(posts.filter((p) => p.type === "sound")).toEqual([{ type: "sound", name: "coin" }, { type: "sound", freq: 440, ms: 100 }]);
  });
});

describe("Game Lab worker", () => {
  it("the generated worker source runs a JavaScript game end to end (fake worker scope)", () => {
    const posted: any[] = [];
    const timers: { fn: () => void; ms: number }[] = [];
    let now = 0;
    const self: any = { postMessage: (m: any) => posted.push(m) };
    const ops: string[] = [];
    const ctx = fakeCtx((n) => ops.push(n));
    vm.runInNewContext(labWorkerSource(), { self, setInterval: (fn: () => void, ms: number) => (timers.push({ fn, ms }), timers.length), clearInterval: () => {}, performance: { now: () => now }, importScripts: () => {} });
    self.onmessage({ data: { type: "init", canvas: { getContext: () => ctx }, best: 3 } });
    expect(posted.some((m) => m.type === "ready")).toBe(true);
    self.onmessage({ data: { type: "run", lang: "javascript", code: "function update(){ game.score++ } function draw(){ sprite('ninja', 10, 10, 32); console.log('f' + game.frame) }" } });
    const loopTimer = timers[timers.length - 1];
    for (let i = 0; i < 10; i++) { now += 17; loopTimer.fn(); }
    self.onmessage({ data: { type: "input", ev: { kind: "key", key: "ArrowLeft", down: true } } });
    expect(posted.filter((m) => m.type === "log").length).toBeGreaterThanOrEqual(8);
    expect(posted.some((m) => m.type === "started")).toBe(true);
    expect(posted.filter((m) => m.type === "error")).toEqual([]);
    expect(ops.filter((o) => o === "fillRect").length).toBeGreaterThan(100); // sprite pixels + background
    const st = [...posted].reverse().find((m) => m.type === "state");
    expect(st.best).toBe(3);
    // a crash is reported with the player's line, and a re-run replaces the old game
    self.onmessage({ data: { type: "run", lang: "javascript", code: "let a = 1;\nfunction update(){ boom() }" } });
    const t2 = timers[timers.length - 1];
    now += 17; t2.fn();
    expect(posted.filter((m) => m.type === "error").pop()).toMatchObject({ line: 2 });
  });

  it("the worker source is plain script text with no module syntax", () => {
    const src = labWorkerSource();
    expect(src).not.toMatch(/^\s*(import|export)\s/m);
    expect(() => new vm.Script(src)).not.toThrow();
  });
});

describe("Game Lab Python shim", () => {
  it("runs setup/update/draw, supports game attributes, and reports errors with the player's line", () => {
    if (!py) return;
    const r = runPyGames([
      { id: "ok", src: "n = 0\ndef setup():\n    game.score = 5\ndef update():\n    global n\n    n += 1\n    game.score += 1\ndef draw():\n    rect(0, 0, 10, 10, 'red')\n    text(n, 5, 5)\n    print('hi')", frames: 10, script: [] },
      { id: "boom", src: "def update():\n    x = 1\n    y = nothing_here + x\n", frames: 5, script: [] },
      { id: "syntax", src: "def update(:\n  pass\n", frames: 5, script: [] },
      { id: "loop", src: "def update():\n    while True:\n        pass\n", frames: 5, script: [] },
      { id: "dictbox", src: "a = {'x': 0, 'y': 0, 'w': 10, 'h': 10}\nclass B:\n    x = 5\n    y = 5\n    w = 10\n    h = 10\ndef update():\n    if hit(a, B()):\n        game.score = 42", frames: 3, script: [] },
    ]);
    expect(r.ok.errors).toEqual([]);
    expect(r.ok.score).toBe(5 + 10);
    expect(r.ok.logs.length).toBe(10);
    expect(r.boom.errors[0]).toEqual({ message: "NameError: name 'nothing_here' is not defined", line: 3 });
    expect(r.syntax.errors[0].message).toMatch(/SyntaxError/);
    expect(r.loop.errors[0].message).toMatch(/update\(\) ran for too long/);
    expect(r.dictbox.score).toBe(42);
  }, 60000);
});

describe("Game Lab games", () => {
  it("has a sandbox, canvas games in both languages, and the classic text games", () => {
    expect(GAMES.find((g) => g.id === "sandbox")).toBeTruthy();
    expect(CANVAS.length).toBeGreaterThanOrEqual(7);
    expect(GAMES.filter((g) => g.kind === "text").length).toBe(3);
    expect(new Set(GAMES.map((g) => g.id)).size).toBe(GAMES.length);
  });

  it("every canvas game has beginner, medium and hard missions in both languages", () => {
    for (const g of CANVAS)
      for (const lang of ["python", "javascript"] as const) {
        const levels = new Set(g.missions[lang].map((m) => m.level));
        expect(levels.has("beginner"), `${g.id} ${lang}`).toBe(true);
        expect(levels.size, `${g.id} ${lang} needs more than one level`).toBeGreaterThan(1);
        expect(g.missions[lang].length, `${g.id} ${lang}`).toBeGreaterThanOrEqual(4);
        expect(g.missions[lang].some((m) => m.check.kind !== "manual"), `${g.id} ${lang} should have a self-checking mission`).toBe(true);
      }
  });

  it("every canvas game has tweak sliders, the same number in both languages", () => {
    for (const g of CANVAS) {
      const j = parseSliders(g.code.javascript).length;
      const p = parseSliders(g.code.python).length;
      expect(j, `${g.id} js sliders`).toBeGreaterThanOrEqual(2);
      expect(p, `${g.id} py sliders`).toBe(j);
    }
  });

  for (const g of CANVAS.filter((x) => !only || x.id === only)) {
    it(`${g.title} (JavaScript) runs, animates, reacts to keys and never errors`, () => {
      const run = runJsGame(g.code.javascript, { frames: 900 });
      expect(run.errors, g.id).toEqual([]);
      expect(run.drawCalls, g.id).toBeGreaterThan(200);
      expect(new Set(run.frameHashes).size, `${g.id} should animate`).toBeGreaterThan(5);
      const idle = runJsGame(g.code.javascript, { frames: 900, script: "none", mouse: false });
      expect(idle.errors, `${g.id} idle`).toEqual([]);
      const reacts = run.score !== idle.score || run.frameHashes.join() !== idle.frameHashes.join();
      expect(reacts, `${g.id} should react to the player`).toBe(true);
    });
  }

  it("every canvas game runs in Python too: no errors, animates, reacts, and matches the JS version's shape", () => {
    if (!py) return;
    const list = CANVAS.filter((x) => !only || x.id === only);
    const runs = runPyGames(list.map((g) => ({ id: g.id, src: g.code.python, frames: 900 })));
    const idles = runPyGames(list.map((g) => ({ id: g.id, src: g.code.python, frames: 900, script: [], mouse: false })));
    for (const g of list) {
      const r = runs[g.id];
      expect(r.errors, g.id).toEqual([]);
      expect(r.drawCalls, g.id).toBeGreaterThan(200);
      expect(new Set(r.frameHashes).size, `${g.id} should animate`).toBeGreaterThan(5);
      expect(idles[g.id].errors, `${g.id} idle`).toEqual([]);
      expect(r.score !== idles[g.id].score || r.frameHashes.join() !== idles[g.id].frameHashes.join(), `${g.id} should react`).toBe(true);
    }
  }, 180000);

  it("the text games still run in Python", () => {
    // they are plain scripts (no engine): just make sure they compile
    if (!py) return;
    for (const g of GAMES.filter((x) => x.kind === "text")) {
      const src = JSON.stringify(g.code.python);
      expect(() => execFileSync("python3", ["-I", "-c", `import ast,json; ast.parse(json.loads(${JSON.stringify(src)}))`])).not.toThrow();
    }
  });
});

describe("Game Lab tools", () => {
  it("finds sliders and rewrites only the number", () => {
    const code = "const speed = 4; // @slider 1 10\nlet x = 3\nconst p = {\n  size: 32, // @slider 16 96\n  g: 0.5, // @slider 0 2\n};\ngravity = 0.8  # @slider 0 2 0.1";
    const s = parseSliders(code);
    expect(s.map((x) => [x.name, x.value, x.min, x.max, x.step])).toEqual([["speed", 4, 1, 10, 1], ["size", 32, 16, 96, 1], ["g", 0.5, 0, 2, 0.1], ["gravity", 0.8, 0, 2, 0.1]]);
    expect(applySlider(code, s[0], 9).split("\n")[0]).toBe("const speed = 9; // @slider 1 10");
    expect(applySlider(code, s[2], 1.25).split("\n")[4]).toBe("  g: 1.25, // @slider 0 2");
  });

  it("missions tick themselves from the engine's report", () => {
    const st = { score: 12, lives: 2, won: false, over: false, time: 31, bestScore: 0 };
    expect(missionDone({ text: "", level: "beginner", check: { kind: "score", n: 10 } }, st)).toBe(true);
    expect(missionDone({ text: "", level: "beginner", check: { kind: "score", n: 20 } }, st)).toBe(false);
    expect(missionDone({ text: "", level: "medium", check: { kind: "survive", seconds: 30 } }, st)).toBe(true);
    expect(missionDone({ text: "", level: "hard", check: { kind: "win" } }, st)).toBe(false);
    expect(missionDone({ text: "", level: "hard", check: { kind: "manual" } }, st)).toBe(false);
  });

  it("share links round-trip and reject garbage", async () => {
    const g = { game: "snake", lang: "python" as const, code: "def update():\n    game.score += 1  # héllo 🐍\n".repeat(40) };
    const s = await encodeShare(g);
    expect(s.length).toBeLessThan(JSON.stringify(g).length);
    expect(await decodeShare(s)).toEqual(g);
    expect(await decodeShare("zzzz")).toBeNull();
    expect(await decodeShare("")).toBeNull();
  });
});
