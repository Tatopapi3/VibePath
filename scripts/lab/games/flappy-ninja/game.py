# 🥷 FLAPPY NINJA: press SPACE (or the up arrow, or click) to flap. Fly through the gaps!
# Gravity pulls the ninja down all the time; every flap kicks him upward.
# After Game Over, press R to play again.

# ---------- TRY CHANGING THESE (drag the sliders!) ----------
gravity = 0.35       # @slider 0.1 0.8 0.05
flap_power = 6       # @slider 3 10 0.5
gap_size = 110       # @slider 70 200
pipe_speed = 2.5     # @slider 1 6 0.5
pipe_spacing = 200   # @slider 140 320
# ------------------------------------------------------------

pipe_width = 50
ground_y = height - 20
ninja = {"x": 90, "y": 140, "size": 32, "vy": 0}   # vy = speed up/down (negative = up)
pipes = []           # every pipe is a dict with x, gap_y, scored. gap_y is where the gap starts
started = False      # the game waits for your first flap

game.background = "#38bdf8"

def setup():
    add_pipe()

def update():
    global started
    flapped = key_pressed("space") or key_pressed("up") or mouse.pressed
    if not started:
        if not flapped:
            return               # wait for the first flap
        started = True
    if flapped:
        ninja["vy"] = -flap_power    # kick upward
        sound("jump")
    ninja["vy"] += gravity           # gravity speeds us up downward
    ninja["y"] += ninja["vy"]

    if ninja["y"] < 0:               # bumped the ceiling: stop there
        ninja["y"] = 0
        ninja["vy"] = 0
    if ninja["y"] + ninja["size"] > ground_y:
        crash("You hit the ground!")
    move_pipes()

def add_pipe():
    pipes.append({"x": width, "gap_y": rand_int(40, ground_y - gap_size - 40), "scored": False})

def move_pipes():
    global pipes
    if pipes[-1]["x"] < width - pipe_spacing:
        add_pipe()

    for pipe in pipes:
        pipe["x"] -= pipe_speed
        if not pipe["scored"] and pipe["x"] + pipe_width < ninja["x"]:   # we flew past it
            pipe["scored"] = True
            game.score += 1
            sound("coin")
        if touches_pipe(pipe):
            crash("Ouch!")
    pipes = [p for p in pipes if p["x"] > -pipe_width]

def touches_pipe(pipe):
    body = {"x": ninja["x"] + 4, "y": ninja["y"] + 4, "w": ninja["size"] - 8, "h": ninja["size"] - 8}
    top = {"x": pipe["x"], "y": 0, "w": pipe_width, "h": pipe["gap_y"]}
    bottom_y = pipe["gap_y"] + gap_size
    bottom = {"x": pipe["x"], "y": bottom_y, "w": pipe_width, "h": ground_y - bottom_y}
    return hit(body, top) or hit(body, bottom)

def crash(message):
    if game.over:
        return
    sound("hit")
    game.lose(message)

def draw():
    # a few clouds drifting by
    for i in range(3):
        cx = width + 60 - ((game.frame * 0.4 + i * 190) % (width + 120))
        circle(cx, 60 + i * 35, 22, "#e0f2fe")
        circle(cx + 22, 66 + i * 35, 18, "#e0f2fe")

    for pipe in pipes:
        bottom_y = pipe["gap_y"] + gap_size
        rect(pipe["x"], 0, pipe_width, pipe["gap_y"], "#22c55e")
        rect(pipe["x"] - 4, pipe["gap_y"] - 14, pipe_width + 8, 14, "#16a34a")
        rect(pipe["x"], bottom_y, pipe_width, ground_y - bottom_y, "#22c55e")
        rect(pipe["x"] - 4, bottom_y, pipe_width + 8, 14, "#16a34a")

    rect(0, ground_y, width, 20, "#a16207")
    rect(0, ground_y, width, 5, "#65a30d")

    sprite("ninja", ninja["x"], ninja["y"], ninja["size"])

    if not started:
        text("Press SPACE, up arrow or click to start", width / 2, 70, "#0c4a6e", 14, "center")
