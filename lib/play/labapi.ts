// Game Lab API: one tiny game engine, the same in JavaScript and Python.
// This spec drives the in-app cheat sheet AND the tests (every entry must exist in the JS engine and in the Python shim).

export const LAB_WIDTH = 480;
export const LAB_HEIGHT = 320;
export const LAB_FPS = 60;

export const LAB_KEYS = ["left", "right", "up", "down", "space", "enter", "shift", "a-z", "0-9"] as const;
export const LAB_SOUNDS = ["coin", "hit", "jump", "shoot", "win", "lose", "click", "powerup"] as const;
export const LAB_SPRITES = ["ninja", "slime", "wolf", "golem", "oni", "bat", "treant", "mushroom", "crystal", "dragon", "sensei", "gem", "ruby", "bomb"] as const;

export type LabGroup = "Your game" | "Drawing" | "Input" | "Collisions & math" | "Sound" | "Game state";

export interface LabApiEntry {
  /** JavaScript name. */
  js: string;
  /** Python name (snake_case). */
  py: string;
  group: LabGroup;
  /** Signature shown in the docs, JS first. */
  jsSig: string;
  pySig: string;
  doc: string;
  /** "fn" entries are callable globals; "prop" entries are attributes of game/mouse. */
  kind: "fn" | "prop";
}

const fn = (group: LabGroup, js: string, py: string, jsSig: string, pySig: string, doc: string): LabApiEntry => ({ js, py, group, jsSig, pySig, doc, kind: "fn" });
const prop = (group: LabGroup, name: string, doc: string, sig = name): LabApiEntry => ({ js: name, py: name, group, jsSig: sig, pySig: sig, doc, kind: "prop" });

