# ⭐ STAR CATCHER: slide the basket to catch the falling stars. Miss too many and it's game over!
# Controls: left/right arrow keys (or move the mouse). After Game Over, press R to play again.
# update() moves things and counts points. draw() paints the screen.

# ---------- TRY CHANGING THESE (drag the sliders!) ----------
basket_width = 80   # @slider 40 160
basket_speed = 6    # @slider 2 12
fall_speed = 2      # @slider 1 6 0.5
spawn_every = 50    # @slider 20 120
start_lives = 3     # @slider 1 9
# ------------------------------------------------------------

star_size = 28
basket_y = height - 30
basket_x = width / 2   # the middle of the basket
last_mouse_x = -1
stars = []             # every falling star is a dict with x, y, w, h
pops = []              # little "+1" messages that float up

game.background = "#0b1020"

def setup():
    game.lives = start_lives

def update():
    global pops
    move_basket()
    if game.frame % spawn_every == 0:
        stars.append({"x": rand(10, width - star_size - 10), "y": -star_size, "w": star_size, "h": star_size})
    move_stars()
    for p in pops:
        p["age"] += 1
    pops = [p for p in pops if p["age"] < 30]

def basket_box():
    return {"x": basket_x - basket_width / 2, "y": basket_y, "w": basket_width, "h": 14}

def move_basket():
    global basket_x, last_mouse_x
    if key_down("left"):
        basket_x -= basket_speed
    if key_down("right"):
        basket_x += basket_speed
    if mouse.x != last_mouse_x:            # the mouse moved, so follow it
        if last_mouse_x != -1:
            basket_x = mouse.x
        last_mouse_x = mouse.x
    basket_x = clamp(basket_x, basket_width / 2, width - basket_width / 2)

def move_stars():
    global stars, fall_speed
    still_falling = []
    for star in stars:
        star["y"] += fall_speed
        if hit(star, basket_box()):        # caught it!
            game.score += 1
            fall_speed = min(fall_speed + 0.05, 7)   # a little faster every catch
            pops.append({"x": star["x"], "y": basket_y - 10, "age": 0})
            sound("coin")
        elif star["y"] > height:           # it fell off the bottom
            game.lives -= 1
            sound("hit")
        else:
            still_falling.append(star)
    stars = still_falling

def draw():
    for star in stars:
        emoji("⭐", star["x"], star["y"], star_size)

    b = basket_box()
    rect(b["x"], b["y"], b["w"], b["h"], "#a78bfa")
    rect(b["x"], b["y"], b["w"], 4, "#c4b5fd")

    for p in pops:
        text("+1", p["x"], p["y"] - p["age"], "#fde047", 16)

    if game.time < 4:
        text("← → or the mouse to move", width / 2, 60, "#94a3b8", 14, "center")
