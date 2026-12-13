// Code Quest levels. Map legend:  S start  G goal flag  * gem  # tree/rock  ~ water  ^ spikes  . snow/floor

export type Lang = "python" | "javascript";
export type Biome = "snow" | "forest" | "cave";

export interface PerLang<T> {
  python: T;
  javascript: T;
}

export interface Level {
  id: number;
  world: number;
  title: string;
  concept: string;
  story: string;
  goal: string;
  map: string[];
  /** Lines of code for a 3-star solution (see countCodeLines). */
  par: PerLang<number>;
  /** Commands shown in the toolbox for this level (camelCase names from API_NAMES). */
  tools: string[];
  /** Short lesson text; ``` fences are rendered as code blocks. */
  lesson: PerLang<string>;
  starter: PerLang<string>;
  solution: PerLang<string>;
  hint: PerLang<string>;
}

export interface World {
  id: number;
  title: string;
  blurb: string;
  biome: Biome;
}

export const WORLDS: World[] = [
  { id: 1, title: "Snow Trail", blurb: "Sequences, loops and variables", biome: "snow" },
  { id: 2, title: "Frozen Forest", blurb: "Decisions and functions", biome: "forest" },
  { id: 3, title: "Crystal Caves", blurb: "Lists, patterns and your first boss", biome: "cave" },
];

export const TOOL_DOCS: Record<string, { js: string; py: string; desc: string }> = {
  moveRight: { js: "moveRight()", py: "move_right()", desc: "Step one tile right" },
  moveLeft: { js: "moveLeft()", py: "move_left()", desc: "Step one tile left" },
  moveUp: { js: "moveUp()", py: "move_up()", desc: "Step one tile up" },
  moveDown: { js: "moveDown()", py: "move_down()", desc: "Step one tile down" },
  move: { js: 'move("right")', py: 'move("right")', desc: 'Step in a direction you pass in: "right", "left", "up" or "down"' },
  look: { js: 'look("right")', py: 'look("right")', desc: 'What is next to you? Returns "floor", "wall", "water", "spike", "gem", "goal" or "edge"' },
  isClear: { js: 'isClear("right")', py: 'is_clear("right")', desc: "True if the tile that way is safe to walk on" },
  atGoal: { js: "atGoal()", py: "at_goal()", desc: "True when you are standing on the flag" },
  gemsLeft: { js: "gemsLeft()", py: "gems_left()", desc: "How many gems are still on the map" },
  heroX: { js: "heroX()", py: "hero_x()", desc: "Your column (0 is the left edge)" },
  heroY: { js: "heroY()", py: "hero_y()", desc: "Your row (0 is the top)" },
  say: { js: 'say("hi!")', py: 'say("hi!")', desc: "Make the ninja say something" },
};

const BASIC = ["moveRight", "moveLeft", "moveUp", "moveDown"];

