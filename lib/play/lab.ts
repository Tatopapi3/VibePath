// Game Lab: small real games the learner edits and re-runs.
import type { Lang } from "./levels";

export interface LabGame {
  id: string;
  lang: Lang;
  title: string;
  emoji: string;
  blurb: string;
  missions: string[];
  code: string;
}

const STAR_CATCHER = `// ⭐ STAR CATCHER: move with ← → or the mouse. Catch the stars!
const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");

// ---------- TRY CHANGING THESE ----------
const basketWidth = 80;   // wider basket = easier
let fallSpeed = 2;        // how fast stars fall
const spawnEvery = 60;    // frames between new stars (smaller = more stars)
let lives = 3;
// ----------------------------------------

let basketX = canvas.width / 2;
let stars = [];
let score = 0;
let frame = 0;
const keys = {};
addEventListener("keydown", (e) => (keys[e.key] = true));
addEventListener("keyup", (e) => (keys[e.key] = false));
canvas.addEventListener("mousemove", (e) => {
  basketX = e.clientX - canvas.getBoundingClientRect().left;
});

function update() {
  if (lives <= 0) return;
  frame++;
  if (keys["ArrowLeft"]) basketX -= 6;
  if (keys["ArrowRight"]) basketX += 6;
  basketX = Math.max(basketWidth / 2, Math.min(canvas.width - basketWidth / 2, basketX));
  if (frame % spawnEvery === 0) stars.push({ x: 20 + Math.random() * (canvas.width - 40), y: -10 });
  for (const s of stars) s.y += fallSpeed;
  stars = stars.filter((s) => {
    const caught = s.y > canvas.height - 36 && Math.abs(s.x - basketX) < basketWidth / 2;
    if (caught) { score++; fallSpeed += 0.05; return false; }
    if (s.y > canvas.height) { lives--; return false; }
    return true;
  });
}

function draw() {
  ctx.fillStyle = "#0b1020";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#fde047";
  ctx.font = "20px sans-serif";
  for (const s of stars) ctx.fillText("★", s.x - 10, s.y);
  ctx.fillStyle = "#a78bfa";
  ctx.fillRect(basketX - basketWidth / 2, canvas.height - 24, basketWidth, 14);
  ctx.fillStyle = "#fff";
  ctx.font = "16px monospace";
  ctx.fillText("Score " + score + "   Lives " + "♥".repeat(Math.max(lives, 0)), 10, 22);
  if (lives <= 0) {
    ctx.font = "28px monospace";
    ctx.fillText("Game over! Score " + score, 110, 160);
    ctx.font = "14px monospace";
    ctx.fillText("Press Run to play again", 150, 190);
  }
}

function loop() { update(); draw(); requestAnimationFrame(loop); }
loop();
`;

const SNAKE = `// 🐍 SNAKE: arrow keys to steer. Eat the apples, don't hit yourself!
const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");

// ---------- TRY CHANGING THESE ----------
const tile = 20;          // size of each square
const speedMs = 120;      // lower = faster snake
let startLength = 3;      // how long the snake starts
// ----------------------------------------

const cols = canvas.width / tile;
const rows = canvas.height / tile;
let snake = [];
for (let i = 0; i < startLength; i++) snake.push({ x: 5 - i, y: 5 });
let dir = { x: 1, y: 0 };
let apple = { x: 10, y: 8 };
let score = 0;
let alive = true;

addEventListener("keydown", (e) => {
  if (e.key === "ArrowUp" && dir.y === 0) dir = { x: 0, y: -1 };
  if (e.key === "ArrowDown" && dir.y === 0) dir = { x: 0, y: 1 };
  if (e.key === "ArrowLeft" && dir.x === 0) dir = { x: -1, y: 0 };
  if (e.key === "ArrowRight" && dir.x === 0) dir = { x: 1, y: 0 };
});

function step() {
  if (!alive) return;
  const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
  const hitWall = head.x < 0 || head.y < 0 || head.x >= cols || head.y >= rows;
  const hitSelf = snake.some((p) => p.x === head.x && p.y === head.y);
  if (hitWall || hitSelf) { alive = false; return; }
  snake.unshift(head);
  if (head.x === apple.x && head.y === apple.y) {
    score++;
    apple = { x: Math.floor(Math.random() * cols), y: Math.floor(Math.random() * rows) };
  } else {
    snake.pop();
  }
}

function draw() {
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#ef4444";
  ctx.fillRect(apple.x * tile, apple.y * tile, tile - 2, tile - 2);
  ctx.fillStyle = "#34d399";
  for (const p of snake) ctx.fillRect(p.x * tile, p.y * tile, tile - 2, tile - 2);
  ctx.fillStyle = "#fff";
  ctx.font = "16px monospace";
  ctx.fillText("Score " + score, 10, 20);
  if (!alive) ctx.fillText("Game over! Press Run to restart", 90, 160);
}

setInterval(() => { step(); draw(); }, speedMs);
draw();
`;

