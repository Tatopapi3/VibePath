# 🧱 BREAKOUT: ← → keys (or the mouse) move the paddle. SPACE (or a click) launches the ball.
# Smash every brick without letting the ball fall! Press ▶ Run after you edit.
#   * update() moves the paddle and the ball and breaks bricks
#   * draw()   paints the bricks, the sparks, the paddle and the ball

# ---------- TRY CHANGING THESE (drag the sliders!) ----------
paddle_width = 70       # @slider 30 140
paddle_speed = 6        # @slider 3 10
ball_speed = 4          # @slider 2 7
speed_up = 0.05         # @slider 0 0.3 0.05
brick_rows = 5          # @slider 2 8
points_per_brick = 10   # @slider 1 50
start_lives = 3         # @slider 1 9
# ------------------------------------------------------------

game.background = "#0b1226"

row_colors = ["#ef4444", "#f97316", "#facc15", "#22c55e", "#06b6d4", "#6366f1", "#a855f7", "#ec4899"]
paddle = {"x": 205, "y": 292, "w": paddle_width, "h": 10}
ball = {"x": 0, "y": 0, "w": 8, "h": 8, "vx": 0, "vy": 0}

bricks = []        # every brick still standing
sparks = []        # little pieces that fly out when a brick breaks
launched = False   # False = the ball is resting on the paddle
broken = 0         # bricks broken so far: the ball speeds up as this grows
last_mouse_x = 0

def setup():
    game.lives = start_lives
    build_bricks()
    reset_ball()

# A grid of bricks: 9 columns and `brick_rows` rows.
def build_bricks():
    global bricks
    bricks = []
    for row in range(brick_rows):
        for col in range(9):
            bricks.append({"x": 26 + col * 48, "y": 44 + row * 20, "w": 44, "h": 16, "color": row_colors[row]})

def reset_ball():
    global launched
    launched = False
    ball["vx"] = 0
    ball["vy"] = 0

def launch():
    global launched
    launched = True
    ball["vx"] = choice([-1, 1]) * ball_speed * 0.5
    ball["vy"] = -ball_speed
    sound("jump")

def update():
    move_paddle()
    move_sparks()
    if not launched:
        ball["x"] = paddle["x"] + paddle["w"] / 2 - ball["w"] / 2   # ride on the paddle
        ball["y"] = paddle["y"] - ball["h"]
        if key_pressed("space") or mouse.pressed:
            launch()
        return
    move_ball()

def move_paddle():
    global last_mouse_x
    if key_down("left"):
        paddle["x"] -= paddle_speed
    if key_down("right"):
        paddle["x"] += paddle_speed
    if mouse.x != last_mouse_x:        # the mouse took over
        paddle["x"] = mouse.x - paddle["w"] / 2
        last_mouse_x = mouse.x
    paddle["x"] = clamp(paddle["x"], 0, width - paddle["w"])

def move_ball():
    # Move sideways first, then up/down. That way we know WHICH side of a brick we hit.
    ball["x"] += ball["vx"]
    if ball["x"] < 0:
        ball["x"] = 0
        ball["vx"] = abs(ball["vx"])
        beep(300, 30)
    if ball["x"] > width - ball["w"]:
        ball["x"] = width - ball["w"]
        ball["vx"] = -abs(ball["vx"])
        beep(300, 30)
    b = brick_at_ball()
    if b:
        break_brick(b)
        ball["vx"] = -ball["vx"]

    ball["y"] += ball["vy"]
    if ball["y"] < 0:
        ball["y"] = 0
        ball["vy"] = abs(ball["vy"])
        beep(300, 30)
    b = brick_at_ball()
    if b:
        break_brick(b)
        ball["vy"] = -ball["vy"]

    if ball["vy"] > 0 and hit(ball, paddle):
        bounce_paddle()
    if ball["y"] > height:
        lose_life()

# The first brick the ball is touching (or None).
def brick_at_ball():
    for b in bricks:
        if hit(ball, b):
            return b
    return None

def break_brick(b):
    global broken
    bricks.remove(b)
    broken += 1
    game.score += points_per_brick
    sound("coin")
    for i in range(6):
        sparks.append({"x": b["x"] + b["w"] / 2, "y": b["y"] + b["h"] / 2, "vx": rand(-2, 2), "vy": rand(-3, 0), "life": 20, "color": b["color"]})
    if len(bricks) == 0:
        game.win("You cleared every brick!")

# Where the ball lands on the paddle decides which way it flies.
def bounce_paddle():
    speed = min(ball_speed + broken * speed_up, 8)
    offset = (ball["x"] + ball["w"] / 2 - (paddle["x"] + paddle["w"] / 2)) / (paddle["w"] / 2)   # -1 left ... +1 right
    ball["vx"] = offset * speed * 0.9 + rand(-0.3, 0.3)
    if abs(ball["vx"]) < 0.5:   # never go perfectly straight up
        ball["vx"] = -0.5 if ball["vx"] < 0 else 0.5
    ball["vy"] = -speed
    ball["y"] = paddle["y"] - ball["h"]
    sound("click")

def lose_life():
    game.lives -= 1
    sound("hit")
    if game.lives <= 0:
        game.lose("Out of balls")
    else:
        reset_ball()

def move_sparks():
    global sparks
    for s in sparks:
        s["x"] += s["vx"]
        s["y"] += s["vy"]
        s["vy"] += 0.2
        s["life"] -= 1
    sparks = [s for s in sparks if s["life"] > 0]

def draw():
    for b in bricks:
        rect(b["x"], b["y"], b["w"], b["h"], b["color"])
        rect(b["x"], b["y"], b["w"], 3, "rgba(255, 255, 255, 0.3)")   # a shiny top edge
    for s in sparks:
        rect(s["x"], s["y"], 3, 3, s["color"])

    rect(paddle["x"], paddle["y"], paddle["w"], paddle["h"], "#38bdf8")
    circle(ball["x"] + 4, ball["y"] + 4, 4, "#ffffff")

    if not launched:
        text("← → or the mouse: move   SPACE or click: launch", width / 2, 250, "#94a3b8", 14, "center")
