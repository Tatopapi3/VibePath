// 💎 GEM JUMPER: jump between platforms, grab every gem and dodge the slimes!
// Left / Right move. Up or Space jumps (only when you are standing on something).
// Land on a slime's head to squash it. Collect all the gems to win.

// ---------- TRY CHANGING THESE (drag the sliders!) ----------
const gravity = 0.6;      // @slider 0.2 1.5 0.1
const jumpPower = 11;     // @slider 6 16 1
const moveSpeed = 4;      // @slider 1 8 1
const slimeSpeed = 1.5;   // @slider 0 4 0.5
// ------------------------------------------------------------

const size = 32;          // the ninja is 32 x 32 pixels
const floorY = 288;

// Every platform is a rectangle: x, y is the top-left corner.
const platforms = [
  { x: 0, y: floorY, w: 480, h: 32 },   // the floor
  { x: 80, y: 216, w: 100, h: 12 },
  { x: 240, y: 160, w: 100, h: 12 },
  { x: 380, y: 210, w: 90, h: 12 },
  { x: 20, y: 146, w: 100, h: 12 },
  { x: 300, y: 90, w: 100, h: 12 },
];

let player, gems, slimes;

function setup() {
  game.background = "#101a33";
  game.lives = 3;
  player = { x: 20, y: floorY - size, w: size, h: size, vy: 0, onGround: true, facingLeft: false, hurt: 0 };
  gems = [
    { x: 40, y: 260, w: 24, h: 24 },
    { x: 440, y: 260, w: 24, h: 24 },
    { x: 120, y: 188, w: 24, h: 24 },
    { x: 280, y: 132, w: 24, h: 24 },
    { x: 410, y: 182, w: 24, h: 24 },
    { x: 60, y: 118, w: 24, h: 24 },
    { x: 340, y: 62, w: 24, h: 24 },
  ];
  // left and right are how far each slime walks before turning around
  slimes = [
    { x: 200, y: floorY - 28, w: 28, h: 28, left: 150, right: 330, dir: 1, dead: 0 },
    { x: 400, y: 210 - 28, w: 28, h: 28, left: 380, right: 442, dir: -1, dead: 0 },
  ];
}

function update() {
  movePlayer();
  applyGravity();
  collectGems();
  moveSlimes();
  checkSlimes();
  if (player.hurt > 0) player.hurt--;
  if (gems.length === 0) {
    sound("win");
    game.win("Every gem collected!");
  }
}

// -- movement --
function movePlayer() {
  if (keyDown("left")) { player.x -= moveSpeed; player.facingLeft = true; }
  if (keyDown("right")) { player.x += moveSpeed; player.facingLeft = false; }
  player.x = clamp(player.x, 0, width - size);

  const wantsJump = keyPressed("up") || keyPressed("space");
  if (wantsJump && player.onGround) {
    player.vy = -jumpPower;
    sound("jump");
  }
}

// -- gravity and landing --
function applyGravity() {
  const oldBottom = player.y + size;
  player.vy += gravity;
  player.y += player.vy;
  player.onGround = false;
  for (const p of platforms) {
    const newBottom = player.y + size;
    const overPlatform = player.x + size > p.x && player.x < p.x + p.w;
    const crossedTop = oldBottom <= p.y && newBottom >= p.y;
    // you can jump up through a platform, but you land on top of it when falling
    if (player.vy >= 0 && overPlatform && crossedTop) {
      player.y = p.y - size;
      player.vy = 0;
      player.onGround = true;
    }
  }
}

// -- gems --
function collectGems() {
  for (const g of gems) {
    if (hit(player, g)) {
      game.score += 10;
      sound("coin");
    }
  }
  gems = gems.filter((g) => !hit(player, g));
}

// -- slimes --
function moveSlimes() {
  for (const s of slimes) {
    if (s.dead > 0) { s.dead--; continue; }
    s.x += slimeSpeed * s.dir;
    if (s.x < s.left || s.x > s.right) {
      s.dir = -s.dir;
      s.x = clamp(s.x, s.left, s.right);
    }
  }
}

function checkSlimes() {
  for (const s of slimes) {
    if (s.dead > 0 || !hit(player, s)) continue;
    const stomping = player.vy > 0 && player.y + size - s.y < 16;
    if (stomping) {
      s.dead = 180;         // gone for 3 seconds, then it comes back
      player.vy = -7;       // bounce!
      game.score += 5;
      sound("hit");
    } else if (player.hurt === 0) {
      game.lives -= 1;
      player.hurt = 90;     // 1.5 seconds where nothing can hurt you
      player.vy = -6;
      beep(180, 200);
    }
  }
}

// -- drawing --
function draw() {
  for (const p of platforms) {
    rect(p.x, p.y, p.w, p.h, p === platforms[0] ? "#1e293b" : "#475569");
    rect(p.x, p.y, p.w, 3, "#94a3b8");
  }
  for (const g of gems) {
    const bob = Math.sin(game.frame / 10 + g.x) * 3;
    sprite("gem", g.x, g.y + bob, g.w);
  }
  for (const s of slimes) {
    if (s.dead === 0) sprite("slime", s.x, s.y, s.w, s.dir < 0);
  }
  if (player.hurt % 8 < 4) sprite("ninja", player.x, player.y, size, player.facingLeft);
  text("Gems left: " + gems.length, width / 2, 8, "#94a3b8", 14, "center");
  if (game.time < 4) text("Arrows move, Up / Space jumps", width / 2, 40, "#e2e8f0", 14, "center");
}