const FLAPPY = `// 🥷 FLAPPY NINJA: press SPACE (or click) to flap through the gaps.
const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");

// ---------- TRY CHANGING THESE ----------
const gravity = 0.45;     // bigger = falls faster
const flapPower = -7;     // more negative = bigger flap
const gapSize = 110;      // bigger gap = easier
const pipeSpeed = 2.4;
// ----------------------------------------

let y = 150, vy = 0, score = 0, alive = true, frame = 0;
let pipes = [];

function flap() { if (alive) vy = flapPower; }
addEventListener("keydown", (e) => { if (e.code === "Space") { e.preventDefault(); flap(); } });
canvas.addEventListener("mousedown", flap);

function update() {
  if (!alive) return;
  frame++;
  vy += gravity;
  y += vy;
  if (frame % 90 === 0) pipes.push({ x: canvas.width, gapY: 60 + Math.random() * (canvas.height - gapSize - 120), passed: false });
  for (const p of pipes) {
    p.x -= pipeSpeed;
    if (!p.passed && p.x + 40 < 60) { p.passed = true; score++; }
    const hitX = 60 + 24 > p.x && 60 < p.x + 40;
    const hitY = y < p.gapY || y + 24 > p.gapY + gapSize;
    if (hitX && hitY) alive = false;
  }
  pipes = pipes.filter((p) => p.x > -50);
  if (y < 0 || y + 24 > canvas.height) alive = false;
}

function draw() {
  ctx.fillStyle = "#7dd3fc";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#16a34a";
  for (const p of pipes) {
    ctx.fillRect(p.x, 0, 40, p.gapY);
    ctx.fillRect(p.x, p.gapY + gapSize, 40, canvas.height);
  }
  ctx.fillStyle = "#f97316";
  ctx.fillRect(60, y, 24, 24);
  ctx.fillStyle = "#fff";
  ctx.font = "18px monospace";
  ctx.fillText("Score " + score, 10, 24);
  if (!alive) { ctx.fillStyle = "#111"; ctx.fillText("Game over! Press Run to restart", 70, 160); }
}

function loop() { update(); draw(); requestAnimationFrame(loop); }
loop();
`;

const GUESS_BOT = `import random

random.seed(7)            # same "random" numbers every run, so results are comparable

# ---------- TRY CHANGING THESE ----------
low, high = 1, 100        # try 1 and 1000: how many more guesses does the bot need?
# ----------------------------------------

secret = random.randint(low, high)
print(f"I'm thinking of a number between {low} and {high}...")

guesses = 0
while True:
    guess = (low + high) // 2        # the bot always guesses the middle
    guesses += 1
    if guess == secret:
        print(f"Guess #{guesses}: {guess} -> 🎉 Got it!")
        break
    elif guess < secret:
        print(f"Guess #{guesses}: {guess} -> too low")
        low = guess + 1
    else:
        print(f"Guess #{guesses}: {guess} -> too high")
        high = guess - 1

print(f"The bot needed {guesses} guesses.")
`;

