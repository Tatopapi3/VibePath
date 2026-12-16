# 🧪 SANDBOX: a blank game to build on. Move the ninja with the arrow keys, then make it yours!
# The engine calls update() and then draw() 60 times every second. Press ▶ Run after you edit.
#   * update() = change numbers (move things, count points)
#   * draw()   = paint the screen (the screen is wiped for you each frame)
# Click "Docs" to see everything you can call: rect, circle, sprite, text, key_down, sound...

# ---------- TRY CHANGING THESE (drag the sliders!) ----------
x = 224
y = 140
size = 32     # @slider 16 96
speed = 4     # @slider 1 10
# ------------------------------------------------------------

game.background = "#101a33"

def update():
    global x, y
    if key_down("left"):
        x -= speed
    if key_down("right"):
        x += speed
    if key_down("up"):
        y -= speed
    if key_down("down"):
        y += speed

    x = clamp(x, 0, width - size)
    y = clamp(y, 0, height - size)

    if key_pressed("space"):
        sound("jump")
        game.score += 1

def draw():
    sprite("ninja", x, y, size)
    text("Arrow keys move. Space scores a point.", 10, height - 24, "#94a3b8", 14)
