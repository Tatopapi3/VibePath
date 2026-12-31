// Game Lab "Break it" sandbox: deliberate-mistake experiments, plain-English error explanations and recommendations.
// Pure functions (no I/O) so they can be unit tested: every experiment is checked against the real game code in
// tests/labbreak.test.ts (it must change the code, and the JavaScript ones must really fail in the engine).
import type { Lang } from "./quest";

export interface BreakExperiment {
  id: string;
  title: string;
  /** What we change, in plain words. */
  change: string;
  /** What the learner should expect to see. */
  expect: string;
  /** "error" shows a red message; "freeze" is the stuck-loop watchdog. */
  outcome: "error" | "freeze";
  apply: (code: string) => string | null;
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** A name the player declared (const/let/var/function/def or a top-level assignment) that is used at least twice. */
export function declaredName(code: string, lang: Lang): string | null {
  const re = lang === "python" ? /^([a-z_][a-z0-9_]*)\s*=(?!=)/gm : /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=/g;
  const skip = new Set(["game", "mouse", "width", "height"]);
  let m: RegExpExecArray | null;
  while ((m = re.exec(code))) {
    const name = m[1];
    if (skip.has(name)) continue;
    const uses = code.match(new RegExp(`\\b${escapeRe(name)}\\b`, "g"))?.length ?? 0;
    if (uses >= 3) return name;
  }
  return null;
}

/** Insert a line at the start of the body of `update()`. */
export function insertInUpdate(code: string, lang: Lang, line: string): string | null {
  if (lang === "python") {
    const m = code.match(/^def update\(\)\s*:[^\n]*\n(?:[ \t]*(?:global|nonlocal)[^\n]*\n)*/m);
    if (!m || m.index === undefined) return null;
    const at = m.index + m[0].length;
    return code.slice(0, at) + "    " + line + "\n" + code.slice(at);
  }
  const m = code.match(/function\s+update\s*\(\s*\)\s*\{/);
  if (!m || m.index === undefined) return null;
  const at = m.index + m[0].length;
  return code.slice(0, at) + "\n  " + line + code.slice(at);
}

const JS: BreakExperiment[] = [
  {
    id: "js-typo", title: "Misspell a name", change: "Adds a line to update() that uses a misspelled copy of one of your variable names.",
    expect: "A red ReferenceError saying the misspelled name is not defined. The game stops.", outcome: "error",
    apply: (code) => { const name = declaredName(code, "javascript"); return name ? insertInUpdate(code, "javascript", `${name}s;`) : null; },
  },
  {
    id: "js-missing-paren", title: "Forget a closing bracket", change: "Deletes the first ) that ends a condition or a function header.",
    expect: "A SyntaxError before the game even starts. The computer can't read the code.", outcome: "error",
    apply: (code) => { const m = code.match(/\)(\s*\{)/); return m && m.index !== undefined ? code.slice(0, m.index) + code.slice(m.index + 1) : null; },
  },
  {
    id: "js-missing-brace", title: "Forget the last }", change: "Deletes the final } in the file.",
    expect: "A SyntaxError about the code ending too soon (a { was never closed).", outcome: "error",
    apply: (code) => { const i = code.lastIndexOf("}"); return i < 0 ? null : code.slice(0, i) + code.slice(i + 1); },
  },
  {
    id: "js-undefined-fn", title: "Call a function that doesn't exist", change: "Adds a call to a made-up function at the top of update().",
    expect: "A ReferenceError, every frame, naming the missing function.", outcome: "error",
    apply: (code) => insertInUpdate(code, "javascript", "flyToTheMoon();"),
  },
  {
    id: "js-null", title: "Use something that is empty", change: "Adds code that reads a property of null.",
    expect: "A TypeError: it can't read a property of null.", outcome: "error",
    apply: (code) => insertInUpdate(code, "javascript", "const nothing = null; nothing.x = 1;"),
  },
  {
    id: "js-const", title: "Change a constant", change: "Adds a line that tries to give a const a new value.",
    expect: "A TypeError: assignment to a constant variable.", outcome: "error",
    apply: (code) => insertInUpdate(code, "javascript", "const lockedIn = 1; lockedIn = 2;"),
  },
  {
    id: "js-loop", title: "A loop that never ends", change: "Adds while (true) {} to update().",
    expect: "The game freezes. The watchdog notices and says it stopped responding. Nothing is harmed.", outcome: "freeze",
    apply: (code) => insertInUpdate(code, "javascript", "while (true) {}"),
  },
];

const PY: BreakExperiment[] = [
  {
    id: "py-typo", title: "Misspell a name", change: "Adds a line to update() that uses a misspelled copy of one of your variable names.",
    expect: "A NameError saying the misspelled name is not defined.", outcome: "error",
    apply: (code) => { const name = declaredName(code, "python"); return name ? insertInUpdate(code, "python", `${name}s`) : null; },
  },
  {
    id: "py-colon", title: "Forget a colon", change: "Deletes the colon at the end of the first def or if line.",
    expect: "A SyntaxError pointing at that line: Python expected a colon.", outcome: "error",
    apply: (code) => { const m = code.match(/^([ \t]*(?:def|if|for|while)\b[^\n#]*?):([ \t]*(?:#[^\n]*)?)$/m); return m && m.index !== undefined ? code.replace(m[0], `${m[1]}${m[2]}`) : null; },
  },
  {
    id: "py-indent", title: "Break the indentation", change: "Moves the first line inside def update() back to the left edge.",
    expect: "An IndentationError: Python expected an indented block.", outcome: "error",
    apply: (code) => { const m = code.match(/^(def update\(\)\s*:[^\n]*\n)([ \t]+)(\S[^\n]*\n)/m); return m && m.index !== undefined ? code.replace(m[0], `${m[1]}${m[3]}`) : null; },
  },
  {
    id: "py-global", title: "Forget global", change: "Removes the global line from update().",
    expect: "An UnboundLocalError (or NameError): Python thinks the variable is brand new inside the function.", outcome: "error",
    apply: (code) => (/^[ \t]*global [^\n]+\n/m.test(code) ? code.replace(/^[ \t]*global [^\n]+\n/m, "") : null),
  },
  {
    id: "py-zero", title: "Divide by zero", change: "Adds 1 / 0 to update().",
    expect: "A ZeroDivisionError. Python refuses to divide by zero.", outcome: "error",
    apply: (code) => insertInUpdate(code, "python", "broken = 1 / 0"),
  },
  {
    id: "py-type", title: "Add a word to a number", change: "Adds \"score: \" + 1 to update().",
    expect: "A TypeError: Python can't add text and a number with +.", outcome: "error",
    apply: (code) => insertInUpdate(code, "python", 'broken = "score: " + 1'),
  },
  {
    id: "py-loop", title: "A loop that never ends", change: "Adds while True: pass to update().",
    expect: "The game freezes and the watchdog says it stopped responding.", outcome: "freeze",
    apply: (code) => insertInUpdate(code, "python", "while True:\n        pass"),
  },
];

/** The experiments that fit this code (an experiment that can't change anything is left out). */
export function breakExperiments(code: string, lang: Lang): (BreakExperiment & { broken: string })[] {
  const out: (BreakExperiment & { broken: string })[] = [];
  for (const e of lang === "python" ? PY : JS) {
    const broken = e.apply(code);
    if (broken && broken !== code) out.push({ ...e, broken });
  }
  return out;
}

export interface ErrorHelp { name: string; plain: string; fix: string }

const HELP: [RegExp, ErrorHelp][] = [
  [/ReferenceError|NameError|is not defined/i, { name: "A name that doesn't exist", plain: "The code uses a name (a variable or function) that was never created. It is almost always a typo, or the name is declared somewhere the code can't see.", fix: "Compare the name in the message with where you created it. Check capital letters and spelling." }],
  [/UnboundLocalError|referenced before assignment/i, { name: "A variable used before it exists here", plain: "Inside a function, Python treats a name you assign to as a brand-new local variable, so it can't also read the old one.", fix: "Add a line like  global x  at the top of the function for the variables you change." }],
  [/IndentationError|expected an indented block|unexpected indent/i, { name: "Indentation is off", plain: "In Python, the spaces at the start of a line say which block it belongs to. This line has the wrong amount.", fix: "Line up everything inside a def, if or loop with the same number of spaces (4 is standard)." }],
  [/SyntaxError.*(colon|':')|expected ':'/i, { name: "A missing colon", plain: "Python needs a colon at the end of def, if, for and while lines.", fix: "Add the colon back at the end of the line the message points to." }],
  [/Unexpected end of input|missing \)|unterminated|expected '\)'|was never closed|Unexpected token|Unexpected identifier|SyntaxError|Invalid or unexpected token/i, { name: "The code can't be read", plain: "A bracket, quote or brace was opened and never closed (or something is in the wrong place), so the computer can't make sense of the file.", fix: "Look at the line in the message and the line above it. Count your ( ) { } [ ] and quotes: each one needs a partner." }],
  [/Assignment to constant|constant variable/i, { name: "Changing a const", plain: "const means \"this name never gets a new value\". Assigning to it again is not allowed.", fix: "Use let instead of const for values that change." }],
  [/Cannot read propert|Cannot set propert|of null|of undefined|NoneType|AttributeError/i, { name: "Using something that is empty", plain: "The code asked for a property of something that is null, undefined or None, so there is nothing to read.", fix: "Check where that value is set. Is it created before you use it, and does it have that property?" }],
  [/is not a function|TypeError.*not callable/i, { name: "Calling something that isn't a function", plain: "You put () after something that isn't a function, or the function name is misspelled.", fix: "Check the name and that it is defined as a function." }],
  [/ZeroDivisionError|division by zero/i, { name: "Dividing by zero", plain: "Dividing by zero has no answer, so Python stops.", fix: "Make sure the number you divide by can never be 0, or check for it first with an if." }],
  [/TypeError/i, { name: "Mixing the wrong kinds of values", plain: "An operation got a kind of value it can't use, for example adding text and a number.", fix: "Convert first, for example str(score) in Python or String(score) in JavaScript." }],
  [/IndexError|out of range|KeyError/i, { name: "Asking for something that isn't there", plain: "The list has fewer items than that position, or the dictionary has no such key.", fix: "Check the length of the list or the keys first." }],
  [/no sprite called/i, { name: "Unknown sprite", plain: "The sprite name isn't one of the built-in characters.", fix: "Pick a name from the list in the message." }],
];

export function explainError(message: string | null | undefined): ErrorHelp | null {
  if (!message) return null;
  for (const [re, help] of HELP) if (re.test(message)) return help;
  return { name: "Something went wrong", plain: "The game stopped because of a mistake in the code.", fix: "Read the line number in the message, look at that line and the one above it, and ask the tutor if you're stuck." };
}

export interface Recommendation { id: string; kind: "try" | "break" | "build"; title: string; body: string; snippet?: string }

export interface CodeFeatures { sound: boolean; mouse: boolean; lives: boolean; score: boolean; sliders: boolean; list: boolean; random: boolean; sprite: boolean; text: boolean }

export function detectFeatures(code: string, lang: Lang): CodeFeatures {
  const t = code;
  return {
    sound: /\b(sound|beep)\s*\(/.test(t),
    mouse: /\bmouse\./.test(t),
    lives: /game\.lives/.test(t),
    score: /game\.score/.test(t),
    sliders: /@slider/.test(t),
    list: lang === "python" ? /\.append\(|=\s*\[/.test(t) : /\.push\(|=\s*\[/.test(t),
    random: /\b(rand|rand_int|randInt)\s*\(/.test(t),
    sprite: /\b(sprite|emoji)\s*\(/.test(t),
    text: /\btext\s*\(/.test(t),
  };
}

const PER_GAME: Record<string, Recommendation[]> = {
  sandbox: [
    { id: "sb-second", kind: "build", title: "Add a second character", body: "Draw a slime that follows the ninja, one frame at a time. Hint: move its x toward player.x a little each update().", snippet: 'sprite("slime", 100, 100, 32)' },
    { id: "sb-bounds", kind: "break", title: "Remove the clamp", body: "Delete the two clamp lines and walk off the screen. Now you know what they were protecting." },
  ],
  "star-catcher": [
    { id: "sc-fall", kind: "try", title: "Change gravity", body: "Make fallSpeed 5, then 0.5. How does the game feel? Which one would you want in level 10?" },
    { id: "sc-bomb", kind: "build", title: "Add a bomb", body: "Every so often drop something that costs a life if you catch it. Copy the star code and change what happens in the hit." },
    { id: "sc-break", kind: "break", title: "Break the list", body: "Remove the line that adds new stars and see what the game does when the list is always empty." },
  ],
  snake: [
    { id: "sn-speed", kind: "try", title: "Make it faster as you grow", body: "Shorten the delay between moves each time the snake eats, so the game gets harder." },
    { id: "sn-wrap", kind: "build", title: "Walls that wrap around", body: "Instead of dying at the edge, come out the other side. Which comparison do you change?" },
  ],
  "flappy-ninja": [
    { id: "fn-grav", kind: "try", title: "Change gravity", body: "Find the gravity number and halve it. Then double it. Why does a small change feel so big?" },
    { id: "fn-gap", kind: "break", title: "Make the gap impossible", body: "Shrink the pipe gap to nothing. What does the game do? How would you test difficulty instead?" },
  ],
  pong: [
    { id: "pg-ai", kind: "try", title: "Make the AI worse (or unbeatable)", body: "Find the opponent's speed. Slow it down, then speed it up. Where is the sweet spot?" },
    { id: "pg-ball", kind: "build", title: "A second ball", body: "Add another ball object and update it in the same way. What do you have to repeat?" },
  ],
  breakout: [
    { id: "bo-rows", kind: "try", title: "More rows of bricks", body: "Change the row count. How does the loop that builds the wall change the game?" },
    { id: "bo-life", kind: "build", title: "Extra life brick", body: "Make one brick colour give a life when it breaks." },
  ],
  "gem-jumper": [
    { id: "gj-jump", kind: "try", title: "Change the jump", body: "Make the jump higher, then lower. What changes about which platforms you can reach?" },
    { id: "gj-break", kind: "break", title: "Remove gravity", body: "Set gravity to 0 and play. Why does the ninja float?" },
  ],
  "slime-blaster": [
    { id: "sl-cool", kind: "try", title: "Change the shoot cooldown", body: "Make firing faster or slower. What does that do to the balance of the game?" },
    { id: "sl-boss", kind: "build", title: "A boss", body: "After wave 3, add one big enemy that needs many hits." },
  ],
  "guess-bot": [{ id: "gb-range", kind: "try", title: "Bigger range", body: "Change the top number to 1,000,000. How many guesses does binary search still need?" }],
  "dice-duel": [{ id: "dd-sides", kind: "try", title: "Different dice", body: "Change the dice to 20 sides. Who wins more now?" }],
  "treasure-hunt": [{ id: "th-map", kind: "build", title: "Add a trap", body: "Put a trap tile in the map. What should happen when the player steps on it?" }],
};

/** Suggestions for this game and what its code does and doesn't use yet. */
export function recommend(gameId: string, lang: Lang, code: string, isText: boolean): Recommendation[] {
  const f = detectFeatures(code, lang);
  const out: Recommendation[] = [...(PER_GAME[gameId] ?? [])];
  if (!isText) {
    if (!f.sound) out.push({ id: "gen-sound", kind: "build", title: "Add a sound effect", body: "Play a sound when something good (or bad) happens. Use sound(\"coin\"), sound(\"hit\") or sound(\"win\") inside an if.", snippet: lang === "python" ? 'sound("coin")' : 'sound("coin");' });
    if (!f.lives) out.push({ id: "gen-lives", kind: "build", title: "Add lives", body: "Set game.lives in setup(), take one away when you get hit, and end the game at 0.", snippet: lang === "python" ? "game.lives = 3" : "game.lives = 3;" });
    if (!f.score) out.push({ id: "gen-score", kind: "build", title: "Keep a score", body: "Add one to game.score when the player does something right. The score shows on its own.", snippet: lang === "python" ? "game.score += 1" : "game.score += 1;" });
    if (!f.text) out.push({ id: "gen-text", kind: "build", title: "Write words on screen", body: "Show the player instructions or a message with text().", snippet: lang === "python" ? 'text("Hello!", 10, 20, "#ffffff", 16)' : 'text("Hello!", 10, 20, "#ffffff", 16);' });
    if (!f.random) out.push({ id: "gen-rand", kind: "try", title: "Add some luck", body: "Use rand() or randInt() so each play is a little different.", snippet: lang === "python" ? "x = rand_int(0, width)" : "const x = randInt(0, width);" });
    if (f.sliders) out.push({ id: "gen-sliders", kind: "try", title: "Drag the sliders in the main game", body: "Numbers with a // @slider comment turn into sliders. Change one, watch the game, then ask: what is this number for?" });
  }
  out.push({ id: "gen-comment", kind: "break", title: "Comment out one line", body: lang === "python" ? "Put a # in front of one line and run. Did the game break, change, or stay the same? That tells you what the line does." : "Put // in front of one line and run. Did the game break, change, or stay the same? That tells you what the line does." });
  return out.slice(0, 8);
}
