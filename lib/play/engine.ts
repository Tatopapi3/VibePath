import { loadPyodideOnce } from "@/lib/practice/runners";

// Code Quest game engine.
//
// The world simulation is written as plain JavaScript inside a string so the
// exact same code can run (a) in a Web Worker for JavaScript levels, (b) on the
// main thread behind a Pyodide module for Python levels, and (c) in vitest.
// The learner's program drives the hero by calling API functions; every call
// appends an event to a trace that the board then replays as an animation.

export type Direction = "right" | "left" | "up" | "down";
export type TileKind = "floor" | "wall" | "water" | "spike" | "gem" | "goal" | "edge";

export type TraceEvent =
  | { t: "move"; x: number; y: number; dir: Direction }
  | { t: "bump"; x: number; y: number; dir: Direction; why: TileKind }
  | { t: "gem"; x: number; y: number }
  | { t: "say"; text: string; x: number; y: number }
  | { t: "dead"; x: number; y: number; why: string };

export interface WorldResult {
  trace: TraceEvent[];
  x: number;
  y: number;
  atGoal: boolean;
  gemsLeft: number;
  gemsTotal: number;
  dead: string | null;
  steps: number;
}

export interface World {
  api: Record<string, (...args: unknown[]) => unknown>;
  result: () => WorldResult;
}

export const MAX_STEPS = 400;
export const GAME_OVER = "GAME_OVER";

/** [camelCase name, snake_case name] for every command the learner can call. */
export const API_NAMES: [string, string][] = [
  ["moveRight", "move_right"],
  ["moveLeft", "move_left"],
  ["moveUp", "move_up"],
  ["moveDown", "move_down"],
  ["move", "move"],
  ["look", "look"],
  ["isClear", "is_clear"],
  ["atGoal", "at_goal"],
  ["gemsLeft", "gems_left"],
  ["heroX", "hero_x"],
  ["heroY", "hero_y"],
  ["say", "say"],
];

export const ENGINE_SRC = `
function createWorld(map) {
  var rows = map;
  var H = rows.length, W = rows[0].length;
  var DIRS = { right: [1, 0], left: [-1, 0], up: [0, -1], down: [0, 1] };
  var hx = 0, hy = 0, gems = {}, gemsTotal = 0, trace = [], steps = 0, dead = null;
  for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
    var ch = rows[y].charAt(x);
    if (ch === "S") { hx = x; hy = y; }
    if (ch === "*") { gems[x + "," + y] = true; gemsTotal++; }
  }
  function kindAt(x, y) {
    if (x < 0 || y < 0 || x >= W || y >= H) return "edge";
    var ch = rows[y].charAt(x);
    if (ch === "#") return "wall";
    if (ch === "~") return "water";
    if (ch === "^") return "spike";
    if (ch === "G") return "goal";
    if (gems[x + "," + y]) return "gem";
    return "floor";
  }
  function dirOf(d) {
    var v = DIRS[String(d).toLowerCase()];
    if (!v) throw new Error('Unknown direction "' + d + '" - use "right", "left", "up" or "down".');
    return v;
  }
  function tick() {
    steps++;
    if (steps > ${MAX_STEPS}) throw new Error("Your hero is out of energy after ${MAX_STEPS} actions - is there a loop that never ends?");
  }
  function over() { if (dead) throw new Error("${GAME_OVER}"); }
  function move(d) {
    over(); tick();
    var v = dirOf(d), dir = String(d).toLowerCase();
    var nx = hx + v[0], ny = hy + v[1], k = kindAt(nx, ny);
    if (k === "edge" || k === "wall" || k === "water") {
      trace.push({ t: "bump", x: hx, y: hy, dir: dir, why: k });
      return false;
    }
    hx = nx; hy = ny;
    trace.push({ t: "move", x: hx, y: hy, dir: dir });
    if (k === "gem") { delete gems[hx + "," + hy]; trace.push({ t: "gem", x: hx, y: hy }); }
    if (k === "spike") {
      dead = "You stepped on a spike!";
      trace.push({ t: "dead", x: hx, y: hy, why: dead });
      throw new Error("${GAME_OVER}");
    }
    return true;
  }
  var api = {
    moveRight: function () { return move("right"); },
    moveLeft: function () { return move("left"); },
    moveUp: function () { return move("up"); },
    moveDown: function () { return move("down"); },
    move: move,
    look: function (d) { var v = dirOf(d); return kindAt(hx + v[0], hy + v[1]); },
    isClear: function (d) { var v = dirOf(d), k = kindAt(hx + v[0], hy + v[1]); return k === "floor" || k === "gem" || k === "goal"; },
    atGoal: function () { return kindAt(hx, hy) === "goal"; },
    gemsLeft: function () { return Object.keys(gems).length; },
    heroX: function () { return hx; },
    heroY: function () { return hy; },
    say: function (t) { tick(); trace.push({ t: "say", text: String(t), x: hx, y: hy }); },
  };
  function result() {
    return { trace: trace, x: hx, y: hy, atGoal: kindAt(hx, hy) === "goal", gemsLeft: Object.keys(gems).length, gemsTotal: gemsTotal, dead: dead, steps: steps };
  }
  return { api: api, result: result };
}
`;

export function createWorld(map: string[]): World {
  return new Function(`${ENGINE_SRC}\nreturn createWorld;`)()(map) as World;
}

/** Non-blank, non-comment lines that aren't just closing brackets: a fair "how long is your program" count. */
export function countCodeLines(code: string, lang: "python" | "javascript"): number {
  const comment = lang === "python" ? /^\s*#/ : /^\s*\/\//;
  return code
    .split("\n")
    .filter((l) => l.trim() !== "" && !comment.test(l) && !/^[\s})\];,]*$/.test(l))
    .length;
}

