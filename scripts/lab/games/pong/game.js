// 🏓 PONG: ↑ ↓ keys (or the mouse) move your paddle. Beat the AI to 7 points!
// Press ▶ Run after you edit. Drag the sliders to tune the game while you play.
//   • update() moves the paddles and the ball, and checks for points
//   • draw()   paints the court, the paddles, the ball and the score

// ---------- TRY CHANGING THESE (drag the sliders!) ----------
const paddleHeight = 60;  // @slider 30 120
const playerSpeed = 5;    // @slider 2 9
const ballSpeed = 4;      // @slider 2 8
const aiSpeed = 3;        // @slider 1 6
const winPoints = 7;      // @slider 1 15
// ------------------------------------------------------------

game.background = "#0f172a";

const paddleWidth = 10;
const ballSize = 10;
const player = { x: 20, y: 130, w: paddleWidth, h: paddleHeight };
const ai = { x: 450, y: 130, w: paddleWidth, h: paddleHeight };
const ball = { x: 235, y: 155, w: ballSize, h: ballSize, vx: 0, vy: 0 };

let playerPoints = 0;
let aiPoints = 0;
let hits = 0;        // paddle hits in this rally: the ball speeds up with each one
let serveTimer = 0;  // short pause before each serve
let flash = 0;       // makes the ball flash white after a hit
let lastMouseY = 0;
let trail = [];      // the last few ball positions, for the glowing tail

function setup() {
  serve(1);
}

// Put the ball in the middle and send it toward `direction` (1 = AI, -1 = you).
function serve(direction) {
  ball.x = width / 2 - ballSize / 2;
  ball.y = rand(100, 200);
  ball.vx = direction * ballSpeed;
  ball.vy = choice([-1, 1]) * rand(1, 2.5);
  hits = 0;
  trail = [];
  serveTimer = 40;
}

function update() {
  movePlayer();
  moveAI();
  if (flash > 0) flash--;
  if (serveTimer > 0) {
    serveTimer--;
    return;
  }
  moveBall();
}

function movePlayer() {
  if (keyDown("up")) player.y -= playerSpeed;
  if (keyDown("down")) player.y += playerSpeed;
  if (mouse.y !== lastMouseY) {       // the mouse took over
    player.y = mouse.y - paddleHeight / 2;
    lastMouseY = mouse.y;
  }
  player.y = clamp(player.y, 0, height - paddleHeight);
}

function moveAI() {
  // aim for the ball when it comes our way, otherwise drift back to the middle
  let target = height / 2 - ai.h / 2;
  if (ball.vx > 0) target = ball.y + ballSize / 2 - ai.h / 2;
  if (target > ai.y + 4) ai.y += aiSpeed;
  if (target < ai.y - 4) ai.y -= aiSpeed;
  ai.y = clamp(ai.y, 0, height - ai.h);
}

function moveBall() {
  trail.push({ x: ball.x, y: ball.y });
  if (trail.length > 8) trail.shift();

  ball.x += ball.vx;
  ball.y += ball.vy;

  // bounce off the top and bottom walls
  if (ball.y < 0) {
    ball.y = 0;
    ball.vy = Math.abs(ball.vy);
    beep(220, 40);
  }
  if (ball.y > height - ballSize) {
    ball.y = height - ballSize;
    ball.vy = -Math.abs(ball.vy);
    beep(220, 40);
  }

  // paddles (only when the ball is heading toward them)
  if (ball.vx < 0 && hit(ball, player)) bounce(player, 1);
  if (ball.vx > 0 && hit(ball, ai)) bounce(ai, -1);

  // somebody missed?
  if (ball.x < -ballSize) point(false);
  if (ball.x > width) point(true);
}

// Send the ball back. Hitting it with the edge of the paddle makes a steeper angle.
function bounce(paddle, direction) {
  hits++;
  const speed = Math.min(ballSpeed + hits * 0.3, 9);
  const offset = (ball.y + ballSize / 2 - (paddle.y + paddle.h / 2)) / (paddle.h / 2); // -1 top ... +1 bottom
  ball.vx = direction * speed;
  ball.vy = offset * speed * 0.75 + rand(-0.5, 0.5);
  if (Math.abs(ball.vy) < 1) ball.vy = ball.vy < 0 ? -1 : 1;  // never fly perfectly flat
  ball.x = direction === 1 ? paddle.x + paddleWidth : paddle.x - ballSize;
  flash = 6;
  sound("click");
}

function point(playerScored) {
  if (playerScored) {
    playerPoints++;
    game.score = playerPoints;
    sound("coin");
  } else {
    aiPoints++;
    sound("hit");
  }
  if (playerPoints >= winPoints) game.win("You beat the AI " + playerPoints + " to " + aiPoints);
  else if (aiPoints >= winPoints) game.lose("The AI wins " + aiPoints + " to " + playerPoints);
  else serve(playerScored ? 1 : -1);  // serve toward whoever just lost the point
}

function draw() {
  // dashed centre line
  for (let y = 0; y < height; y += 20) rect(width / 2 - 2, y, 4, 10, "#334155");

  // glowing tail, then the ball
  for (let i = 0; i < trail.length; i++) circle(trail[i].x + 5, trail[i].y + 5, 2 + i * 0.4, "rgba(253, 224, 71, 0.25)");
  circle(ball.x + 5, ball.y + 5, 6, flash > 0 ? "#ffffff" : "#fde047");

  rect(player.x, player.y, paddleWidth, paddleHeight, "#38bdf8");
  rect(ai.x, ai.y, paddleWidth, ai.h, "#f472b6");

  // scoreboard: you (ninja) vs the AI (slime)
  sprite("ninja", 140, 28, 32);
  text(playerPoints, 200, 30, "#38bdf8", 32, "center");
  text(aiPoints, 280, 30, "#f472b6", 32, "center");
  sprite("slime", 308, 28, 32);

  if (game.time < 5) text("↑ ↓ or the mouse to move  ·  first to " + winPoints + " wins", width / 2, 296, "#94a3b8", 14, "center");
}
