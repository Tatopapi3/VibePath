/* eslint-disable @typescript-eslint/no-explicit-any */
// Game Lab engine. ONE self-contained function: no imports and no outside references, because the worker
// source is built with `labEngine.toString()` (see labworker.ts). Tests import and run it directly with a fake canvas.
// It owns the game loop, drawing helpers, input, collisions, score/lives, HUD and the game-over overlay, and
// runs JavaScript games itself. Python games drive the same `api` through the shim in labpy.ts.

export interface LabSprite {
  rows: string[];
  palette: Record<string, string>;
}

export interface LabEnv {
  /** A CanvasRenderingContext2D (or a fake with the same methods). */
  ctx: any;
  width: number;
  height: number;
  post: (msg: any) => void;
  sprites: Record<string, LabSprite>;
  /** Best score from a previous session. */
  best?: number;
  /** Called by game.restart() / pressing R: the host re-runs the player's code. */
  onRestart?: () => void;
}

export interface LabHooks {
  setup?: (() => void) | null;
  update?: (() => void) | null;
  draw?: (() => void) | null;
}

export function labEngine(env: LabEnv) {
  const ctx = env.ctx;
  const W = env.width;
  const H = env.height;
  const held: Record<string, boolean> = {};
  const pressedNow: Record<string, boolean> = {};
  const mouse = { x: 0, y: 0, down: false, pressed: false };
  let hooks: LabHooks = {};
  let crashed = false;
  let lastPost = -1;
  let lastBest = env.best || 0;
  let usesLives = false; // true once the player sets lives > 0, so lives = 0 only ends games that use lives
  let overMessage = "";

  const game: any = {
    score: 0,
    lives: 0,
    best: env.best || 0,
    frame: 0,
    time: 0,
    background: "#0b1020",
    hud: true,
    over: false,
    won: false,
    title: "",
    lose(msg?: string) {
      if (game.over) return;
      game.over = true;
      game.won = false;
      overMessage = msg ? String(msg) : "";
      finish();
    },
    win(msg?: string) {
      if (game.over) return;
      game.over = true;
      game.won = true;
      overMessage = msg ? String(msg) : "";
      finish();
    },
    restart() {
      if (env.onRestart) env.onRestart();
    },
  };

  function finish() {
    if (game.score > lastBest) {
      lastBest = game.score;
      game.best = game.score;
      env.post({ type: "best", value: game.score });
    }
    sendState(true);
  }

  function sendState(force?: boolean) {
    if (!force && game.frame - lastPost < 15) return;
    lastPost = game.frame;
    env.post({ type: "state", score: game.score, lives: game.lives, over: game.over, won: game.won, time: game.time, best: game.best });
  }

  const num = (v: any, d: number) => (typeof v === "number" && isFinite(v) ? v : d);
  const col = (c: any, d: string) => (c == null ? d : String(c));

  const api: Record<string, any> = {
    clear(color?: string) {
      ctx.fillStyle = col(color, game.background);
      ctx.fillRect(0, 0, W, H);
    },
    rect(x: number, y: number, w: number, h: number, color?: string) {
      ctx.fillStyle = col(color, "#ffffff");
      ctx.fillRect(x, y, w, h);
    },
    circle(x: number, y: number, r: number, color?: string) {
      ctx.fillStyle = col(color, "#ffffff");
      ctx.beginPath();
      ctx.arc(x, y, Math.max(0, r), 0, Math.PI * 2);
      ctx.fill();
    },
    line(x1: number, y1: number, x2: number, y2: number, color?: string, width?: number) {
      ctx.strokeStyle = col(color, "#ffffff");
      ctx.lineWidth = num(width, 2);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    },
    text(str: any, x: number, y: number, color?: string, size?: number, align?: string) {
      const s = num(size, 16);
      ctx.fillStyle = col(color, "#ffffff");
      ctx.font = s + "px monospace";
      ctx.textAlign = align === "center" || align === "right" ? align : "left";
      ctx.textBaseline = "top";
      ctx.fillText(String(str), x, y);
    },
    emoji(ch: any, x: number, y: number, size?: number) {
      const s = num(size, 32);
      ctx.font = Math.round(s * 0.85) + "px sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillStyle = "#ffffff";
      ctx.fillText(String(ch), x, y);
    },
    pixels(rows: string[], palette: Record<string, string>, x: number, y: number, size?: number, flip?: boolean) {
      if (!rows || !palette) return;
      const n = Math.max(rows.length, 1);
      const widest = rows.reduce((m, r) => Math.max(m, String(r).length), 1);
      const s = num(size, 32);
      const u = s / Math.max(n, widest);
      for (let r = 0; r < rows.length; r++) {
        const row = String(rows[r]);
        for (let c = 0; c < row.length; c++) {
          const color = palette[row[c]];
          if (!color) continue;
          const cx = flip ? row.length - 1 - c : c;
          ctx.fillStyle = color;
          ctx.fillRect(Math.round(x + cx * u), Math.round(y + r * u), Math.ceil(u), Math.ceil(u));
        }
      }
    },
    /** Python bridge: rows joined by newlines + palette as JSON (avoids converting Python lists/dicts). */
    pixelsText(rowsText: string, paletteJson: string, x: number, y: number, size?: number, flip?: boolean) {
      api.pixels(String(rowsText).split("\n"), JSON.parse(paletteJson), x, y, size, flip);
    },
    sprite(name: string, x: number, y: number, size?: number, flip?: boolean) {
      const sp = env.sprites[String(name)];
      if (!sp) throw new Error('There is no sprite called "' + name + '". Try: ' + Object.keys(env.sprites).join(", "));
      api.pixels(sp.rows, sp.palette, x, y, size, flip);
    },
    keyDown(key: string) {
      return !!held[String(key).toLowerCase()];
    },
    keyPressed(key: string) {
      return !!pressedNow[String(key).toLowerCase()];
    },
    overlap(x1: number, y1: number, w1: number, h1: number, x2: number, y2: number, w2: number, h2: number) {
      return x1 < x2 + w2 && x1 + w1 > x2 && y1 < y2 + h2 && y1 + h1 > y2;
    },
    hit(a: any, b: any) {
      if (!a || !b) return false;
      return api.overlap(a.x, a.y, num(a.w, num(a.width, 0)), num(a.h, num(a.height, 0)), b.x, b.y, num(b.w, num(b.width, 0)), num(b.h, num(b.height, 0)));
    },
    distance(x1: number, y1: number, x2: number, y2: number) {
      return Math.sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1));
    },
    rand(min: number, max: number) {
      if (max === undefined) {
        max = min;
        min = 0;
      }
      return min + Math.random() * (max - min);
    },
    randInt(min: number, max: number) {
      if (max === undefined) {
        max = min;
        min = 0;
      }
      return Math.floor(min + Math.random() * (max - min + 1));
    },
    choice(list: any) {
      const arr = Array.from(list || []);
      return arr.length ? arr[Math.floor(Math.random() * arr.length)] : undefined;
    },
    clamp(v: number, lo: number, hi: number) {
      return Math.max(lo, Math.min(hi, v));
    },
    sound(name: string) {
      env.post({ type: "sound", name: String(name) });
    },
    beep(freq: number, ms?: number) {
      env.post({ type: "sound", freq: num(freq, 440), ms: num(ms, 150) });
    },
  };

  function lineOf(err: any): number | null {
    const s = String((err && err.stack) || "");
    // new Function adds a 2-line header and `with(...) {` adds another line; V8 reports <anonymous>:LINE:COL
    // the player's frame looks like `(eval at loadJs (...), <anonymous>:LINE:COL)`; engine frames never end that way
    const m = s.match(/\), <anonymous>:(\d+):\d+/) || s.match(/\n\s*at [^\n]*<anonymous>:(\d+):\d+/) || s.match(/Function:(\d+):\d+/) || s.match(/eval:(\d+):\d+/);
    return m ? Math.max(1, Number(m[1]) - 3) : null;
  }

  function fail(err: any, line?: number | null) {
    if (crashed) return;
    crashed = true;
    const msg = err && err.message ? (err.name && err.name !== "Error" ? err.name + ": " : "") + err.message : String(err);
    env.post({ type: "error", message: msg, line: line === undefined ? lineOf(err) : line });
  }

  /** JavaScript games: run the player's source and pick up setup / update / draw. */
  function loadJs(code: string) {
    crashed = false;
    const scope: any = Object.assign({}, api, {
      game,
      mouse,
      width: W,
      height: H,
      console: {
        log: (...a: any[]) => env.post({ type: "log", text: a.map((x) => (typeof x === "string" ? x : safeJson(x))).join(" ") }),
        error: (...a: any[]) => env.post({ type: "log", text: a.map((x) => (typeof x === "string" ? x : safeJson(x))).join(" "), level: "error" }),
      },
    });
    scope.console.warn = scope.console.log;
    scope.console.info = scope.console.log;
    let fn: any;
    try {
      // `with` lets players declare their own `line`, `text`, `width`... without "already declared" errors
      fn = new Function(
        "__scope",
        "with (__scope) {\n" + code + "\n;return { setup: typeof setup === 'function' ? setup : null, update: typeof update === 'function' ? update : null, draw: typeof draw === 'function' ? draw : null };\n}"
      );
    } catch (e: any) {
      fail(e, null);
      return false;
    }
    try {
      hooks = fn(scope) || {};
    } catch (e: any) {
      fail(e);
      return false;
    }
    return true;
  }

  function safeJson(x: any) {
    try {
      return typeof x === "undefined" ? "undefined" : typeof x === "number" ? String(x) : JSON.stringify(x);
    } catch {
      return String(x);
    }
  }

  /** Python bridge: register one hook (setup / update / draw) as a callable. */
  function setHook(name: string, fn: any) {
    (hooks as any)[name] = fn;
  }

  function setHooks(h: LabHooks) {
    hooks = h || {};
    crashed = false;
  }

  /** Reset score, lives and the frame counter (best score is kept). */
  function resetState() {
    game.score = 0;
    game.lives = 0;
    game.frame = 0;
    game.time = 0;
    game.background = "#0b1020";
    game.hud = true;
    game.over = false;
    game.won = false;
    usesLives = false;
    overMessage = "";
    lastPost = -1;
    for (const k in held) held[k] = false;
  }

  function start() {
    crashed = false;
    try {
      if (hooks.setup) hooks.setup();
    } catch (e: any) {
      fail(e);
    }
    if (game.lives > 0) usesLives = true;
    sendState(true);
  }

  function drawHud() {
    if (!game.hud) return;
    ctx.font = "16px monospace";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("Score " + game.score + (game.best > 0 ? "   Best " + Math.max(game.best, game.score) : ""), 10, 8);
    if (usesLives) {
      ctx.fillStyle = "#fb7185";
      ctx.textAlign = "right";
      ctx.fillText("♥".repeat(Math.max(0, Math.min(10, Math.floor(game.lives)))), W - 10, 8);
    }
  }

  function drawOverlay() {
    ctx.fillStyle = "rgba(2, 6, 23, 0.72)";
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = game.won ? "#facc15" : "#fb7185";
    ctx.font = "bold 30px monospace";
    ctx.fillText(game.won ? "You win!" : "Game over", W / 2, H / 2 - 40);
    ctx.fillStyle = "#ffffff";
    ctx.font = "16px monospace";
    if (overMessage) ctx.fillText(overMessage, W / 2, H / 2 - 6);
    ctx.fillText("Score " + game.score + (game.best ? "   Best " + game.best : ""), W / 2, H / 2 + 20);
    ctx.fillStyle = "#a5b4fc";
    ctx.font = "14px monospace";
    ctx.fillText("Press R or click to play again", W / 2, H / 2 + 52);
  }

  /** One frame: update(), wipe the screen, draw(), HUD, overlay. */
  function step() {
    if (crashed) return;
    game.frame++;
    game.time = game.frame / 60;
    if (game.lives > 0) usesLives = true;
    if (!game.over) {
      try {
        if (hooks.update) hooks.update();
      } catch (e: any) {
        fail(e);
        return;
      }
      if (game.lives > 0) usesLives = true;
      if (usesLives && game.lives <= 0 && !game.over) game.lose("Out of lives");
    }
    api.clear(game.background);
    try {
      if (hooks.draw) hooks.draw();
    } catch (e: any) {
      fail(e);
      return;
    }
    drawHud();
    if (game.over) drawOverlay();
    sendState(false);
    for (const k in pressedNow) pressedNow[k] = false;
    mouse.pressed = false;
  }

  const KEY_NAMES: Record<string, string> = { arrowleft: "left", arrowright: "right", arrowup: "up", arrowdown: "down", " ": "space", spacebar: "space", escape: "esc" };
  const normKey = (k: string) => {
    const l = String(k).toLowerCase();
    return KEY_NAMES[l] || l;
  };

  /** Input from the page: {kind:"key", down, key} | {kind:"mouse", x, y, down?} */
  function input(ev: any) {
    if (!ev) return;
    if (ev.kind === "key") {
      const k = normKey(ev.key);
      if (ev.down) {
        if (!held[k]) pressedNow[k] = true;
        held[k] = true;
        if (k === "r" && game.over) game.restart();
      } else held[k] = false;
    } else if (ev.kind === "mouse") {
      mouse.x = Math.max(0, Math.min(W, ev.x));
      mouse.y = Math.max(0, Math.min(H, ev.y));
      if (ev.down === true) {
        if (!mouse.down) mouse.pressed = true;
        mouse.down = true;
        if (game.over) game.restart();
      } else if (ev.down === false) mouse.down = false;
    }
  }

  function releaseAll() {
    for (const k in held) held[k] = false;
    mouse.down = false;
  }

  return { api, game, mouse, loadJs, setHooks, setHook, resetState, start, step, input, fail, releaseAll, isCrashed: () => crashed };
}

export type LabEngine = ReturnType<typeof labEngine>;