const DICE = `import random

random.seed(3)

# ---------- TRY CHANGING THESE ----------
rounds = 5
sides = 6                 # try a 20-sided die
# ----------------------------------------

scores = {"Kai": 0, "Rusty": 0}

for round_number in range(1, rounds + 1):
    for player in scores:
        roll = random.randint(1, sides)
        scores[player] += roll
        note = " 🔥 max roll!" if roll == sides else ""
        print(f"Round {round_number}: {player} rolls {roll}{note}")
    print("   totals:", scores)

winner = max(scores, key=scores.get)
print()
if scores["Kai"] == scores["Rusty"]:
    print("It's a tie!")
else:
    print(f"🏆 {winner} wins with {scores[winner]} points")
`;

const TREASURE = `# Treasure hunt: a text map, a hero (N for ninja), and a list of moves.

# ---------- TRY CHANGING THESE ----------
moves = ["right", "right", "down", "down", "right", "right"]
# ----------------------------------------

grid = [
    list("S...."),
    list(".#..."),
    list("..#.."),
    list("....T"),
]
x, y = 0, 0
treasure = (4, 3)

def show(grid, x, y):
    for r, row in enumerate(grid):
        print("".join("N" if (c, r) == (x, y) else ("." if ch == "S" else ch) for c, ch in enumerate(row)))
    print()

show(grid, x, y)

for move in moves:
    dx, dy = {"right": (1, 0), "left": (-1, 0), "down": (0, 1), "up": (0, -1)}[move]
    nx, ny = x + dx, y + dy
    inside = 0 <= ny < len(grid) and 0 <= nx < len(grid[0])
    if inside and grid[ny][nx] != "#":
        x, y = nx, ny
    else:
        print(f"Bonk! can't go {move}")
    print(f"moved {move}")
    show(grid, x, y)
    if (x, y) == treasure:
        print("💎 You found the treasure!")
        break
else:
    print("The treasure is still out there...")
`;

export const LAB_GAMES: LabGame[] = [
  {
    id: "js-star-catcher", lang: "javascript", title: "Star Catcher", emoji: "⭐",
    blurb: "A real canvas game loop: movement, falling objects, score and lives.",
    missions: ["Make the basket twice as wide", "Make the stars fall faster at the start", "Give the player 5 lives", "Change the star ★ to something else (try an emoji!)"],
    code: STAR_CATCHER,
  },
  {
    id: "js-snake", lang: "javascript", title: "Snake", emoji: "🐍",
    blurb: "Arrays as a moving body, keyboard input and collision checks.",
    missions: ["Make the snake slower or faster", "Start with a 6-long snake", "Make the apple blue", "Score 2 points per apple"],
    code: SNAKE,
  },
  {
    id: "js-flappy-ninja", lang: "javascript", title: "Flappy Ninja", emoji: "🥷",
    blurb: "Gravity, velocity and collisions: the physics behind side-scrollers.",
    missions: ["Make the gap bigger for an easy mode", "Make gravity weaker (moon mode)", "Speed the pipes up", "Change the sky color"],
    code: FLAPPY,
  },
  {
    id: "py-guess-bot", lang: "python", title: "Number Guessing Bot", emoji: "🤖",
    blurb: "while loops, if/elif/else and binary search, the idea behind fast lookups.",
    missions: ["Try a range of 1 to 1000: how many guesses?", "Change the seed to get a different secret", "Make the bot guess low instead of the middle: is it slower?"],
    code: GUESS_BOT,
  },
  {
    id: "py-dice-duel", lang: "python", title: "Dice Duel", emoji: "🎲",
    blurb: "Dictionaries, loops and random numbers: a tiny tournament simulator.",
    missions: ["Play 10 rounds", "Add a third player", "Give a bonus +2 on a max roll"],
    code: DICE,
  },
  {
    id: "py-treasure", lang: "python", title: "Treasure Hunt", emoji: "🗺️",
    blurb: "Lists of lists as a game map, a position, and a loop of moves.",
    missions: ["Fix the moves so the ninja N reaches the treasure T", "Add another wall # to the map", "Make the map bigger"],
    code: TREASURE,
  },
];
