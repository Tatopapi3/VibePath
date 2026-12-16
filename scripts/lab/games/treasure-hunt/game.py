# Treasure hunt: a text map, a hero (N for ninja), and a list of moves.

# ---------- TRY CHANGING THESE ----------
moves = ["right", "right", "down", "down", "right", "right"]
# ----------------------------------------

grid = [
    list("S...."),
    list(".#..."),
    list("..#.."),
    list("....T"),
]
x, y = 0, 0
treasure = (4, 3)

def show(grid, x, y):
    for r, row in enumerate(grid):
        print("".join("N" if (c, r) == (x, y) else ("." if ch == "S" else ch) for c, ch in enumerate(row)))
    print()

show(grid, x, y)

for move in moves:
    dx, dy = {"right": (1, 0), "left": (-1, 0), "down": (0, 1), "up": (0, -1)}[move]
    nx, ny = x + dx, y + dy
    inside = 0 <= ny < len(grid) and 0 <= nx < len(grid[0])
    if inside and grid[ny][nx] != "#":
        x, y = nx, ny
    else:
        print(f"Bonk! can't go {move}")
    print(f"moved {move}")
    show(grid, x, y)
    if (x, y) == treasure:
        print("💎 You found the treasure!")
        break
else:
    print("The treasure is still out there...")
