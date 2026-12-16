// 🧱 BREAKOUT: ← → keys (or the mouse) move the paddle. SPACE (or a click) launches the ball.
// Smash every brick without letting the ball fall! Press ▶ Run after you edit.
//   • update() moves the paddle and the ball and breaks bricks
//   • draw()   paints the bricks, the sparks, the paddle and the ball

// ---------- TRY CHANGING THESE (drag the sliders!) ----------
const paddleWidth = 70;      // @slider 30 140
const paddleSpeed = 6;       // @slider 3 10
const ballSpeed = 4;         // @slider 2 7
const speedUp = 0.05;        // @slider 0 0.3 0.05
const brickRows = 5;         // @slider 2 8
const pointsPerBrick = 10;   // @slider 1 50
const startLives = 3;        // @slider 1 9
// ------------------------------------------------------------

game.background = "#0b1226";

const rowColors = ["#ef4444", "#f97316", "#facc15", "#22c55e", "#06b6d4", "#6366f1", "#a855f7", "#ec4899"];
const paddle = { x: 205, y: 292, w: paddleWidth, h: 10 };
const ball = { x: 0, y: 0, w: 8, h: 8, vx: 0, vy: 0 };

let bricks = [];       // every brick still standing
let sparks = [];       // little pieces that fly out when a brick breaks
let launched = false;  // false = the ball is resting on the paddle
let broken = 0;        // bricks broken so far: the ball speeds up as this grows
let lastMouseX = 0;

function setup() {
  game.lives = startLives;
  buildBricks();
  resetBall();
}

// A grid of bricks: 9 columns and `brickRows` rows.
function buildBricks() {
  bricks = [];
  for (let row = 0; row < brickRows; row++) {
    for (let col = 0; col < 9; col++) {
      bricks.push({ x: 26 + col * 48, y: 44 + row * 20, w: 44, h: 16, color: rowColors[row] });
    }
  }
}

function resetBall() {
  launched = false;
  ball.vx = 0;
  ball.vy = 0;
}

function launch() {
  launched = true;
  ball.vx = choice([-1, 1]) * ballSpeed * 0.5;
  ball.vy = -ballSpeed;
  sound("jump");
}

function update() {
  movePaddle();
  moveSparks();
  if (!launched) {
    ball.x = paddle.x + paddle.w / 2 - ball.w / 2;   // ride on the paddle
    ball.y = paddle.y - ball.h;
    if (keyPressed("space") || mouse.pressed) launch();
    return;
  }
  moveBall();
}

function movePaddle() {
  if (keyDown("left")) paddle.x -= paddleSpeed;
  if (keyDown("right")) paddle.x += paddleSpeed;
  if (mouse.x !== lastMouseX) {        // the mouse took over
    paddle.x = mouse.x - paddle.w / 2;
    lastMouseX = mouse.x;
  }
  paddle.x = clamp(paddle.x, 0, width - paddle.w);
}

function moveBall() {
  // Move sideways first, then up/down. That way we know WHICH side of a brick we hit.
  ball.x += ball.vx;
  if (ball.x < 0) { ball.x = 0; ball.vx = Math.abs(ball.vx); beep(300, 30); }
  if (ball.x > width - ball.w) { ball.x = width - ball.w; ball.vx = -Math.abs(ball.vx); beep(300, 30); }
  let b = brickAtBall();
  if (b) { breakBrick(b); ball.vx = -ball.vx; }

  ball.y += ball.vy;
  if (ball.y < 0) { ball.y = 0; ball.vy = Math.abs(ball.vy); beep(300, 30); }
  b = brickAtBall();
  if (b) { breakBrick(b); ball.vy = -ball.vy; }

  if (ball.vy > 0 && hit(ball, paddle)) bouncePaddle();
  if (ball.y > height) loseLife();
}

// The first brick the ball is touching (or null).
function brickAtBall() {
  for (const b of bricks) {
    if (hit(ball, b)) return b;
  }
  return null;
}

function breakBrick(b) {
  bricks = bricks.filter((other) => other !== b);
  broken++;
  game.score += pointsPerBrick;
  sound("coin");
  for (let i = 0; i < 6; i++) {
    sparks.push({ x: b.x + b.w / 2, y: b.y + b.h / 2, vx: rand(-2, 2), vy: rand(-3, 0), life: 20, color: b.color });
  }
  if (bricks.length === 0) game.win("You cleared every brick!");
}

// Where the ball lands on the paddle decides which way it flies.
function bouncePaddle() {
  const speed = Math.min(ballSpeed + broken * speedUp, 8);
  const offset = (ball.x + ball.w / 2 - (paddle.x + paddle.w / 2)) / (paddle.w / 2);   // -1 left ... +1 right
  ball.vx = offset * speed * 0.9 + rand(-0.3, 0.3);
  if (Math.abs(ball.vx) < 0.5) ball.vx = ball.vx < 0 ? -0.5 : 0.5;   // never go perfectly straight up
  ball.vy = -speed;
  ball.y = paddle.y - ball.h;
  sound("click");
}

function loseLife() {
  game.lives--;
  sound("hit");
  if (game.lives <= 0) game.lose("Out of balls");
  else resetBall();
}

function moveSparks() {
  for (const s of sparks) {
    s.x += s.vx;
    s.y += s.vy;
    s.vy += 0.2;
    s.life--;
  }
  sparks = sparks.filter((s) => s.life > 0);
}

function draw() {
  for (const b of bricks) {
    rect(b.x, b.y, b.w, b.h, b.color);
    rect(b.x, b.y, b.w, 3, "rgba(255, 255, 255, 0.3)");   // a shiny top edge
  }
  for (const s of sparks) rect(s.x, s.y, 3, 3, s.color);

  rect(paddle.x, paddle.y, paddle.w, paddle.h, "#38bdf8");
  circle(ball.x + 4, ball.y + 4, 4, "#ffffff");

  if (!launched) text("← → or the mouse: move   SPACE or click: launch", width / 2, 250, "#94a3b8", 14, "center");
}
