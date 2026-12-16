// 🛸 SLIME BLASTER: shoot the slimes and bats before they reach the red line!
// Left / Right move. Hold Space to shoot. Survive 3 waves to win.
// Slimes march sideways and step down. Some of them drop bombs, so keep moving!

// ---------- TRY CHANGING THESE (drag the sliders!) ----------
const playerSpeed = 5;    // @slider 2 9 1
const shootDelay = 15;    // @slider 5 40 1
const bulletSpeed = 8;    // @slider 3 14 1
const enemySpeed = 1;     // @slider 0.5 3 0.5
const bombDelay = 80;     // @slider 30 200 10
const totalWaves = 3;     // @slider 1 6 1
// ------------------------------------------------------------

const dangerLine = 272;   // an enemy that reaches this line costs a life

let player, bullets, bombs, enemies, particles;
let wave, direction, cooldown, banner, flash;

function setup() {
  game.background = "#0a0f24";
  game.lives = 3;
  player = { x: 224, y: 280, w: 32, h: 32, hurt: 0 };
  bullets = [];
  bombs = [];
  particles = [];
  wave = 1;
  cooldown = 0;
  flash = 0;
  spawnWave();
}

// A wave is a grid of enemies. Later waves have more rows and tougher bats (2 hits).
function spawnWave() {
  enemies = [];
  direction = 1;
  banner = 90;
  const rows = Math.min(wave + 1, 5);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < 6; c++) {
      const kind = r < wave - 1 ? "bat" : "slime";
      enemies.push({ x: 40 + c * 44, y: 40 + r * 36, w: 28, h: 28, kind: kind, hp: kind === "bat" ? 2 : 1 });
    }
  }
}

function update() {
  if (flash > 0) flash--;
  if (player.hurt > 0) player.hurt--;
  movePlayer();
  shoot();
  moveBullets();
  if (banner > 0) {
    banner--;                 // enemies wait while the wave banner shows
  } else {
    moveEnemies();
    dropBombs();
  }
  moveBombs();
  checkBulletHits();
  checkBreach();
  updateParticles();
  checkWaveClear();
}

// -- player --
function movePlayer() {
  if (keyDown("left")) player.x -= playerSpeed;
  if (keyDown("right")) player.x += playerSpeed;
  player.x = clamp(player.x, 0, width - player.w);
}

function shoot() {
  cooldown--;
  if (keyDown("space") && cooldown <= 0) {
    bullets.push({ x: player.x + 14, y: player.y, w: 4, h: 12 });
    cooldown = shootDelay;
    sound("shoot");
  }
}

function moveBullets() {
  for (const b of bullets) b.y -= bulletSpeed;
  bullets = bullets.filter((b) => b.y > -12);
}

// -- enemies --
function moveEnemies() {
  const speed = enemySpeed * (1 + 0.3 * (wave - 1));   // each wave is a bit faster
  let atEdge = false;
  for (const e of enemies) {
    e.x += speed * direction;
    if (e.x < 4 || e.x + e.w > width - 4) atEdge = true;
  }
  if (atEdge) {
    direction = -direction;
    for (const e of enemies) {
      e.x -= speed * -direction;   // undo the step that went too far
      e.y += 14;                   // and step down
    }
  }
}

function dropBombs() {
  const delay = Math.max(20, Math.floor(bombDelay / (1 + 0.3 * (wave - 1))));
  if (game.frame % delay === 0 && enemies.length > 0) {
    const e = choice(enemies);
    bombs.push({ x: e.x + 11, y: e.y + e.h, w: 6, h: 12 });
  }
}

function moveBombs() {
  for (const b of bombs) {
    b.y += 3;
    if (hit(b, player)) {
      b.y = 999;                   // used up
      if (player.hurt === 0) {
        player.hurt = 60;
        loseLife();
      }
    }
  }
  bombs = bombs.filter((b) => b.y < height);
}

// -- hits --
function checkBulletHits() {
  const flying = [];
  for (const b of bullets) {
    let spent = false;
    for (const e of enemies) {
      if (e.hp <= 0 || !hit(b, e)) continue;
      e.hp--;
      spent = true;
      if (e.hp <= 0) {
        game.score += e.kind === "bat" ? 20 : 10;
        explode(e.x + 14, e.y + 14, 12, e.kind === "bat" ? "#c4b5fd" : "#86efac");
        sound("coin");
      } else {
        explode(b.x, b.y, 4, "#ffffff");
      }
      break;
    }
    if (!spent) flying.push(b);
  }
  bullets = flying;
  enemies = enemies.filter((e) => e.hp > 0);
}

function checkBreach() {
  for (const e of enemies) {
    if (e.y + e.h >= dangerLine) {
      e.hp = 0;
      explode(e.x + 14, e.y + 14, 12, "#fb7185");
      loseLife();
    }
  }
  enemies = enemies.filter((e) => e.hp > 0);
}

function loseLife() {
  game.lives -= 1;
  flash = 12;
  sound("hit");
}

function checkWaveClear() {
  if (enemies.length > 0 || banner > 0) return;
  if (wave >= totalWaves) {
    sound("win");
    game.win("All " + totalWaves + " waves cleared!");
  } else {
    wave++;
    game.score += 50;               // wave bonus
    sound("powerup");
    spawnWave();
  }
}

// -- little explosions --
function explode(x, y, count, color) {
  for (let i = 0; i < count; i++) {
    particles.push({ x: x, y: y, vx: rand(-3, 3), vy: rand(-3, 3), life: randInt(15, 30), color: color });
  }
}

function updateParticles() {
  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.life--;
  }
  particles = particles.filter((p) => p.life > 0);
}

// -- drawing --
function draw() {
  if (flash > 0) rect(0, 0, width, height, "#3b1020");
  line(0, dangerLine, width, dangerLine, "#7f1d1d", 1);
  for (const e of enemies) sprite(e.kind, e.x, e.y, e.w);
  for (const b of bullets) rect(b.x, b.y, b.w, b.h, "#fde047");
  for (const b of bombs) rect(b.x, b.y, b.w, b.h, "#fb7185");
  for (const p of particles) rect(p.x, p.y, 3, 3, p.color);
  if (player.hurt % 8 < 4) sprite("ninja", player.x, player.y, player.w);
  text("Wave " + wave + "/" + totalWaves, width / 2, 8, "#94a3b8", 14, "center");
  if (banner > 0) text("Wave " + wave, width / 2, 140, "#facc15", 32, "center");
  if (game.time < 4) text("Left / Right move, hold Space to shoot", width / 2, 245, "#e2e8f0", 14, "center");
}
