# 💎 GEM JUMPER: jump between platforms, grab every gem and dodge the slimes!
# Left / Right move. Up or Space jumps (only when you are standing on something).
# Land on a slime's head to squash it. Collect all the gems to win.
import math

# ---------- TRY CHANGING THESE (drag the sliders!) ----------
gravity = 0.6       # @slider 0.2 1.5 0.1
jump_power = 11     # @slider 6 16 1
move_speed = 4      # @slider 1 8 1
slime_speed = 1.5   # @slider 0 4 0.5
# ------------------------------------------------------------

size = 32           # the ninja is 32 x 32 pixels
floor_y = 288

# Every platform is a dictionary: x, y is the top-left corner.
platforms = [
    {"x": 0, "y": floor_y, "w": 480, "h": 32},   # the floor
    {"x": 80, "y": 216, "w": 100, "h": 12},
    {"x": 240, "y": 160, "w": 100, "h": 12},
    {"x": 380, "y": 210, "w": 90, "h": 12},
    {"x": 20, "y": 146, "w": 100, "h": 12},
    {"x": 300, "y": 90, "w": 100, "h": 12},
]

player = {}
gems = []
slimes = []

def setup():
    global player, gems, slimes
    game.background = "#101a33"
    game.lives = 3
    player = {"x": 20, "y": floor_y - size, "w": size, "h": size, "vy": 0, "on_ground": True, "facing_left": False, "hurt": 0}
    gems = [
        {"x": 40, "y": 260, "w": 24, "h": 24},
        {"x": 440, "y": 260, "w": 24, "h": 24},
        {"x": 120, "y": 188, "w": 24, "h": 24},
        {"x": 280, "y": 132, "w": 24, "h": 24},
        {"x": 410, "y": 182, "w": 24, "h": 24},
        {"x": 60, "y": 118, "w": 24, "h": 24},
        {"x": 340, "y": 62, "w": 24, "h": 24},
    ]
    # left and right are how far each slime walks before turning around
    slimes = [
        {"x": 200, "y": floor_y - 28, "w": 28, "h": 28, "left": 150, "right": 330, "dir": 1, "dead": 0},
        {"x": 400, "y": 210 - 28, "w": 28, "h": 28, "left": 380, "right": 442, "dir": -1, "dead": 0},
    ]

def update():
    move_player()
    apply_gravity()
    collect_gems()
    move_slimes()
    check_slimes()
    if player["hurt"] > 0:
        player["hurt"] -= 1
    if len(gems) == 0:
        sound("win")
        game.win("Every gem collected!")

# -- movement --
def move_player():
    if key_down("left"):
        player["x"] -= move_speed
        player["facing_left"] = True
    if key_down("right"):
        player["x"] += move_speed
        player["facing_left"] = False
    player["x"] = clamp(player["x"], 0, width - size)

    wants_jump = key_pressed("up") or key_pressed("space")
    if wants_jump and player["on_ground"]:
        player["vy"] = -jump_power
        sound("jump")

# -- gravity and landing --
def apply_gravity():
    old_bottom = player["y"] + size
    player["vy"] += gravity
    player["y"] += player["vy"]
    player["on_ground"] = False
    for p in platforms:
        new_bottom = player["y"] + size
        over_platform = player["x"] + size > p["x"] and player["x"] < p["x"] + p["w"]
        crossed_top = old_bottom <= p["y"] and new_bottom >= p["y"]
        # you can jump up through a platform, but you land on top of it when falling
        if player["vy"] >= 0 and over_platform and crossed_top:
            player["y"] = p["y"] - size
            player["vy"] = 0
            player["on_ground"] = True

# -- gems --
def collect_gems():
    for g in list(gems):
        if hit(player, g):
            gems.remove(g)
            game.score += 10
            sound("coin")

# -- slimes --
def move_slimes():
    for s in slimes:
        if s["dead"] > 0:
            s["dead"] -= 1
            continue
        s["x"] += slime_speed * s["dir"]
        if s["x"] < s["left"] or s["x"] > s["right"]:
            s["dir"] = -s["dir"]
            s["x"] = clamp(s["x"], s["left"], s["right"])

def check_slimes():
    for s in slimes:
        if s["dead"] > 0 or not hit(player, s):
            continue
        stomping = player["vy"] > 0 and player["y"] + size - s["y"] < 16
        if stomping:
            s["dead"] = 180         # gone for 3 seconds, then it comes back
            player["vy"] = -7       # bounce!
            game.score += 5
            sound("hit")
        elif player["hurt"] == 0:
            game.lives -= 1
            player["hurt"] = 90     # 1.5 seconds where nothing can hurt you
            player["vy"] = -6
            beep(180, 200)

# -- drawing --
def draw():
    for i, p in enumerate(platforms):
        rect(p["x"], p["y"], p["w"], p["h"], "#1e293b" if i == 0 else "#475569")
        rect(p["x"], p["y"], p["w"], 3, "#94a3b8")
    for g in gems:
        bob = math.sin(game.frame / 10 + g["x"]) * 3
        sprite("gem", g["x"], g["y"] + bob, g["w"])
    for s in slimes:
        if s["dead"] == 0:
            sprite("slime", s["x"], s["y"], s["w"], s["dir"] < 0)
    if player["hurt"] % 8 < 4:
        sprite("ninja", player["x"], player["y"], size, player["facing_left"])
    text("Gems left: " + str(len(gems)), width / 2, 8, "#94a3b8", 14, "center")
    if game.time < 4:
        text("Arrows move, Up / Space jumps", width / 2, 40, "#e2e8f0", 14, "center")
