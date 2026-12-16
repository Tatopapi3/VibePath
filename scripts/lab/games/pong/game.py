# 🏓 PONG: ↑ ↓ keys (or the mouse) move your paddle. Beat the AI to 7 points!
# Press ▶ Run after you edit. Drag the sliders to tune the game while you play.
#   * update() moves the paddles and the ball, and checks for points
#   * draw()   paints the court, the paddles, the ball and the score

# ---------- TRY CHANGING THESE (drag the sliders!) ----------
paddle_height = 60   # @slider 30 120
player_speed = 5     # @slider 2 9
ball_speed = 4       # @slider 2 8
ai_speed = 3         # @slider 1 6
win_points = 7       # @slider 1 15
# ------------------------------------------------------------

game.background = "#0f172a"

paddle_width = 10
ball_size = 10
player = {"x": 20, "y": 130, "w": paddle_width, "h": paddle_height}
ai = {"x": 450, "y": 130, "w": paddle_width, "h": paddle_height}
ball = {"x": 235, "y": 155, "w": ball_size, "h": ball_size, "vx": 0, "vy": 0}

player_points = 0
ai_points = 0
hits = 0          # paddle hits in this rally: the ball speeds up with each one
serve_timer = 0   # short pause before each serve
flash = 0         # makes the ball flash white after a hit
last_mouse_y = 0
trail = []        # the last few ball positions, for the glowing tail

def setup():
    serve(1)

# Put the ball in the middle and send it toward `direction` (1 = AI, -1 = you).
def serve(direction):
    global hits, trail, serve_timer
    ball["x"] = width / 2 - ball_size / 2
    ball["y"] = rand(100, 200)
    ball["vx"] = direction * ball_speed
    ball["vy"] = choice([-1, 1]) * rand(1, 2.5)
    hits = 0
    trail = []
    serve_timer = 40

def update():
    global flash, serve_timer
    move_player()
    move_ai()
    if flash > 0:
        flash -= 1
    if serve_timer > 0:
        serve_timer -= 1
        return
    move_ball()

def move_player():
    global last_mouse_y
    if key_down("up"):
        player["y"] -= player_speed
    if key_down("down"):
        player["y"] += player_speed
    if mouse.y != last_mouse_y:       # the mouse took over
        player["y"] = mouse.y - paddle_height / 2
        last_mouse_y = mouse.y
    player["y"] = clamp(player["y"], 0, height - paddle_height)

def move_ai():
    # aim for the ball when it comes our way, otherwise drift back to the middle
    target = height / 2 - ai["h"] / 2
    if ball["vx"] > 0:
        target = ball["y"] + ball_size / 2 - ai["h"] / 2
    if target > ai["y"] + 4:
        ai["y"] += ai_speed
    if target < ai["y"] - 4:
        ai["y"] -= ai_speed
    ai["y"] = clamp(ai["y"], 0, height - ai["h"])

def move_ball():
    trail.append({"x": ball["x"], "y": ball["y"]})
    if len(trail) > 8:
        trail.pop(0)

    ball["x"] += ball["vx"]
    ball["y"] += ball["vy"]

    # bounce off the top and bottom walls
    if ball["y"] < 0:
        ball["y"] = 0
        ball["vy"] = abs(ball["vy"])
        beep(220, 40)
    if ball["y"] > height - ball_size:
        ball["y"] = height - ball_size
        ball["vy"] = -abs(ball["vy"])
        beep(220, 40)

    # paddles (only when the ball is heading toward them)
    if ball["vx"] < 0 and hit(ball, player):
        bounce(player, 1)
    if ball["vx"] > 0 and hit(ball, ai):
        bounce(ai, -1)

    # somebody missed?
    if ball["x"] < -ball_size:
        point(False)
    if ball["x"] > width:
        point(True)

# Send the ball back. Hitting it with the edge of the paddle makes a steeper angle.
def bounce(paddle, direction):
    global hits, flash
    hits += 1
    speed = min(ball_speed + hits * 0.3, 9)
    offset = (ball["y"] + ball_size / 2 - (paddle["y"] + paddle["h"] / 2)) / (paddle["h"] / 2)  # -1 top ... +1 bottom
    ball["vx"] = direction * speed
    ball["vy"] = offset * speed * 0.75 + rand(-0.5, 0.5)
    if abs(ball["vy"]) < 1:  # never fly perfectly flat
        ball["vy"] = -1 if ball["vy"] < 0 else 1
    if direction == 1:
        ball["x"] = paddle["x"] + paddle_width
    else:
        ball["x"] = paddle["x"] - ball_size
    flash = 6
    sound("click")

def point(player_scored):
    global player_points, ai_points
    if player_scored:
        player_points += 1
        game.score = player_points
        sound("coin")
    else:
        ai_points += 1
        sound("hit")
    if player_points >= win_points:
        game.win("You beat the AI " + str(player_points) + " to " + str(ai_points))
    elif ai_points >= win_points:
        game.lose("The AI wins " + str(ai_points) + " to " + str(player_points))
    elif player_scored:
        serve(1)    # serve toward whoever just lost the point
    else:
        serve(-1)

def draw():
    # dashed centre line
    for y in range(0, height, 20):
        rect(width / 2 - 2, y, 4, 10, "#334155")

    # glowing tail, then the ball
    for i in range(len(trail)):
        circle(trail[i]["x"] + 5, trail[i]["y"] + 5, 2 + i * 0.4, "rgba(253, 224, 71, 0.25)")
    if flash > 0:
        circle(ball["x"] + 5, ball["y"] + 5, 6, "#ffffff")
    else:
        circle(ball["x"] + 5, ball["y"] + 5, 6, "#fde047")

    rect(player["x"], player["y"], paddle_width, paddle_height, "#38bdf8")
    rect(ai["x"], ai["y"], paddle_width, ai["h"], "#f472b6")

    # scoreboard: you (ninja) vs the AI (slime)
    sprite("ninja", 140, 28, 32)
    text(player_points, 200, 30, "#38bdf8", 32, "center")
    text(ai_points, 280, 30, "#f472b6", 32, "center")
    sprite("slime", 308, 28, 32)

    if game.time < 5:
        text("↑ ↓ or the mouse to move  ·  first to " + str(win_points) + " wins", width / 2, 296, "#94a3b8", 14, "center")