export const LEVELS: Level[] = [
  {
    id: 1,
    world: 1,
    title: "First Steps",
    concept: "Sequences",
    story: "Kai the ninja is training in the snow. The flag marks the dojo, and it's time to head home.",
    goal: "Walk to the flag.",
    map: ["##.....##", "#.......#", ".S.....G.", "#.......#", "##.....##"],
    par: { python: 6, javascript: 6 },
    tools: BASIC,
    lesson: {
      python: `A program is a list of instructions. Python runs them **one at a time, top to bottom**.

Each line below is a *command*. The parentheses \`()\` mean "do it now".

\`\`\`python
move_right()
move_right()
move_down()
\`\`\`

The flag is 6 tiles to the right. How many commands does Kai need?`,
      javascript: `A program is a list of instructions. JavaScript runs them **one at a time, top to bottom**.

Each line below is a *command*. The parentheses \`()\` mean "do it now" and the semicolon ends the line.

\`\`\`javascript
moveRight();
moveRight();
moveDown();
\`\`\`

The flag is 6 tiles to the right. How many commands does Kai need?`,
    },
    starter: {
      python: "# Kai is 6 tiles from the flag.\nmove_right()\nmove_right()\n",
      javascript: "// Kai is 6 tiles from the flag.\nmoveRight();\nmoveRight();\n",
    },
    solution: {
      python: "move_right()\nmove_right()\nmove_right()\nmove_right()\nmove_right()\nmove_right()\n",
      javascript: "moveRight();\nmoveRight();\nmoveRight();\nmoveRight();\nmoveRight();\nmoveRight();\n",
    },
    hint: {
      python: "Each move_right() is exactly one tile. Count the tiles between the ninja and the flag.",
      javascript: "Each moveRight() is exactly one tile. Count the tiles between the ninja and the flag.",
    },
  },
  {
    id: 2,
    world: 1,
    title: "Turn the Corner",
    concept: "Order matters",
    story: "The trail bends around a frozen pond. Grab the gem on the way!",
    goal: "Reach the flag. Collect the gem for a second star.",
    map: ["S...#####", "###.#####", "###*#####", "###....G#"],
    par: { python: 10, javascript: 10 },
    tools: BASIC,
    lesson: {
      python: `Order matters. Walking *right then down* ends up somewhere different from *down then right*.

Gems are collected automatically when you walk over them.

\`\`\`python
move_right()
move_down()   # a different order = a different place
\`\`\`

Trace the path with your finger before you write any code.`,
      javascript: `Order matters. Walking *right then down* ends up somewhere different from *down then right*.

Gems are collected automatically when you walk over them.

\`\`\`javascript
moveRight();
moveDown();   // a different order = a different place
\`\`\`

Trace the path with your finger before you write any code.`,
    },
    starter: {
      python: "# right, then down, then right again\nmove_right()\n",
      javascript: "// right, then down, then right again\nmoveRight();\n",
    },
    solution: {
      python: "move_right()\nmove_right()\nmove_right()\nmove_down()\nmove_down()\nmove_down()\nmove_right()\nmove_right()\nmove_right()\nmove_right()\n",
      javascript: "moveRight();\nmoveRight();\nmoveRight();\nmoveDown();\nmoveDown();\nmoveDown();\nmoveRight();\nmoveRight();\nmoveRight();\nmoveRight();\n",
    },
    hint: {
      python: "Three right, three down (you pass the gem), then four right to the flag.",
      javascript: "Three right, three down (you pass the gem), then four right to the flag.",
    },
  },
  {
    id: 3,
    world: 1,
    title: "Loop the Loop",
    concept: "for loops",
    story: "A long trail of gems! Typing every step would take forever.",
    goal: "Reach the flag using a loop. Fewer lines earn the third star.",
    map: ["###########", "S*********G", "###########"],
    par: { python: 2, javascript: 2 },
    tools: BASIC,
    lesson: {
      python: `Computers love repetition. A **for loop** repeats the indented lines underneath it.

\`\`\`python
for i in range(3):
    move_right()
\`\`\`

\`range(3)\` means "three times". The **indentation** (4 spaces) tells Python which lines are inside the loop.`,
      javascript: `Computers love repetition. A **for loop** repeats the lines between its curly braces.

\`\`\`javascript
for (let i = 0; i < 3; i++) {
  moveRight();
}
\`\`\`

\`i < 3\` with \`i++\` means "three times". The \`{ }\` hold the code that repeats.`,
    },
    starter: {
      python: "# The flag is 10 tiles away. Replace this with a loop!\nmove_right()\nmove_right()\n",
      javascript: "// The flag is 10 tiles away. Replace this with a loop!\nmoveRight();\nmoveRight();\n",
    },
    solution: {
      python: "for i in range(10):\n    move_right()\n",
      javascript: "for (let i = 0; i < 10; i++) {\n  moveRight();\n}\n",
    },
    hint: {
      python: "for i in range(10): then, indented underneath, move_right().",
      javascript: "for (let i = 0; i < 10; i++) { moveRight(); }",
    },
  },
  {
    id: 4,
    world: 1,
    title: "Name That Number",
    concept: "Variables",
    story: "The trail is 7 tiles long, then drops 2 down to the flag.",
    goal: "Use a variable to hold the distance, then reach the flag.",
    map: ["S.......#", "#######.#", "#######G#"],
    par: { python: 5, javascript: 5 },
    tools: BASIC,
    lesson: {
      python: `A **variable** is a name for a value. Use it so you can change a number in one place.

\`\`\`python
distance = 7
for i in range(distance):
    move_right()
\`\`\`

\`=\` stores the value on the right into the name on the left.`,
      javascript: `A **variable** is a name for a value. Use it so you can change a number in one place.

\`\`\`javascript
const distance = 7;
for (let i = 0; i < distance; i++) {
  moveRight();
}
\`\`\`

\`const\` creates the name, \`=\` stores the value.`,
    },
    starter: {
      python: "distance = 3   # is this the right number?\nfor i in range(distance):\n    move_right()\n# then go down to the flag\n",
      javascript: "const distance = 3; // is this the right number?\nfor (let i = 0; i < distance; i++) {\n  moveRight();\n}\n// then go down to the flag\n",
    },
    solution: {
      python: "distance = 7\nfor i in range(distance):\n    move_right()\nmove_down()\nmove_down()\n",
      javascript: "const distance = 7;\nfor (let i = 0; i < distance; i++) {\n  moveRight();\n}\nmoveDown();\nmoveDown();\n",
    },
    hint: {
      python: "Change distance to 7, then add two move_down() calls after the loop.",
      javascript: "Change distance to 7, then add two moveDown() calls after the loop.",
    },
  },
  {
    id: 5,
    world: 2,
    title: "Spike Alley",
    concept: "if / else",
    story: "Spikes ahead! Kai can peek at the next tile with look().",
    goal: "Reach the flag without touching a spike.",
    map: ["#########", ".........", "S..^...^G", "#########"],
    par: { python: 8, javascript: 9 },
    tools: [...BASIC, "look", "atGoal"],
    lesson: {
      python: `Programs can **decide**. An \`if\` runs its lines only when the condition is true; \`else\` runs otherwise.

\`\`\`python
if look("right") == "spike":
    move_up()
else:
    move_right()
\`\`\`

\`==\` *asks* "are these equal?" (a single \`=\` would store a value). \`while\` repeats as long as its condition is true:

\`\`\`python
while not at_goal():
    ...
\`\`\``,
      javascript: `Programs can **decide**. An \`if\` runs its block only when the condition is true; \`else\` runs otherwise.

\`\`\`javascript
if (look("right") === "spike") {
  moveUp();
} else {
  moveRight();
}
\`\`\`

\`===\` *asks* "are these equal?" (a single \`=\` would store a value). \`while\` repeats as long as its condition is true:

\`\`\`javascript
while (!atGoal()) {
  // ...
}
\`\`\``,
    },
    starter: {
      python: "while not at_goal():\n    if look(\"right\") == \"spike\":\n        # sidestep the spike: up, right, right, down\n        pass\n    else:\n        move_right()\n",
      javascript: "while (!atGoal()) {\n  if (look(\"right\") === \"spike\") {\n    // sidestep the spike: up, right, right, down\n  } else {\n    moveRight();\n  }\n}\n",
    },
    solution: {
      python: "while not at_goal():\n    if look(\"right\") == \"spike\":\n        move_up()\n        move_right()\n        move_right()\n        move_down()\n    else:\n        move_right()\n",
      javascript: "while (!atGoal()) {\n  if (look(\"right\") === \"spike\") {\n    moveUp();\n    moveRight();\n    moveRight();\n    moveDown();\n  } else {\n    moveRight();\n  }\n}\n",
    },
    hint: {
      python: "When a spike is next, hop over it: move_up(), move_right() twice, then move_down().",
      javascript: "When a spike is next, hop over it: moveUp(), moveRight() twice, then moveDown().",
    },
  },
  {
    id: 6,
    world: 2,
    title: "Walk Until You Can't",
    concept: "while loops",
    story: "This corridor is long. Kai doesn't know how long, only when it ends.",
    goal: "Walk right until a tree blocks you, then go down to the flag.",
    map: ["S...........#", "###########.#", "###########G#"],
    par: { python: 4, javascript: 5 },
    tools: [...BASIC, "look", "atGoal"],
    lesson: {
      python: `A **while loop** keeps going *until its condition becomes false*. Great when you don't know how many repeats you need.

\`\`\`python
while look("right") != "wall":
    move_right()
\`\`\`

\`!=\` means "is not equal to". Read it out loud: "while the tile on the right is not a wall, step right".`,
      javascript: `A **while loop** keeps going *until its condition becomes false*. Great when you don't know how many repeats you need.

\`\`\`javascript
while (look("right") !== "wall") {
  moveRight();
}
\`\`\`

\`!==\` means "is not equal to". Read it out loud: "while the tile on the right is not a wall, step right".`,
    },
    starter: {
      python: "# walk right while the next tile is not a wall\n\n# then go down\n",
      javascript: "// walk right while the next tile is not a wall\n\n// then go down\n",
    },
    solution: {
      python: "while look(\"right\") != \"wall\":\n    move_right()\nmove_down()\nmove_down()\n",
      javascript: "while (look(\"right\") !== \"wall\") {\n  moveRight();\n}\nmoveDown();\nmoveDown();\n",
    },
    hint: {
      python: 'while look("right") != "wall": move_right() ... then two move_down() calls.',
      javascript: 'while (look("right") !== "wall") { moveRight(); } ... then two moveDown() calls.',
    },
  },
  {
    id: 7,
    world: 2,
    title: "Build a Move",
    concept: "Functions",
    story: "These icy stairs repeat the same two steps again and again.",
    goal: "Define your own command, climb(), and use it to reach the flag.",
    map: ["####.G", "###..#", "##..##", "#..###", "S.####"],
    par: { python: 6, javascript: 6 },
    tools: BASIC,
    lesson: {
      python: `A **function** is a command you invent. \`def\` gives it a name; the indented lines are what it does.

\`\`\`python
def climb():
    move_right()
    move_up()

climb()
climb()
\`\`\`

Defining a function doesn't run it; *calling* it with \`climb()\` does.`,
      javascript: `A **function** is a command you invent. \`function\` gives it a name; the block is what it does.

\`\`\`javascript
function climb() {
  moveRight();
  moveUp();
}

climb();
climb();
\`\`\`

Defining a function doesn't run it; *calling* it with \`climb()\` does.`,
    },
    starter: {
      python: "def climb():\n    # one stair = right, then up\n    pass\n\n# call climb() for each stair, then step onto the flag\n",
      javascript: "function climb() {\n  // one stair = right, then up\n}\n\n// call climb() for each stair, then step onto the flag\n",
    },
    solution: {
      python: "def climb():\n    move_right()\n    move_up()\n\nfor i in range(4):\n    climb()\nmove_right()\n",
      javascript: "function climb() {\n  moveRight();\n  moveUp();\n}\n\nfor (let i = 0; i < 4; i++) {\n  climb();\n}\nmoveRight();\n",
    },
    hint: {
      python: "climb() is right + up. Four stairs, then one last move_right() onto the flag.",
      javascript: "climb() is right + up. Four stairs, then one last moveRight() onto the flag.",
    },
  },
  {
    id: 8,
    world: 2,
    title: "Walk Any Way",
    concept: "Parameters",
    story: "Three straight legs: right, down, right again. Same job, different directions.",
    goal: "Write walk(direction, steps) and use it three times.",
    map: ["S.....###", "#####*###", "#####.###", "#####.*.G"],
    par: { python: 6, javascript: 8 },
    tools: ["move"],
    lesson: {
      python: `A function can take **parameters**, values you pass in when you call it.

\`\`\`python
def walk(direction, steps):
    for i in range(steps):
        move(direction)

walk("right", 5)
\`\`\`

\`move("right")\` steps in whichever direction you hand it. Now one function handles every leg of the trip.`,
      javascript: `A function can take **parameters**, values you pass in when you call it.

\`\`\`javascript
function walk(direction, steps) {
  for (let i = 0; i < steps; i++) {
    move(direction);
  }
}

walk("right", 5);
\`\`\`

\`move("right")\` steps in whichever direction you hand it. Now one function handles every leg of the trip.`,
    },
    starter: {
      python: "def walk(direction, steps):\n    # repeat move(direction) 'steps' times\n    pass\n\nwalk(\"right\", 5)\n# now go down, then right\n",
      javascript: "function walk(direction, steps) {\n  // repeat move(direction) 'steps' times\n}\n\nwalk(\"right\", 5);\n// now go down, then right\n",
    },
    solution: {
      python: "def walk(direction, steps):\n    for i in range(steps):\n        move(direction)\n\nwalk(\"right\", 5)\nwalk(\"down\", 3)\nwalk(\"right\", 3)\n",
      javascript: "function walk(direction, steps) {\n  for (let i = 0; i < steps; i++) {\n    move(direction);\n  }\n}\n\nwalk(\"right\", 5);\nwalk(\"down\", 3);\nwalk(\"right\", 3);\n",
    },
    hint: {
      python: 'Legs: walk("right", 5), walk("down", 3), walk("right", 3).',
      javascript: 'Legs: walk("right", 5); walk("down", 3); walk("right", 3);',
    },
  },
  {
    id: 9,
    world: 3,
    title: "The Path List",
    concept: "Lists / arrays",
    story: "The cave map is a list of directions, and Kai has to follow it exactly.",
    goal: "Store the path in a list and loop over it.",
    map: ["#########", "S..~..G##", "##.#.####", "##.*.####"],
    par: { python: 4, javascript: 4 },
    tools: ["move"],
    lesson: {
      python: `A **list** holds many values in order. Loop over it with \`for ... in\` to handle each item.

\`\`\`python
path = ["right", "right", "down"]
for step in path:
    move(step)
\`\`\`

Each time around, \`step\` is the next item in the list.`,
      javascript: `An **array** holds many values in order. Loop over it with \`for ... of\` to handle each item.

\`\`\`javascript
const path = ["right", "right", "down"];
for (const step of path) {
  move(step);
}
\`\`\`

Each time around, \`step\` is the next item in the array.`,
    },
    starter: {
      python: "path = [\"right\", \"right\"]   # extend this list to reach the flag\nfor step in path:\n    move(step)\n",
      javascript: "const path = [\"right\", \"right\"]; // extend this array to reach the flag\nfor (const step of path) {\n  move(step);\n}\n",
    },
    solution: {
      python: "path = [\"right\", \"right\", \"down\", \"down\", \"right\", \"right\", \"up\", \"up\", \"right\", \"right\"]\nfor step in path:\n    move(step)\n",
      javascript: "const path = [\"right\", \"right\", \"down\", \"down\", \"right\", \"right\", \"up\", \"up\", \"right\", \"right\"];\nfor (const step of path) {\n  move(step);\n}\n",
    },
    hint: {
      python: "Right 2, down 2, right 2, up 2, right 2: write each one as a string in the list.",
      javascript: "Right 2, down 2, right 2, up 2, right 2: write each one as a string in the array.",
    },
  },
  {
    id: 10,
    world: 3,
    title: "Gem Serpent",
    concept: "Loops + functions",
    story: "A snaking cave full of gems: three long lanes joined by short ladders.",
    goal: "Collect every gem and reach the flag, with a helper function.",
    map: ["S******", "######*", "*******", "*######", "******G"],
    par: { python: 9, javascript: 11 },
    tools: ["move", ...BASIC, "gemsLeft"],
    lesson: {
      python: `Combine what you know: a function that walks a lane, called three times with different directions.

\`\`\`python
def lane(direction, length):
    for i in range(length):
        move(direction)

lane("right", 6)
lane("down", 2)
\`\`\`

Splitting a big problem into small named pieces is how real programs stay readable.`,
      javascript: `Combine what you know: a function that walks a lane, called several times with different directions.

\`\`\`javascript
function lane(direction, length) {
  for (let i = 0; i < length; i++) {
    move(direction);
  }
}

lane("right", 6);
lane("down", 2);
\`\`\`

Splitting a big problem into small named pieces is how real programs stay readable.`,
    },
    starter: {
      python: "def lane(direction, length):\n    for i in range(length):\n        move(direction)\n\nlane(\"right\", 6)\n# keep going: down, left, down, right\n",
      javascript: "function lane(direction, length) {\n  for (let i = 0; i < length; i++) {\n    move(direction);\n  }\n}\n\nlane(\"right\", 6);\n// keep going: down, left, down, right\n",
    },
    solution: {
      python: "def lane(direction, length):\n    for i in range(length):\n        move(direction)\n\nlane(\"right\", 6)\nlane(\"down\", 2)\nlane(\"left\", 6)\nlane(\"down\", 2)\nlane(\"right\", 6)\n",
      javascript: "function lane(direction, length) {\n  for (let i = 0; i < length; i++) {\n    move(direction);\n  }\n}\n\nlane(\"right\", 6);\nlane(\"down\", 2);\nlane(\"left\", 6);\nlane(\"down\", 2);\nlane(\"right\", 6);\n",
    },
    hint: {
      python: 'Right 6, down 2, left 6, down 2, right 6. Gems are collected as you walk over them.',
      javascript: 'Right 6, down 2, left 6, down 2, right 6. Gems are collected as you walk over them.',
    },
  },
  {
    id: 11,
    world: 3,
    title: "Smart Walker",
    concept: "Algorithms",
    story: "This maze changes every time. Kai needs a rule, not a recipe.",
    goal: "Write one rule that solves the maze: go right if you can, otherwise go down.",
    map: ["S..~~####", "##...~~##", "####.*.~#", "######.*.", "########G"],
    par: { python: 5, javascript: 6 },
    tools: [...BASIC, "isClear", "atGoal"],
    lesson: {
      python: `An **algorithm** is a rule that works no matter what the map looks like. \`is_clear()\` tells you whether a tile is safe to walk on.

\`\`\`python
while not at_goal():
    if is_clear("right"):
        move_right()
    else:
        move_down()
\`\`\`

Same code, any staircase-shaped maze.`,
      javascript: `An **algorithm** is a rule that works no matter what the map looks like. \`isClear()\` tells you whether a tile is safe to walk on.

\`\`\`javascript
while (!atGoal()) {
  if (isClear("right")) {
    moveRight();
  } else {
    moveDown();
  }
}
\`\`\`

Same code, any staircase-shaped maze.`,
    },
    starter: {
      python: "while not at_goal():\n    # if the way right is clear, go right\n    # otherwise go down\n    pass\n",
      javascript: "while (!atGoal()) {\n  // if the way right is clear, go right\n  // otherwise go down\n}\n",
    },
    solution: {
      python: "while not at_goal():\n    if is_clear(\"right\"):\n        move_right()\n    else:\n        move_down()\n",
      javascript: "while (!atGoal()) {\n  if (isClear(\"right\")) {\n    moveRight();\n  } else {\n    moveDown();\n  }\n}\n",
    },
    hint: {
      python: 'Loop while not at_goal(). Inside: if is_clear("right") move right, else move down.',
      javascript: 'Loop while (!atGoal()). Inside: if (isClear("right")) move right, else move down.',
    },
  },
  {
    id: 12,
    world: 3,
    title: "Boss: Frozen Fortress",
    concept: "Everything together",
    story: "Spikes, water, gems. The Ice King's fortress is the final test.",
    goal: "Reach the flag and collect all three gems. Your Smart Walker rule is the key.",
    map: ["S*..^######", "###.~######", "###..*..^##", "#######.###", "#######.*..", "##########G"],
    par: { python: 6, javascript: 7 },
    tools: [...BASIC, "isClear", "atGoal", "gemsLeft", "look"],
    lesson: {
      python: `Spikes and water are not "clear", so the same rule from the last level steers around them. Real algorithms are reusable.

Try finishing with \`say("Home!")\` once you're at the flag.

\`\`\`python
say("Home!")
\`\`\``,
      javascript: `Spikes and water are not "clear", so the same rule from the last level steers around them. Real algorithms are reusable.

Try finishing with \`say("Home!")\` once you're at the flag.

\`\`\`javascript
say("Home!");
\`\`\``,
    },
    starter: {
      python: "# Reuse your Smart Walker rule!\n",
      javascript: "// Reuse your Smart Walker rule!\n",
    },
    solution: {
      python: "while not at_goal():\n    if is_clear(\"right\"):\n        move_right()\n    else:\n        move_down()\nsay(\"Home!\")\n",
      javascript: "while (!atGoal()) {\n  if (isClear(\"right\")) {\n    moveRight();\n  } else {\n    moveDown();\n  }\n}\nsay(\"Home!\");\n",
    },
    hint: {
      python: "It's the same while / if / else rule as Smart Walker, no new tricks needed.",
      javascript: "It's the same while / if / else rule as Smart Walker, no new tricks needed.",
    },
  },
];

export function levelById(id: number): Level | undefined {
  return LEVELS.find((l) => l.id === id);
}

export function biomeOf(level: Level): Biome {
  return WORLDS.find((w) => w.id === level.world)?.biome ?? "snow";
}

export const XP_PER_STAR = 10;
