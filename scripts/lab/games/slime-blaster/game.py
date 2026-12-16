# 🛸 SLIME BLASTER: shoot the slimes and bats before they reach the red line!
# Left / Right move. Hold Space to shoot. Survive 3 waves to win.
# Slimes march sideways and step down. Some of them drop bombs, so keep moving!

# ---------- TRY CHANGING THESE (drag the sliders!) ----------
player_speed = 5    # @slider 2 9 1
shoot_delay = 15    # @slider 5 40 1
bullet_speed = 8    # @slider 3 14 1
enemy_speed = 1     # @slider 0.5 3 0.5
bomb_delay = 80     # @slider 30 200 10
total_waves = 3     # @slider 1 6 1
# ------------------------------------------------------------

danger_line = 272   # an enemy that reaches this line costs a life

player = {}
bullets = []
bombs = []
enemies = []
particles = []
wave = 1
direction = 1
cooldown = 0
banner = 0
flash = 0

def setup():
    global player, bullets, bombs, particles, wave, cooldown, flash
    game.background = "#0a0f24"
    game.lives = 3
    player = {"x": 224, "y": 280, "w": 32, "h": 32, "hurt": 0}
    bullets = []
    bombs = []
    particles = []
    wave = 1
    cooldown = 0
    flash = 0
    spawn_wave()

# A wave is a grid of enemies. Later waves have more rows and tougher bats (2 hits).
def spawn_wave():
    global enemies, direction, banner
    enemies = []
    direction = 1
    banner = 90
    rows = min(wave + 1, 5)
    for r in range(rows):
        for c in range(6):
            kind = "bat" if r < wave - 1 else "slime"
            hp = 2 if kind == "bat" else 1
            enemies.append({"x": 40 + c * 44, "y": 40 + r * 36, "w": 28, "h": 28, "kind": kind, "hp": hp})

def update():
    global flash, banner
    if flash > 0:
        flash -= 1
    if player["hurt"] > 0:
        player["hurt"] -= 1
    move_player()
    shoot()
    move_bullets()
    if banner > 0:
        banner -= 1                 # enemies wait while the wave banner shows
    else:
        move_enemies()
        drop_bombs()
    move_bombs()
    check_bullet_hits()
    check_breach()
    update_particles()
    check_wave_clear()

# -- player --
def move_player():
    if key_down("left"):
        player["x"] -= player_speed
    if key_down("right"):
        player["x"] += player_speed
    player["x"] = clamp(player["x"], 0, width - player["w"])

def shoot():
    global cooldown
    cooldown -= 1
    if key_down("space") and cooldown <= 0:
        bullets.append({"x": player["x"] + 14, "y": player["y"], "w": 4, "h": 12})
        cooldown = shoot_delay
        sound("shoot")

def move_bullets():
    global bullets
    for b in bullets:
        b["y"] -= bullet_speed
    bullets = [b for b in bullets if b["y"] > -12]

# -- enemies --
def move_enemies():
    global direction
    speed = enemy_speed * (1 + 0.3 * (wave - 1))   # each wave is a bit faster
    at_edge = False
    for e in enemies:
        e["x"] += speed * direction
        if e["x"] < 4 or e["x"] + e["w"] > width - 4:
            at_edge = True
    if at_edge:
        direction = -direction
        for e in enemies:
            e["x"] -= speed * -direction   # undo the step that went too far
            e["y"] += 14                   # and step down

def drop_bombs():
    delay = max(20, int(bomb_delay / (1 + 0.3 * (wave - 1))))
    if game.frame % delay == 0 and len(enemies) > 0:
        e = choice(enemies)
        bombs.append({"x": e["x"] + 11, "y": e["y"] + e["h"], "w": 6, "h": 12})

def move_bombs():
    global bombs
    for b in bombs:
        b["y"] += 3
        if hit(b, player):
            b["y"] = 999                   # used up
            if player["hurt"] == 0:
                player["hurt"] = 60
                lose_life()
    bombs = [b for b in bombs if b["y"] < height]

# -- hits --
def check_bullet_hits():
    global bullets, enemies
    flying = []
    for b in bullets:
        spent = False
        for e in enemies:
            if e["hp"] <= 0 or not hit(b, e):
                continue
            e["hp"] -= 1
            spent = True
            if e["hp"] <= 0:
                game.score += 20 if e["kind"] == "bat" else 10
                explode(e["x"] + 14, e["y"] + 14, 12, "#c4b5fd" if e["kind"] == "bat" else "#86efac")
                sound("coin")
            else:
                explode(b["x"], b["y"], 4, "#ffffff")
            break
        if not spent:
            flying.append(b)
    bullets = flying
    enemies = [e for e in enemies if e["hp"] > 0]

def check_breach():
    global enemies
    for e in enemies:
        if e["y"] + e["h"] >= danger_line:
            e["hp"] = 0
            explode(e["x"] + 14, e["y"] + 14, 12, "#fb7185")
            lose_life()
    enemies = [e for e in enemies if e["hp"] > 0]

def lose_life():
    global flash
    game.lives -= 1
    flash = 12
    sound("hit")

def check_wave_clear():
    global wave
    if len(enemies) > 0 or banner > 0:
        return
    if wave >= total_waves:
        sound("win")
        game.win("All " + str(total_waves) + " waves cleared!")
    else:
        wave += 1
        game.score += 50                   # wave bonus
        sound("powerup")
        spawn_wave()

# -- little explosions --
def explode(x, y, count, color):
    for i in range(count):
        particles.append({"x": x, "y": y, "vx": rand(-3, 3), "vy": rand(-3, 3), "life": rand_int(15, 30), "color": color})

def update_particles():
    global particles
    for p in particles:
        p["x"] += p["vx"]
        p["y"] += p["vy"]
        p["life"] -= 1
    particles = [p for p in particles if p["life"] > 0]

# -- drawing --
def draw():
    if flash > 0:
        rect(0, 0, width, height, "#3b1020")
    line(0, danger_line, width, danger_line, "#7f1d1d", 1)
    for e in enemies:
        sprite(e["kind"], e["x"], e["y"], e["w"])
    for b in bullets:
        rect(b["x"], b["y"], b["w"], b["h"], "#fde047")
    for b in bombs:
        rect(b["x"], b["y"], b["w"], b["h"], "#fb7185")
    for p in particles:
        rect(p["x"], p["y"], 3, 3, p["color"])
    if player["hurt"] % 8 < 4:
        sprite("ninja", player["x"], player["y"], player["w"])
    text("Wave " + str(wave) + "/" + str(total_waves), width / 2, 8, "#94a3b8", 14, "center")
    if banner > 0:
        text("Wave " + str(wave), width / 2, 140, "#facc15", 32, "center")
    if game.time < 4:
        text("Left / Right move, hold Space to shoot", width / 2, 245, "#e2e8f0", 14, "center")
