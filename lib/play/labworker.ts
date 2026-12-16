// Runs Game Lab programs in a Web Worker that draws on an OffscreenCanvas. The player's code (JavaScript or
// Python via Pyodide) never touches the page, so a shared link can't reach cookies, storage or the DOM.
import { labEngine } from "./labengine";
import { LAB_PY_SHIM } from "./labpy";
import { SPRITE_TABLE } from "./labsprites";
import { LAB_HEIGHT, LAB_WIDTH, type LabMsg } from "./labapi";
import { PYODIDE_BASE } from "@/lib/practice/runners";

export function labWorkerSource(): string {
  return `"use strict";
const labEngine = (${labEngine.toString()});
const SPRITES = ${JSON.stringify(SPRITE_TABLE)};
const PY_SHIM = ${JSON.stringify(LAB_PY_SHIM)};
const PY_BASE = ${JSON.stringify(PYODIDE_BASE)};
const W = ${LAB_WIDTH}, H = ${LAB_HEIGHT};
let engine = null, ctx = null, loop = null, runId = 0, py = null, pyLoading = null, lastLang = "javascript", lastCode = "";

function post(m) { self.postMessage(m); }
setInterval(function () { post({ type: "beat" }); }, 400);

function startLoop() {
  stopLoop();
  var last = performance.now(), acc = 0;
  loop = setInterval(function () {
    var now = performance.now();
    acc += Math.min(now - last, 100);
    last = now;
    var n = 0;
    while (acc >= 1000 / 60 && n < 4) { engine.step(); acc -= 1000 / 60; n++; }
    if (n === 4) acc = 0;
  }, 8);
}
function stopLoop() { if (loop) clearInterval(loop); loop = null; }

function ensurePython() {
  if (!pyLoading) {
    pyLoading = (async function () {
      post({ type: "loading", what: "Python" });
      importScripts(PY_BASE + "pyodide.js");
      py = await loadPyodide({ indexURL: PY_BASE });
      py.setStdout({ batched: function (s) { post({ type: "log", text: s }); } });
      py.setStderr({ batched: function (s) { post({ type: "log", text: s, level: "error" }); } });
      var vp = Object.assign({}, engine.api, { game: engine.game, mouse: engine.mouse, fail: engine.fail, setHook: engine.setHook });
      py.globals.set("_vp", vp);
      py.runPython(PY_SHIM);
    })();
    pyLoading.catch(function () { pyLoading = null; });
  }
  return pyLoading;
}

async function runCode(lang, code) {
  stopLoop();
  var id = ++runId;
  lastLang = lang; lastCode = code;
  engine.resetState(); engine.setHooks({}); engine.releaseAll();
  ctx.fillStyle = "#0b1020"; ctx.fillRect(0, 0, W, H);
  if (lang === "javascript") {
    if (engine.loadJs(code)) { engine.start(); startLoop(); }
  } else {
    try { await ensurePython(); } catch (e) { post({ type: "error", message: "Could not load Python: " + (e && e.message ? e.message : e), line: null }); return; }
    if (id !== runId) return;
    var ok = false;
    try { py.globals.set("_vp_src", code); ok = py.runPython("_vp_load(_vp_src)"); }
    catch (e) { engine.fail(e, null); }
    if (id !== runId) return;
    if (ok) { engine.start(); startLoop(); }
  }
  post({ type: "started" });
}

self.onmessage = function (e) {
  var d = e.data;
  if (d.type === "init") {
    ctx = d.canvas.getContext("2d");
    engine = labEngine({ ctx: ctx, width: W, height: H, sprites: SPRITES, best: d.best || 0, post: post, onRestart: function () { runCode(lastLang, lastCode); } });
    post({ type: "ready" });
  } else if (d.type === "run") { runCode(d.lang, d.code); }
  else if (d.type === "input") { if (engine) engine.input(d.ev); }
  else if (d.type === "pause") { stopLoop(); if (engine) engine.releaseAll(); }
  else if (d.type === "resume") { if (engine && !engine.isCrashed()) startLoop(); }
  else if (d.type === "stop") { stopLoop(); }
};
`;
}

export interface LabRunner {
  run(lang: "python" | "javascript", code: string): void;
  input(ev: { kind: "key"; key: string; down: boolean } | { kind: "mouse"; x: number; y: number; down?: boolean }): void;
  pause(): void;
  resume(): void;
  dispose(): void;
}

export function labSupported(): boolean {
  return typeof Worker !== "undefined" && typeof HTMLCanvasElement !== "undefined" && "transferControlToOffscreen" in HTMLCanvasElement.prototype;
}

/** Starts a worker that owns `canvas`. onStuck fires if the game stops responding (e.g. an endless loop). */
export function createLabRunner(canvas: HTMLCanvasElement, best: number, onMsg: (m: LabMsg) => void, onStuck: () => void): LabRunner {
  const url = URL.createObjectURL(new Blob([labWorkerSource()], { type: "text/javascript" }));
  const worker = new Worker(url);
  const off = canvas.transferControlToOffscreen();
  let lastBeat = performance.now();
  let watching = false;
  let loadingPython = false;
  let stuckFired = false;

  worker.onmessage = (e: MessageEvent<LabMsg>) => {
    const m = e.data;
    lastBeat = performance.now();
    if (m.type === "beat") return;
    if (m.type === "loading") loadingPython = true;
    if (m.type === "started" || m.type === "error") loadingPython = false;
    onMsg(m);
  };
  worker.onerror = (e) => {
    onMsg({ type: "error", message: e.message || "The game crashed", line: null });
  };
  worker.postMessage({ type: "init", canvas: off, best }, [off]);

  const timer = setInterval(() => {
    if (watching && !loadingPython && !stuckFired && performance.now() - lastBeat > 3500) {
      stuckFired = true;
      onStuck();
    }
  }, 1000);

  return {
    run(lang, code) {
      watching = true;
      stuckFired = false;
      lastBeat = performance.now();
      worker.postMessage({ type: "run", lang, code });
    },
    input(ev) { worker.postMessage({ type: "input", ev }); },
    pause() { worker.postMessage({ type: "pause" }); },
    resume() { worker.postMessage({ type: "resume" }); },
    dispose() {
      clearInterval(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
    },
  };
}
