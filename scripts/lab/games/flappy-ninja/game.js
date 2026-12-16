// 🥷 FLAPPY NINJA: press SPACE (or ↑, or click) to flap. Fly through the gaps!
// Gravity pulls the ninja down all the time; every flap kicks him upward.
// After Game Over, press R to play again.

// ---------- TRY CHANGING THESE (drag the sliders!) ----------
const gravity = 0.35;      // @slider 0.1 0.8 0.05
const flapPower = 6;       // @slider 3 10 0.5
const gapSize = 110;       // @slider 70 200
const pipeSpeed = 2.5;     // @slider 1 6 0.5
const pipeSpacing = 200;   // @slider 140 320
// ------------------------------------------------------------

const pipeWidth = 50;
const groundY = height - 20;
const ninja = { x: 90, y: 140, size: 32, vy: 0 };   // vy = speed up/down (negative = up)
let pipes = [];            // every pipe is { x, gapY, scored }. gapY is where the gap starts
let started = false;       // the game waits for your first flap

game.background = "#38bdf8";

function setup() {
  addPipe();
}

function update() {
  const flapped = keyPressed("space") || keyPressed("up") || mouse.pressed;
  if (!started) {
    if (!flapped) return;      // wait for the first flap
    started = true;
  }
  if (flapped) {
    ninja.vy = -flapPower;     // kick upward
    sound("jump");
  }
  ninja.vy += gravity;         // gravity speeds us up downward
  ninja.y += ninja.vy;

  if (ninja.y < 0) {           // bumped the ceiling: stop there
    ninja.y = 0;
    ninja.vy = 0;
  }
  if (ninja.y + ninja.size > groundY) {
    crash("You hit the ground!");
  }
  movePipes();
}

function addPipe() {
  pipes.push({ x: width, gapY: randInt(40, groundY - gapSize - 40), scored: false });
}

function movePipes() {
  if (pipes[pipes.length - 1].x < width - pipeSpacing) addPipe();

  for (const pipe of pipes) {
    pipe.x -= pipeSpeed;
    if (!pipe.scored && pipe.x + pipeWidth < ninja.x) {   // we flew past it
      pipe.scored = true;
      game.score += 1;
      sound("coin");
    }
    if (touchesPipe(pipe)) crash("Ouch!");
  }
  pipes = pipes.filter((p) => p.x > -pipeWidth);
}

function touchesPipe(pipe) {
  const body = { x: ninja.x + 4, y: ninja.y + 4, w: ninja.size - 8, h: ninja.size - 8 };
  const top = { x: pipe.x, y: 0, w: pipeWidth, h: pipe.gapY };
  const bottomY = pipe.gapY + gapSize;
  const bottom = { x: pipe.x, y: bottomY, w: pipeWidth, h: groundY - bottomY };
  return hit(body, top) || hit(body, bottom);
}

function crash(message) {
  if (game.over) return;
  sound("hit");
  game.lose(message);
}

function draw() {
  // a few clouds drifting by
  for (let i = 0; i < 3; i++) {
    const cx = width + 60 - ((game.frame * 0.4 + i * 190) % (width + 120));
    circle(cx, 60 + i * 35, 22, "#e0f2fe");
    circle(cx + 22, 66 + i * 35, 18, "#e0f2fe");
  }

  for (const pipe of pipes) {
    const bottomY = pipe.gapY + gapSize;
    rect(pipe.x, 0, pipeWidth, pipe.gapY, "#22c55e");
    rect(pipe.x - 4, pipe.gapY - 14, pipeWidth + 8, 14, "#16a34a");
    rect(pipe.x, bottomY, pipeWidth, groundY - bottomY, "#22c55e");
    rect(pipe.x - 4, bottomY, pipeWidth + 8, 14, "#16a34a");
  }

  rect(0, groundY, width, 20, "#a16207");
  rect(0, groundY, width, 5, "#65a30d");

  sprite("ninja", ninja.x, ninja.y, ninja.size);

  if (!started) {
    text("Press SPACE, ↑ or click to start", width / 2, 70, "#0c4a6e", 14, "center");
  }
}
