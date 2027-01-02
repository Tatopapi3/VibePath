// Tiny, friendly starter projects for the Sandbox. Each one is short enough to read in a minute, comes with things to try,
// and with ways to break it on purpose (tests/sandbox.test.ts runs every one for real, so a "break it" really breaks).
import type { Starter } from "./types";

export const STARTERS: Starter[] = [
  // ───────────── Web page (HTML + CSS + JavaScript) ─────────────
  {
    id: "web-hello", lang: "web", emoji: "👋", title: "Say hello", blurb: "A page with a button that greets you.",
    files: {
      html: `<h1>Hi, I'm <span id="who">Ada</span></h1>
<p id="msg">Click the button to say hello.</p>
<button id="hi">Say hello</button>
`,
      css: `body {
  font-family: system-ui, sans-serif;
  text-align: center;
  padding: 2rem;
  background: #fdf4ff;
}

h1 {
  color: #7c3aed;
}

button {
  padding: 0.6rem 1.2rem;
  border: 0;
  border-radius: 999px;
  background: #7c3aed;
  color: white;
  font-size: 1rem;
  cursor: pointer;
}
`,
      js: `const name = document.getElementById("who").textContent;

document.getElementById("hi").addEventListener("click", () => {
  document.getElementById("msg").textContent = "Nice to meet you, " + name + "!";
});
`,
    },
    whatToTry: [
      "Change \"Ada\" in the HTML to your own name, then click the button.",
      "In the CSS, change #7c3aed to another colour, like tomato or #0ea5e9.",
      "In the JavaScript, change the greeting to something else.",
    ],
    breakIt: [
      { id: "typo-id", title: "Misspell an id", file: "js", find: 'getElementById("msg")', replace: 'getElementById("mesage")', kind: "runtime", expect: "The page loads fine. Click the button: nothing appears, and the console shows a red error, because JavaScript can't find an element called \"mesage\"." },
      { id: "open-quote", title: "Forget to close a quote", file: "js", find: '"Nice to meet you, "', replace: '"Nice to meet you, ', kind: "syntax", expect: "The button does nothing at all, and the console shows a SyntaxError. The whole script can't be read." },
      { id: "css-colon", title: "Forget a colon in the CSS", file: "css", find: "background: #7c3aed;", replace: "background #7c3aed;", kind: "silent", expect: "No error anywhere. The button just loses its purple. CSS quietly ignores lines it can't read, so you have to spot these by eye." },
    ],
  },
  {
    id: "web-mood", lang: "web", emoji: "🎨", title: "Mood colours", blurb: "Buttons that repaint the whole page.",
    files: {
      html: `<h1>Pick a mood</h1>
<div class="row">
  <button data-color="#fde68a">Sunny</button>
  <button data-color="#bae6fd">Cool</button>
  <button data-color="#fecdd3">Warm</button>
</div>
`,
      css: `body {
  font-family: system-ui, sans-serif;
  text-align: center;
  padding: 3rem 1rem;
  background: white;
  transition: background 0.4s;
}

.row {
  display: flex;
  gap: 0.75rem;
  justify-content: center;
}

button {
  padding: 0.7rem 1.3rem;
  border: 2px solid #1f2937;
  border-radius: 12px;
  background: white;
  font-size: 1rem;
  cursor: pointer;
}
`,
      js: `const buttons = document.querySelectorAll("button");

buttons.forEach((button) => {
  button.addEventListener("click", () => {
    document.body.style.background = button.dataset.color;
  });
});
`,
    },
    whatToTry: [
      "Add a fourth button in the HTML with your own colour in data-color.",
      "Make the buttons bigger or rounder in the CSS.",
      "Change transition: background 0.4s to 2s and watch the fade slow down.",
    ],
    breakIt: [
      { id: "wrong-selector", title: "Misspell what you are looking for", file: "js", find: 'querySelectorAll("button")', replace: 'querySelectorAll("buton")', kind: "silent", expect: "No error, but no button works. The page found zero buttons, so there was nothing to attach a click to." },
      { id: "missing-brace", title: "Lose an opening curly brace", file: "js", find: "buttons.forEach((button) => {", replace: "buttons.forEach((button) => ", kind: "syntax", expect: "Nothing works and the console shows a SyntaxError. Every { needs a matching }." },
      { id: "wrong-data", title: "Misspell a data name", file: "js", find: "button.dataset.color", replace: "button.dataset.colour", kind: "silent", expect: "Clicks do nothing visible. The code asks for data-colour, but the HTML says data-color, so it gets undefined." },
    ],
  },
  {
    id: "web-counter", lang: "web", emoji: "🔢", title: "Click counter", blurb: "A number that goes up, and resets.",
    files: {
      html: `<h1 id="count">0</h1>
<button id="plus">+1</button>
<button id="reset">Reset</button>
`,
      css: `body {
  font-family: system-ui, sans-serif;
  text-align: center;
  padding: 2rem;
}

#count {
  font-size: 5rem;
  margin: 0.5rem 0 1rem;
  color: #059669;
}

button {
  padding: 0.6rem 1.4rem;
  font-size: 1.1rem;
  margin: 0 0.25rem;
  border-radius: 10px;
  border: 2px solid #059669;
  background: white;
  cursor: pointer;
}
`,
      js: `let count = 0;
const display = document.getElementById("count");

document.getElementById("plus").addEventListener("click", () => {
  count = count + 1;
  display.textContent = count;
});

document.getElementById("reset").addEventListener("click", () => {
  count = 0;
  display.textContent = count;
});
`,
    },
    whatToTry: [
      "Make +1 add 5 instead.",
      "Add a \"-1\" button: copy the +1 button in the HTML and the +1 block in the JavaScript.",
      "Turn the number red when it goes above 10 (hint: display.style.color).",
    ],
    breakIt: [
      { id: "const-count", title: "Use const for a number that changes", file: "js", find: "let count = 0;", replace: "const count = 0;", kind: "runtime", expect: "Click +1: nothing changes and the console says \"Assignment to constant variable\". const means this name can never get a new value." },
      { id: "half-sum", title: "Leave a sum unfinished", file: "js", find: "count = count + 1;", replace: "count = count + ;", kind: "syntax", expect: "Nothing works and the console shows a SyntaxError: count + needs something after the plus." },
    ],
  },

  // ───────────── Python ─────────────
  {
    id: "py-greeter", lang: "python", emoji: "🐍", title: "Meet the greeter", blurb: "Variables, print and f-strings.",
    files: {
      code: `name = "Ada"
age = 31
print("Hello, " + name + "!")
print(f"{name} is {age} years old.")

next_year = age + 1
print(f"Next year {name} will be {next_year}.")
`,
    },
    whatToTry: [
      "Change name and age to your own, then run it again.",
      "Add a line: city = \"Lisbon\" and print a sentence that uses it.",
      "Make it print how old you will be in 10 years.",
    ],
    breakIt: [
      { id: "name-typo", title: "Misspell a variable", file: "code", find: 'print("Hello, " + name + "!")', replace: 'print("Hello, " + nam + "!")', kind: "runtime", expect: "NameError: name 'nam' is not defined. Python only knows names you created. It is almost always a typo." },
      { id: "text-plus-number", title: "Turn a number into text", file: "code", find: "age = 31", replace: 'age = "31"', kind: "runtime", expect: "TypeError on the age + 1 line. \"31\" in quotes is text, and Python won't add a number to text." },
      { id: "broken-quote", title: "Break a quote", file: "code", find: 'print("Hello, " + name + "!")', replace: 'print("Hello, + name + "!")', kind: "syntax", expect: "SyntaxError before anything runs. Python reads the whole file first, so nothing prints." },
    ],
  },
  {
    id: "py-tip", lang: "python", emoji: "💵", title: "Tip calculator", blurb: "A function, a list and a loop.",
    files: {
      code: `def tip(bill, percent):
    return bill * percent / 100

for bill in [20, 45.50, 80]:
    print("Bill", bill, "-> tip", tip(bill, 18))
`,
    },
    whatToTry: [
      "Change 18 to 20 and see every tip change.",
      "Add your own bill amount to the list.",
      "Write a second function, total(bill, percent), that returns the bill plus the tip.",
    ],
    breakIt: [
      { id: "no-colon", title: "Forget the colon after def", file: "code", find: "def tip(bill, percent):", replace: "def tip(bill, percent)", kind: "syntax", expect: "SyntaxError: expected ':'. def, if, for and while lines all end with a colon." },
      { id: "no-indent", title: "Un-indent the function body", file: "code", find: "    return bill * percent / 100", replace: "return bill * percent / 100", kind: "syntax", expect: "IndentationError: expected an indented block. The spaces say which lines belong to the function." },
      { id: "missing-arg", title: "Forget an argument", file: "code", find: "tip(bill, 18)", replace: "tip(bill)", kind: "runtime", expect: "TypeError: tip() missing 1 required positional argument. The function needs both the bill and the percent." },
      { id: "divide-zero", title: "Divide by zero", file: "code", find: "/ 100", replace: "/ 0", kind: "runtime", expect: "ZeroDivisionError. Python stops instead of guessing an answer." },
    ],
  },
  {
    id: "py-list", lang: "python", emoji: "🛒", title: "Shopping list", blurb: "A list you add to and loop over.",
    files: {
      code: `shopping = ["apples", "bread", "milk"]

shopping.append("eggs")

for item in shopping:
    print("Buy", item)

print("Items:", len(shopping))
print("First item:", shopping[0])
`,
    },
    whatToTry: [
      "Add two more things with append.",
      "Print the last item using shopping[-1].",
      "Use shopping.remove(\"bread\") and print the list again.",
    ],
    breakIt: [
      { id: "out-of-range", title: "Ask for an item that isn't there", file: "code", find: "shopping[0]", replace: "shopping[9]", kind: "runtime", expect: "IndexError: list index out of range. The list only has 4 things, numbered 0 to 3." },
      { id: "wrong-method", title: "Use a method that doesn't exist", file: "code", find: 'shopping.append("eggs")', replace: 'shopping.add("eggs")', kind: "runtime", expect: "AttributeError: lists have no add. The one that adds to the end of a list is append." },
    ],
  },

  // ───────────── SQL ─────────────
  {
    id: "sql-pets", lang: "sql", emoji: "🐾", title: "Pets table", blurb: "Make a table, add rows, ask a question.",
    files: {
      code: `CREATE TABLE pets (
  id INTEGER PRIMARY KEY,
  name TEXT,
  kind TEXT,
  age INTEGER
);

INSERT INTO pets (name, kind, age) VALUES
  ('Mochi', 'cat', 3),
  ('Biscuit', 'dog', 5),
  ('Pip', 'hamster', 1),
  ('Nova', 'cat', 7);

SELECT name, age
FROM pets
WHERE kind = 'cat'
ORDER BY age DESC;
`,
    },
    whatToTry: [
      "Change 'cat' to 'dog' and run it again.",
      "Add a pet of your own to the INSERT list.",
      "Change ORDER BY age DESC to ASC, or SELECT * to see every column.",
    ],
    breakIt: [
      { id: "table-typo", title: "Misspell the table", file: "code", find: "FROM pets", replace: "FROM pet", kind: "runtime", expect: "Error: no such table: pet. The database only knows the tables you created." },
      { id: "column-typo", title: "Misspell a column", file: "code", find: "SELECT name, age", replace: "SELECT name, agee", kind: "runtime", expect: "Error: no such column: agee. The table has no column with that name; check the spelling against CREATE TABLE." },
      { id: "missing-comma", title: "Forget a comma between rows", file: "code", find: "('Mochi', 'cat', 3),", replace: "('Mochi', 'cat', 3)", kind: "syntax", expect: "Error: near \"(\": syntax error. Each row in a VALUES list is separated by a comma." },
      { id: "too-few-values", title: "Give a row too few values", file: "code", find: "('Pip', 'hamster', 1),", replace: "('Pip', 1),", kind: "runtime", expect: "Error: 2 values for 3 columns. Every row needs one value per column you listed." },
    ],
  },
  {
    id: "sql-scores", lang: "sql", emoji: "📊", title: "Two tables, one answer", blurb: "Join students to their scores and average them.",
    files: {
      code: `CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE scores (student_id INTEGER, subject TEXT, score INTEGER);

INSERT INTO students (name) VALUES ('Ana'), ('Ben'), ('Cleo');
INSERT INTO scores VALUES
  (1, 'math', 92), (1, 'art', 85),
  (2, 'math', 71), (2, 'art', 90),
  (3, 'math', 88);

SELECT students.name, AVG(scores.score) AS average
FROM students
JOIN scores ON scores.student_id = students.id
GROUP BY students.name
ORDER BY average DESC;
`,
    },
    whatToTry: [
      "Change AVG to MAX, or to COUNT(*) to count the scores per student.",
      "Add a WHERE scores.subject = 'math' line before GROUP BY.",
      "Add a new student and a score for them, then run again.",
    ],
    breakIt: [
      { id: "join-typo", title: "Misspell the column you join on", file: "code", find: "scores.student_id = students.id", replace: "scores.studentid = students.id", kind: "runtime", expect: "Error: no such column: scores.studentid. The JOIN line is how the two tables are connected." },
      { id: "no-group", title: "Remove GROUP BY", file: "code", find: "GROUP BY students.name\n", replace: "", kind: "silent", expect: "No error, but the answer is wrong: one row with a single average of everyone. GROUP BY is what gives one answer per student." },
    ],
  },
];

export const startersFor = (lang: Starter["lang"]) => STARTERS.filter((s) => s.lang === lang);
export const starterById = (id: string) => STARTERS.find((s) => s.id === id);

/** Apply one "break it" change to a starter's files. Returns null if the text to change isn't there (the learner edited it). */
export function applyBreak(files: Starter["files"], b: Starter["breakIt"][number]): Starter["files"] | null {
  const src = files[b.file] ?? "";
  if (!src.includes(b.find)) return null;
  return { ...files, [b.file]: src.replace(b.find, b.replace) };
}
