// ⭐ STAR CATCHER: slide the basket to catch the falling stars. Miss too many and it's game over!
// Controls: ← → keys (or move the mouse). After Game Over, press R to play again.
// update() moves things and counts points. draw() paints the screen.

// ---------- TRY CHANGING THESE (drag the sliders!) ----------
const basketWidth = 80;  // @slider 40 160
const basketSpeed = 6;   // @slider 2 12
let fallSpeed = 2;       // @slider 1 6 0.5
const spawnEvery = 50;   // @slider 20 120
const startLives = 3;    // @slider 1 9
// ------------------------------------------------------------

const starSize = 28;
const basketY = height - 30;
let basketX = width / 2;   // the middle of the basket
let lastMouseX = -1;
let stars = [];            // every falling star is { x, y, w, h }
let pops = [];             // little "+1" messages that float up

game.background = "#0b1020";

function setup() {
  game.lives = startLives;
}

function update() {
  moveBasket();
  if (game.frame % spawnEvery === 0) {
    stars.push({ x: rand(10, width - starSize - 10), y: -starSize, w: starSize, h: starSize });
  }
  moveStars();
  for (const p of pops) p.age += 1;
  pops = pops.filter((p) => p.age < 30);
}

function basketBox() {
  return { x: basketX - basketWidth / 2, y: basketY, w: basketWidth, h: 14 };
}

function moveBasket() {
  if (keyDown("left")) basketX -= basketSpeed;
  if (keyDown("right")) basketX += basketSpeed;
  if (mouse.x !== lastMouseX) {            // the mouse moved, so follow it
    if (lastMouseX !== -1) basketX = mouse.x;
    lastMouseX = mouse.x;
  }
  basketX = clamp(basketX, basketWidth / 2, width - basketWidth / 2);
}

function moveStars() {
  const stillFalling = [];
  for (const star of stars) {
    star.y += fallSpeed;
    if (hit(star, basketBox())) {          // caught it!
      game.score += 1;
      fallSpeed = Math.min(fallSpeed + 0.05, 7);   // a little faster every catch
      pops.push({ x: star.x, y: basketY - 10, age: 0 });
      sound("coin");
    } else if (star.y > height) {          // it fell off the bottom
      game.lives -= 1;
      sound("hit");
    } else {
      stillFalling.push(star);
    }
  }
  stars = stillFalling;
}

function draw() {
  for (const star of stars) emoji("⭐", star.x, star.y, starSize);

  const b = basketBox();
  rect(b.x, b.y, b.w, b.h, "#a78bfa");
  rect(b.x, b.y, b.w, 4, "#c4b5fd");

  for (const p of pops) text("+1", p.x, p.y - p.age, "#fde047", 16);

  if (game.time < 4) {
    text("← → or the mouse to move", width / 2, 60, "#94a3b8", 14, "center");
  }
}
