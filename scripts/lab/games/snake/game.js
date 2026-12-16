// 🐍 SNAKE: steer with the arrow keys, eat the apples, and don't hit a wall or yourself!
// The snake moves one square at a time, on a timer. After Game Over, press R to play again.
// update() moves the snake and counts points. draw() paints the screen.

// ---------- TRY CHANGING THESE (drag the sliders!) ----------
const moveEvery = 8;         // @slider 3 15
const startLength = 4;       // @slider 2 10
const pointsPerApple = 1;    // @slider 1 5
// ------------------------------------------------------------

const tile = 20;                 // the size of one square
const cols = width / tile;       // 24 squares across
const rows = height / tile;      // 16 squares down
let snake = [];                  // a list of squares { x, y }. snake[0] is the head
let direction = { x: 1, y: 0 };  // the way we are moving: right
let nextDirection = direction;   // the way the player wants to go next
let apple = { x: 18, y: 8 };

game.background = "#0b1a14";

function setup() {
  for (let i = 0; i < startLength; i++) {
    snake.push({ x: 12 - i, y: 8 });
  }
  placeApple();
}

function update() {
  steer();
  if (game.frame % moveEvery === 0) {
    moveSnake();
  }
}

function steer() {
  // you can't turn straight back into yourself
  if (keyPressed("left") && direction.x !== 1) nextDirection = { x: -1, y: 0 };
  if (keyPressed("right") && direction.x !== -1) nextDirection = { x: 1, y: 0 };
  if (keyPressed("up") && direction.y !== 1) nextDirection = { x: 0, y: -1 };
  if (keyPressed("down") && direction.y !== -1) nextDirection = { x: 0, y: 1 };
}

function moveSnake() {
  direction = nextDirection;
  const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };
  const ateApple = head.x === apple.x && head.y === apple.y;

  const hitWall = head.x < 0 || head.x >= cols || head.y < 0 || head.y >= rows;
  // the tail moves out of the way unless we are growing
  const body = ateApple ? snake : snake.slice(0, -1);
  if (hitWall || isOnList(head, body)) {
    sound("lose");
    game.lose(hitWall ? "You hit the wall!" : "You bit yourself!");
    return;
  }

  snake.unshift(head);          // add the new head...
  if (ateApple) {
    game.score += pointsPerApple;
    sound("coin");
    placeApple();
  } else {
    snake.pop();                // ...and drop the tail, so the length stays the same
  }
}

function isOnList(square, squares) {
  return squares.some((s) => s.x === square.x && s.y === square.y);
}

function placeApple() {
  do {
    apple = { x: randInt(0, cols - 1), y: randInt(0, rows - 1) };
  } while (isOnList(apple, snake));
}

function draw() {
  // a checkerboard floor
  for (let x = 0; x < cols; x++) {
    for (let y = 0; y < rows; y++) {
      if ((x + y) % 2 === 1) rect(x * tile, y * tile, tile, tile, "#0e2218");
    }
  }

  emoji("🍎", apple.x * tile, apple.y * tile, tile);

  for (let i = 0; i < snake.length; i++) {
    const color = i === 0 ? "#86efac" : "#22c55e";   // the head is lighter
    rect(snake[i].x * tile + 1, snake[i].y * tile + 1, tile - 2, tile - 2, color);
  }

  if (game.time < 3) {
    text("Arrow keys to steer", width / 2, 60, "#94a3b8", 14, "center");
  }
}
