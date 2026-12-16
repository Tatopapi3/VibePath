# 🐍 SNAKE: steer with the arrow keys, eat the apples, and don't hit a wall or yourself!
# The snake moves one square at a time, on a timer. After Game Over, press R to play again.
# update() moves the snake and counts points. draw() paints the screen.

# ---------- TRY CHANGING THESE (drag the sliders!) ----------
move_every = 8          # @slider 3 15
start_length = 4        # @slider 2 10
points_per_apple = 1    # @slider 1 5
# ------------------------------------------------------------

tile = 20                       # the size of one square
cols = width // tile            # 24 squares across
rows = height // tile           # 16 squares down
snake = []                      # a list of squares {"x", "y"}. snake[0] is the head
direction = {"x": 1, "y": 0}    # the way we are moving: right
next_direction = direction      # the way the player wants to go next
apple = {"x": 18, "y": 8}

game.background = "#0b1a14"

def setup():
    for i in range(start_length):
        snake.append({"x": 12 - i, "y": 8})
    place_apple()

def update():
    steer()
    if game.frame % move_every == 0:
        move_snake()

def steer():
    global next_direction
    # you can't turn straight back into yourself
    if key_pressed("left") and direction["x"] != 1:
        next_direction = {"x": -1, "y": 0}
    if key_pressed("right") and direction["x"] != -1:
        next_direction = {"x": 1, "y": 0}
    if key_pressed("up") and direction["y"] != 1:
        next_direction = {"x": 0, "y": -1}
    if key_pressed("down") and direction["y"] != -1:
        next_direction = {"x": 0, "y": 1}

def move_snake():
    global direction
    direction = next_direction
    head = {"x": snake[0]["x"] + direction["x"], "y": snake[0]["y"] + direction["y"]}
    ate_apple = head["x"] == apple["x"] and head["y"] == apple["y"]

    hit_wall = head["x"] < 0 or head["x"] >= cols or head["y"] < 0 or head["y"] >= rows
    # the tail moves out of the way unless we are growing
    body = snake if ate_apple else snake[:-1]
    if hit_wall or is_on_list(head, body):
        sound("lose")
        game.lose("You hit the wall!" if hit_wall else "You bit yourself!")
        return

    snake.insert(0, head)        # add the new head...
    if ate_apple:
        game.score += points_per_apple
        sound("coin")
        place_apple()
    else:
        snake.pop()              # ...and drop the tail, so the length stays the same

def is_on_list(square, squares):
    for s in squares:
        if s["x"] == square["x"] and s["y"] == square["y"]:
            return True
    return False

def place_apple():
    global apple
    apple = {"x": rand_int(0, cols - 1), "y": rand_int(0, rows - 1)}
    while is_on_list(apple, snake):
        apple = {"x": rand_int(0, cols - 1), "y": rand_int(0, rows - 1)}

def draw():
    # a checkerboard floor
    for x in range(cols):
        for y in range(rows):
            if (x + y) % 2 == 1:
                rect(x * tile, y * tile, tile, tile, "#0e2218")

    emoji("🍎", apple["x"] * tile, apple["y"] * tile, tile)

    for i in range(len(snake)):
        color = "#86efac" if i == 0 else "#22c55e"   # the head is lighter
        rect(snake[i]["x"] * tile + 1, snake[i]["y"] * tile + 1, tile - 2, tile - 2, color)

    if game.time < 3:
        text("Arrow keys to steer", width / 2, 60, "#94a3b8", 14, "center")