/** Run a JavaScript program against a map inside a Worker (killable on infinite loops). */
const JS_TIMEOUT_MS = 3000;

const JS_WORKER_SRC = `
${ENGINE_SRC}
self.onmessage = function (e) {
  var map = e.data.map, code = e.data.code, names = e.data.names;
  var world = createWorld(map), error = null;
  try {
    var fn = new Function(names.join(","), "'use strict';\\n" + code);
    fn.apply(null, names.map(function (n) { return world.api[n]; }));
  } catch (err) {
    error = String(err && err.message ? err.message : err);
  }
  self.postMessage({ result: world.result(), error: error });
};
`;

export interface PlayOutcome {
  result: WorldResult;
  /** Friendly error text, or null when the program ran to the end (or the hero died, which is reported via result.dead). */
  error: string | null;
}

export function runJsLevel(map: string[], code: string): Promise<PlayOutcome> {
  return new Promise((resolve) => {
    let url = "";
    let worker: Worker;
    try {
      url = URL.createObjectURL(new Blob([JS_WORKER_SRC], { type: "text/javascript" }));
      worker = new Worker(url);
    } catch (err) {
      resolve({ result: emptyResult(), error: `Couldn't start the JavaScript runtime: ${String(err)}` });
      return;
    }
    const done = (o: PlayOutcome) => {
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve(o);
    };
    const timer = setTimeout(
      () => done({ result: emptyResult(), error: "Timed out - check for a loop that never ends (like while (true))." }),
      JS_TIMEOUT_MS
    );
    worker.onmessage = (e: MessageEvent<PlayOutcome>) => {
      const { result, error } = e.data;
      done({ result, error: error === GAME_OVER ? null : error });
    };
    worker.onerror = (e) => done({ result: emptyResult(), error: e.message || "The program crashed." });
    worker.postMessage({ map, code, names: API_NAMES.map((n) => n[0]) });
  });
}

export function emptyResult(): WorldResult {
  return { trace: [], x: 0, y: 0, atGoal: false, gemsLeft: 0, gemsTotal: 0, dead: null, steps: 0 };
}

// ── Python (Pyodide) ────────────────────────────────────────────────


const PY_PRELUDE = `
import sys

class _TooLong(Exception):
    pass

_lines = 0
def _guard(frame, event, arg):
    global _lines
    _lines += 1
    if _lines > 200000:
        raise _TooLong("Your program ran for too long - check for a loop that never ends.")
    return _guard

def _run_user_code(src):
    sys.settrace(_guard)
    try:
        ns = {k: v for k, v in globals().items() if not k.startswith("_") and k != "sys"}
        ns["__name__"] = "__main__"
        exec(compile(src, "<your code>", "exec"), ns)
    finally:
        sys.settrace(None)
`;

function friendlyPythonError(raw: string): string {
  const lines = raw.trim().split("\n").filter(Boolean);
  const last = lines[lines.length - 1] ?? raw;
  const lineNo = [...raw.matchAll(/<your code>", line (\d+)/g)].pop()?.[1];
  const msg = last.replace(/^(\w+\.)*(\w+Error|Exception|_TooLong):\s*/, (_m, _p, name) => (name === "_TooLong" ? "" : `${name}: `));
  return lineNo ? `Line ${lineNo}: ${msg}` : msg;
}

export async function runPyLevel(map: string[], code: string): Promise<PlayOutcome> {
  const world = createWorld(map);
  let py;
  try {
    py = await loadPyodideOnce();
  } catch (err) {
    return { result: emptyResult(), error: err instanceof Error ? err.message : String(err) };
  }
  // Bind this run's world functions as globals (a registered module would be cached from the first run).
  for (const [camel, snake] of API_NAMES) py.globals.set(snake, world.api[camel]);
  py.setStdout({ batched: () => {} });
  py.setStderr({ batched: () => {} });
  let error: string | null = null;
  try {
    await py.runPythonAsync(PY_PRELUDE);
    py.globals.set("_src", code);
    await py.runPythonAsync("_run_user_code(_src)");
  } catch (err) {
    const raw = err instanceof Error ? err.message : String(err);
    error = raw.includes(GAME_OVER) ? null : friendlyPythonError(raw);
  }
  return { result: world.result(), error };
}

export function runLevelCode(lang: "python" | "javascript", map: string[], code: string): Promise<PlayOutcome> {
  return lang === "python" ? runPyLevel(map, code) : runJsLevel(map, code);
}

/** Run a plain Python script (Game Lab) and capture what it prints. Guarded against infinite loops. */
export async function runPyScript(code: string): Promise<{ output: string; error: string | null }> {
  let py;
  try {
    py = await loadPyodideOnce();
  } catch (err) {
    return { output: "", error: err instanceof Error ? err.message : String(err) };
  }
  const out: string[] = [];
  py.setStdout({ batched: (s) => out.push(s) });
  py.setStderr({ batched: (s) => out.push(s) });
  try {
    await py.runPythonAsync(`
import sys
class _TooLong(Exception):
    pass
_n = 0
def _g(frame, event, arg):
    global _n
    _n += 1
    if _n > 400000:
        raise _TooLong("Your program ran for too long - check for a loop that never ends.")
    return _g
def _go(src):
    sys.settrace(_g)
    try:
        exec(compile(src, "<your code>", "exec"), {"__name__": "__main__"})
    finally:
        sys.settrace(None)
`);
    py.globals.set("_lab_src", code);
    await py.runPythonAsync("_go(_lab_src)");
    return { output: out.join("\n"), error: null };
  } catch (err) {
    return { output: out.join("\n"), error: friendlyPythonError(err instanceof Error ? err.message : String(err)) };
  }
}