export const LAB_API: LabApiEntry[] = [
  // ---- the three functions YOU write
  fn("Your game", "setup", "setup", "function setup() { }", "def setup():", "Optional. Runs once when the game starts (and after every restart)."),
  fn("Your game", "update", "update", "function update() { }", "def update():", "Runs 60 times a second. Move things, check keys, count points. Do NOT draw here."),
  fn("Your game", "draw", "draw", "function draw() { }", "def draw():", "Runs after update() every frame. Draw everything: the screen is wiped first."),

  // ---- drawing (x, y is the top-left corner, like a ruler; circles use their centre)
  fn("Drawing", "clear", "clear", "clear(color)", "clear(color)", "Fill the whole screen with a colour. (The screen is already cleared for you each frame.)"),
  fn("Drawing", "rect", "rect", "rect(x, y, w, h, color)", "rect(x, y, w, h, color)", "A filled rectangle. x, y is its top-left corner."),
  fn("Drawing", "circle", "circle", "circle(x, y, r, color)", "circle(x, y, r, color)", "A filled circle. x, y is its CENTRE."),
  fn("Drawing", "line", "line", "line(x1, y1, x2, y2, color, width)", "line(x1, y1, x2, y2, color, width)", "A straight line. width is optional (default 2)."),
  fn("Drawing", "text", "text", 'text("Hi", x, y, color, size, align)', 'text("Hi", x, y, color, size, align)', 'Write words. color, size and align ("left", "center", "right") are optional.'),
  fn("Drawing", "sprite", "sprite", 'sprite("ninja", x, y, size, flip)', 'sprite("ninja", x, y, size, flip)', "Draw a pixel-art character. size is optional (default 32). flip mirrors it left-right."),
  fn("Drawing", "emoji", "emoji", 'emoji("🍎", x, y, size)', 'emoji("🍎", x, y, size)', "Draw an emoji in a size × size square at x, y."),
  fn("Drawing", "pixels", "pixels", "pixels(rows, palette, x, y, size)", "pixels(rows, palette, x, y, size)", 'Draw your own pixel art: rows is a list of strings, palette maps each letter to a colour ("." = empty).'),

  // ---- input
  fn("Input", "keyDown", "key_down", 'keyDown("left")', 'key_down("left")', 'True while the key is held. Keys: "left" "right" "up" "down" "space" "enter" "shift", letters "a".."z" and digits.'),
  fn("Input", "keyPressed", "key_pressed", 'keyPressed("space")', 'key_pressed("space")', "True only on the single frame the key goes down. Great for jumping and shooting."),
  prop("Input", "mouse.x", "Where the mouse is (0 to 480) inside the game.", "mouse.x"),
  prop("Input", "mouse.y", "Where the mouse is (0 to 320) inside the game.", "mouse.y"),
  prop("Input", "mouse.down", "True while a mouse button is held.", "mouse.down"),
  prop("Input", "mouse.pressed", "True only on the frame the mouse is clicked.", "mouse.pressed"),

  // ---- collisions & math
  fn("Collisions & math", "hit", "hit", "hit(a, b)", "hit(a, b)", "True if two boxes touch. Each needs x, y, w, h (JS objects / Python dicts or objects)."),
  fn("Collisions & math", "overlap", "overlap", "overlap(x1, y1, w1, h1, x2, y2, w2, h2)", "overlap(x1, y1, w1, h1, x2, y2, w2, h2)", "Same as hit() but with plain numbers."),
  fn("Collisions & math", "distance", "distance", "distance(x1, y1, x2, y2)", "distance(x1, y1, x2, y2)", "How far apart two points are."),
  fn("Collisions & math", "rand", "rand", "rand(min, max)", "rand(min, max)", "A random decimal number from min up to max."),
  fn("Collisions & math", "randInt", "rand_int", "randInt(min, max)", "rand_int(min, max)", "A random whole number from min to max (both included)."),
  fn("Collisions & math", "choice", "choice", "choice(list)", "choice(list)", "A random item from a list."),
  fn("Collisions & math", "clamp", "clamp", "clamp(value, low, high)", "clamp(value, low, high)", "Keeps value between low and high."),

  // ---- sound
  fn("Sound", "sound", "sound", 'sound("coin")', 'sound("coin")', "Play a built-in effect: coin, hit, jump, shoot, win, lose, click, powerup."),
  fn("Sound", "beep", "beep", "beep(pitch, ms)", "beep(pitch, ms)", "Play your own note. pitch is in Hz (440 = A), ms is how long."),

  // ---- game state
  prop("Game state", "game.score", "Your points. Change it and it shows in the corner. Your best score is remembered."),
  prop("Game state", "game.lives", "Lives left. Set it to 3 to show hearts; the game ends if it reaches 0 after being set."),
  prop("Game state", "game.best", "Your best score ever on this game (read only)."),
  prop("Game state", "game.frame", "How many frames have passed (60 per second)."),
  prop("Game state", "game.time", "Seconds since the game started."),
  prop("Game state", "game.background", 'The screen colour, e.g. game.background = "#102040".'),
  prop("Game state", "game.hud", "Set to false to hide the score and lives display and draw your own."),
  prop("Game state", "game.over", "True once the game has ended (read only)."),
  prop("Game state", "game.won", "True if the player won (read only)."),
  { js: "game.lose", py: "game.lose", group: "Game state", jsSig: 'game.lose("Too slow!")', pySig: 'game.lose("Too slow!")', doc: "End the game as a loss. The message is optional.", kind: "fn" },
  { js: "game.win", py: "game.win", group: "Game state", jsSig: 'game.win("You did it!")', pySig: 'game.win("You did it!")', doc: "End the game as a win. The message is optional.", kind: "fn" },
  { js: "game.restart", py: "game.restart", group: "Game state", jsSig: "game.restart()", pySig: "game.restart()", doc: "Start again from the top. (Players can also press R.)", kind: "fn" },
];

/** Names of the callable globals that the engine hands to user code, per language. */
export const labFnNames = (lang: "javascript" | "python") =>
  LAB_API.filter((e) => e.kind === "fn" && !e.js.includes(".") && !["setup", "update", "draw"].includes(e.js)).map((e) => (lang === "python" ? e.py : e.js));

export type LabMissionCheck =
  | { kind: "score"; n: number }
  | { kind: "win" }
  | { kind: "survive"; seconds: number }
  | { kind: "lives"; n: number }
  | { kind: "manual" };

export interface LabMission {
  text: string;
  level: "beginner" | "medium" | "hard";
  check: LabMissionCheck;
}

export type LabGameKind = "canvas" | "text";

export interface LabGameDef {
  id: string;
  kind: LabGameKind;
  title: string;
  emoji: string;
  blurb: string;
  /** What students learn by remixing it. */
  skills: string[];
  missions: Record<"python" | "javascript", LabMission[]>;
  code: Record<"python" | "javascript", string>;
}

/** What the worker reports back to the page. */
export type LabMsg =
  | { type: "ready" }
  | { type: "started" }
  | { type: "loading"; what: string }
  | { type: "beat" }
  | { type: "log"; text: string; level?: "log" | "error" }
  | { type: "error"; message: string; line: number | null }
  | { type: "state"; score: number; lives: number; over: boolean; won: boolean; time: number; best: number }
  | { type: "best"; value: number }
  | { type: "sound"; name?: string; freq?: number; ms?: number };
