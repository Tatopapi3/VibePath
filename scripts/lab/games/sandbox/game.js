// 🧪 SANDBOX: a blank game to build on. Move the ninja with the arrow keys, then make it yours!
// The engine calls update() and then draw() 60 times every second. Press ▶ Run after you edit.
//   • update() = change numbers (move things, count points)
//   • draw()   = paint the screen (the screen is wiped for you each frame)
// Click "Docs" to see everything you can call: rect, circle, sprite, text, keyDown, sound...

// ---------- TRY CHANGING THESE (drag the sliders!) ----------
const player = {
  x: 224,
  y: 140,
  size: 32,    // @slider 16 96
  speed: 4,    // @slider 1 10
};
// ------------------------------------------------------------

game.background = "#101a33";

function update() {
  if (keyDown("left"))  player.x -= player.speed;
  if (keyDown("right")) player.x += player.speed;
  if (keyDown("up"))    player.y -= player.speed;
  if (keyDown("down"))  player.y += player.speed;

  player.x = clamp(player.x, 0, width - player.size);
  player.y = clamp(player.y, 0, height - player.size);

  if (keyPressed("space")) {
    sound("jump");
    game.score += 1;
  }
}

function draw() {
  sprite("ninja", player.x, player.y, player.size);
  text("Arrow keys move. Space scores a point.", 10, height - 24, "#94a3b8", 14);
}
