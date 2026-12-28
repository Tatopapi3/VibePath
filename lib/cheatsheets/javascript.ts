// JavaScript cheat sheet. Runnable rows print exactly what `run.out` says (checked by tests/cheatsheets.test.ts).
import type { CheatSheet } from "./types";

export const javascriptSheet: CheatSheet = {
  "slug": "javascript",
  "title": "JavaScript",
  "language": "javascript",
  "emoji": "🟨",
  "intro": "JavaScript is the language of the web: it makes pages interactive, and it also runs on servers, phones and desktop apps. If you can follow a recipe, you can start reading JavaScript.",
  "tutorIntro": [
    "Hi! This is a map of JavaScript, not a textbook. Every section is a table: the code on the left, what it does on the right. You do not need to memorise any of it.",
    "Here is the routine: read one section, press Run on a row to see what it prints, then change the code and run it again. Breaking things on purpose is the fastest way to learn.",
    "When something confuses you, ask me. I can see which section you are on. Ready? We start with the very first lines of JavaScript."
  ],
  "runner": "javascript",
  "sections": [
    {
      "id": "basics",
      "title": "Basic syntax and variables",
      "blurb": "How to store a value, print it, and leave notes in your code.",
      "level": "beginner",
      "tutor": [
        "A variable is a labelled box that holds a value. You make one with let or const, then use its name whenever you need the value back. Read the table top to bottom: each row adds one idea.",
        "Use const by default. Switch to let only when the value has to change later. A very common mistake is trying to change a const: JavaScript will stop you with an error, which is a feature.",
        "console.log is how you look inside your program. Press Run on the first row, then change the message and run it again."
      ],
      "tryIt": {
        "code": "const name = \"Kai\";\nconsole.log(`Hello, ${name}!`);",
        "task": "Change the name to your own, press Run, then add a second line that prints your age."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "console.log(\"Hello, World!\");",
              "desc": "Print a message to the console",
              "run": {
                "out": "Hello, World!"
              }
            },
            {
              "code": "let score = 10;",
              "desc": "Make a variable you can change later",
              "run": {
                "show": "score",
                "out": "10"
              }
            },
            {
              "code": "const name = \"Kai\";",
              "desc": "Make a variable that never gets reassigned",
              "run": {
                "show": "name",
                "out": "Kai"
              }
            },
            {
              "code": "score = score + 1;",
              "desc": "Give a variable a new value",
              "run": {
                "setup": "let score = 10;",
                "show": "score",
                "out": "11"
              }
            },
            {
              "code": "score += 5;",
              "desc": "Shortcut: add to the variable itself",
              "run": {
                "setup": "let score = 10;",
                "show": "score",
                "out": "15"
              }
            },
            {
              "code": "let count;",
              "desc": "A variable with no value yet holds undefined",
              "run": {
                "show": "count",
                "out": "undefined"
              }
            },
            {
              "code": "let firstName = \"Ada\";",
              "desc": "Variable names are written in camelCase",
              "run": {
                "show": "firstName",
                "out": "Ada"
              }
            },
            {
              "code": "const PI = 3.14159;",
              "desc": "UPPER_CASE names mark fixed values",
              "run": {
                "show": "PI",
                "out": "3.14159"
              }
            },
            {
              "code": "let a = 1, b = 2;",
              "desc": "Declare two variables on one line",
              "run": {
                "show": "a + b",
                "out": "3"
              }
            },
            {
              "code": "const total = 3 * 4;",
              "desc": "A variable can hold the result of math",
              "run": {
                "show": "total",
                "out": "12"
              }
            },
            {
              "code": "console.log(\"a\", 1, true);",
              "desc": "Print several things at once",
              "run": {
                "out": "a 1 true"
              }
            },
            {
              "code": "console.log(`Hi ${name}!`);",
              "desc": "Template literal: drop a value into text",
              "run": {
                "setup": "const name = \"Kai\";",
                "out": "Hi Kai!"
              }
            },
            {
              "code": "console.log(`2 + 3 = ${2 + 3}`);",
              "desc": "Anything inside ${ } is calculated first",
              "run": {
                "out": "2 + 3 = 5"
              }
            },
            {
              "code": "// A note for humans. The computer skips it.",
              "desc": "Single-line comment",
              "run": {
                "out": ""
              }
            },
            {
              "code": "/* Longer notes\n   can use many lines */",
              "desc": "Multi-line comment",
              "run": {
                "out": ""
              }
            },
            {
              "code": "var old = \"works, but prefer let or const\";",
              "desc": "Old-style variable; avoid in new code",
              "run": {
                "show": "old",
                "out": "works, but prefer let or const"
              }
            },
            {
              "code": "const age = 30;\nage = 31; // TypeError: Assignment to constant variable.",
              "desc": "A const cannot be reassigned",
              "noRun": "throws an error on purpose"
            }
          ]
        }
      ]
    },
    {
      "id": "types",
      "title": "Types and conversions",
      "blurb": "Numbers, text, true/false and how to turn one into another.",
      "level": "beginner",
      "tutor": [
        "Every value has a type: number, string (text), boolean (true or false), undefined, null, object. typeof tells you which one. The table also shows how to convert between types.",
        "The classic surprise is that + joins text but - does math, so '5' + 1 is '51' while '5' - 1 is 4. When input comes from a form it is always text, so convert it with Number() first.",
        "Run the typeof rows one by one and guess the answer before you press Run. The typeof null row is a famous old quirk, not something you did wrong."
      ],
      "tryIt": {
        "code": "console.log(\"5\" + 1);\nconsole.log(Number(\"5\") + 1);",
        "task": "Run it and compare the two lines. Why do they differ? Then change the 5 to 10."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "console.log(typeof 42);",
              "desc": "Check a value's type: number",
              "run": {
                "out": "number"
              }
            },
            {
              "code": "console.log(typeof \"hi\");",
              "desc": "Text is a string",
              "run": {
                "out": "string"
              }
            },
            {
              "code": "console.log(typeof true);",
              "desc": "true and false are booleans",
              "run": {
                "out": "boolean"
              }
            },
            {
              "code": "console.log(typeof undefined);",
              "desc": "No value yet is undefined",
              "run": {
                "out": "undefined"
              }
            },
            {
              "code": "console.log(typeof null);",
              "desc": "Quirk: null reports as object",
              "run": {
                "out": "object"
              }
            },
            {
              "code": "console.log(typeof [1, 2]);",
              "desc": "Arrays are objects too",
              "run": {
                "out": "object"
              }
            },
            {
              "code": "console.log(Array.isArray([1, 2]));",
              "desc": "The right way to ask: is this an array?",
              "run": {
                "out": "true"
              }
            },
            {
              "code": "console.log(typeof function () {});",
              "desc": "Functions have their own type",
              "run": {
                "out": "function"
              }
            },
            {
              "code": "console.log(Number(\"42\"));",
              "desc": "Convert text to a number",
              "run": {
                "out": "42"
              }
            },
            {
              "code": "console.log(Number(\"abc\"));",
              "desc": "Bad conversions give NaN (not a number)",
              "run": {
                "out": "NaN"
              }
            },
            {
              "code": "console.log(parseInt(\"42px\"));",
              "desc": "Read a whole number from the start of text",
              "run": {
                "out": "42"
              }
            },
            {
              "code": "console.log(parseFloat(\"3.14abc\"));",
              "desc": "Read a decimal number from the start of text",
              "run": {
                "out": "3.14"
              }
            },
            {
              "code": "console.log(String(99) + \"!\");",
              "desc": "Convert a number to text",
              "run": {
                "out": "99!"
              }
            },
            {
              "code": "console.log((99).toString());",
              "desc": "Another way to get text from a number",
              "run": {
                "out": "99"
              }
            },
            {
              "code": "console.log(Boolean(0), Boolean(\"hi\"));",
              "desc": "Convert to true or false",
              "run": {
                "out": "false true"
              }
            },
            {
              "code": "console.log(\"5\" + 1);",
              "desc": "Plus with text joins instead of adding",
              "run": {
                "out": "51"
              }
            },
            {
              "code": "console.log(\"5\" - 1);",
              "desc": "Minus always does math",
              "run": {
                "out": "4"
              }
            },
            {
              "code": "console.log(+\"7\");",
              "desc": "A leading plus converts text to a number",
              "run": {
                "out": "7"
              }
            },
            {
              "code": "console.log(!!\"text\");",
              "desc": "Double bang: is this value truthy?",
              "run": {
                "out": "true"
              }
            },
            {
              "code": "console.log((3.14159).toFixed(2));",
              "desc": "Round to 2 decimals (returns text)",
              "run": {
                "out": "3.14"
              }
            },
            {
              "code": "console.log(Number.isInteger(5.5));",
              "desc": "Is it a whole number?",
              "run": {
                "out": "false"
              }
            },
            {
              "code": "console.log(isNaN(Number(\"abc\")));",
              "desc": "Check whether a conversion failed",
              "run": {
                "out": "true"
              }
            }
          ]
        }
      ]
    },
    {
      "id": "operators",
      "title": "Operators and comparison",
      "blurb": "Math, comparing values, and the shortcuts for choosing between them.",
      "level": "beginner",
      "tutor": [
        "Operators are the small symbols that do the work: math (+ - * / %), comparing (< > ===), and combining conditions (&& || !). Each row shows one operator in action.",
        "Always compare with three equals signs. Two equals signs try to convert types first and give odd answers like 0 == false. The row for == is there so you recognise it, not so you use it.",
        "Try the ?? and ?. rows: they are the modern way to say 'use a default' and 'only go deeper if it exists'. They save a lot of crashes."
      ],
      "tryIt": {
        "code": "const score = 0;\nconsole.log(score || 100);\nconsole.log(score ?? 100);",
        "task": "Run it and explain why the two lines differ. Then change score to null."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "console.log(7 + 3, 7 - 3, 7 * 3);",
              "desc": "Add, subtract, multiply",
              "run": {
                "out": "10 4 21"
              }
            },
            {
              "code": "console.log(7 / 2);",
              "desc": "Division always gives decimals when needed",
              "run": {
                "out": "3.5"
              }
            },
            {
              "code": "console.log(7 % 3);",
              "desc": "Remainder after dividing",
              "run": {
                "out": "1"
              }
            },
            {
              "code": "console.log(2 ** 10);",
              "desc": "Exponent: 2 to the power of 10",
              "run": {
                "out": "1024"
              }
            },
            {
              "code": "x++;",
              "desc": "Add 1 to a number",
              "run": {
                "setup": "let x = 5;",
                "show": "x",
                "out": "6"
              }
            },
            {
              "code": "x--;",
              "desc": "Subtract 1 from a number",
              "run": {
                "setup": "let x = 5;",
                "show": "x",
                "out": "4"
              }
            },
            {
              "code": "console.log(1 === \"1\");",
              "desc": "Strict equal: same value AND same type",
              "run": {
                "out": "false"
              }
            },
            {
              "code": "console.log(1 == \"1\");",
              "desc": "Loose equal converts types; avoid it",
              "run": {
                "out": "true"
              }
            },
            {
              "code": "console.log(1 !== 2);",
              "desc": "Strict not-equal",
              "run": {
                "out": "true"
              }
            },
            {
              "code": "console.log(5 > 3, 5 <= 3);",
              "desc": "Greater than, less than or equal",
              "run": {
                "out": "true false"
              }
            },
            {
              "code": "console.log(NaN === NaN);",
              "desc": "NaN is not equal to itself",
              "run": {
                "out": "false"
              }
            },
            {
              "code": "console.log(true && false);",
              "desc": "AND: both sides must be true",
              "run": {
                "out": "false"
              }
            },
            {
              "code": "console.log(true || false);",
              "desc": "OR: at least one side is true",
              "run": {
                "out": "true"
              }
            },
            {
              "code": "console.log(!true);",
              "desc": "NOT: flips true and false",
              "run": {
                "out": "false"
              }
            },
            {
              "code": "console.log(\"\" || \"default\");",
              "desc": "OR returns the first truthy value",
              "run": {
                "out": "default"
              }
            },
            {
              "code": "console.log(0 ?? 10, null ?? 10);",
              "desc": "?? only replaces null and undefined",
              "run": {
                "out": "0 10"
              }
            },
            {
              "code": "console.log(user?.address?.city);",
              "desc": "Optional chaining: stop safely if missing",
              "run": {
                "setup": "const user = {};",
                "out": "undefined"
              }
            },
            {
              "code": "console.log(age >= 18 ? \"adult\" : \"minor\");",
              "desc": "Ternary: a one-line if/else",
              "run": {
                "setup": "const age = 20;",
                "out": "adult"
              }
            },
            {
              "code": "console.log(0.1 + 0.2);",
              "desc": "Decimals are approximate in every language",
              "run": {
                "out": "0.30000000000000004"
              }
            },
            {
              "code": "console.log([false, 0, \"\", null, undefined, NaN].filter(Boolean).length);",
              "desc": "Falsy values: all six behave like false",
              "run": {
                "out": "0"
              }
            },
            {
              "code": "name ||= \"guest\";",
              "desc": "Set a default only when empty",
              "run": {
                "setup": "let name = \"\";",
                "show": "name",
                "out": "guest"
              }
            },
            {
              "code": "console.log(\"b\" > \"a\");",
              "desc": "Text compares alphabetically",
              "run": {
                "out": "true"
              }
            }
          ]
        }
      ]
    },
    {
      "id": "strings",
      "title": "Strings",
      "blurb": "Everything you can do with text: slice it, search it, change it.",
      "level": "beginner",
      "tutor": [
        "A string is text in quotes. It comes with dozens of built-in helpers, written after a dot, like name.toUpperCase(). These rows are the ones you will use every week.",
        "Strings are immutable: toUpperCase() does not change the original, it returns a new string. Beginners forget to save the result in a variable and wonder why nothing changed.",
        "Try slice with different numbers. The first number is where to start, the second is where to stop (not included), and counting begins at 0."
      ],
      "tryIt": {
        "code": "const word = \"JavaScript\";\nconsole.log(word.slice(0, 4));",
        "task": "Change the numbers in slice to print just 'Script'."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "console.log(\"hello\".length);",
              "desc": "Count the characters",
              "run": {
                "out": "5"
              }
            },
            {
              "code": "console.log(\"hello\".toUpperCase());",
              "desc": "Make it all capitals",
              "run": {
                "out": "HELLO"
              }
            },
            {
              "code": "console.log(\"HELLO\".toLowerCase());",
              "desc": "Make it all lowercase",
              "run": {
                "out": "hello"
              }
            },
            {
              "code": "console.log(\"  hi  \".trim() + \"|\");",
              "desc": "Remove spaces at both ends",
              "run": {
                "out": "hi|"
              }
            },
            {
              "code": "console.log(\"hello\"[0], \"hello\".at(-1));",
              "desc": "Pick a letter by position (0 is first)",
              "run": {
                "out": "h o"
              }
            },
            {
              "code": "console.log(\"JavaScript\".slice(0, 4));",
              "desc": "Cut out part: start, stop (stop excluded)",
              "run": {
                "out": "Java"
              }
            },
            {
              "code": "console.log(\"JavaScript\".slice(-6));",
              "desc": "A negative start counts from the end",
              "run": {
                "out": "Script"
              }
            },
            {
              "code": "console.log(\"hello world\".indexOf(\"world\"));",
              "desc": "Position of a match, or -1 if none",
              "run": {
                "out": "6"
              }
            },
            {
              "code": "console.log(\"hello world\".includes(\"lo w\"));",
              "desc": "Does the text contain this?",
              "run": {
                "out": "true"
              }
            },
            {
              "code": "console.log(\"report.pdf\".endsWith(\".pdf\"));",
              "desc": "Does it end with this?",
              "run": {
                "out": "true"
              }
            },
            {
              "code": "console.log(\"report.pdf\".startsWith(\"rep\"));",
              "desc": "Does it start with this?",
              "run": {
                "out": "true"
              }
            },
            {
              "code": "console.log(\"a-b-c\".replace(\"-\", \"+\"));",
              "desc": "Replace the first match",
              "run": {
                "out": "a+b-c"
              }
            },
            {
              "code": "console.log(\"a-b-c\".replaceAll(\"-\", \"+\"));",
              "desc": "Replace every match",
              "run": {
                "out": "a+b+c"
              }
            },
            {
              "code": "console.log(\"a,b,c\".split(\",\"));",
              "desc": "Split text into an array",
              "run": {
                "out": "[ 'a', 'b', 'c' ]"
              }
            },
            {
              "code": "console.log(\"ab\".repeat(3));",
              "desc": "Repeat text",
              "run": {
                "out": "ababab"
              }
            },
            {
              "code": "console.log(\"7\".padStart(3, \"0\"));",
              "desc": "Pad the front: 007",
              "run": {
                "out": "007"
              }
            },
            {
              "code": "console.log(\"Hello, \" + \"World\");",
              "desc": "Join strings with plus",
              "run": {
                "out": "Hello, World"
              }
            },
            {
              "code": "console.log(\"She said \\\"hi\\\"\");",
              "desc": "Use a backslash to put quotes inside quotes",
              "run": {
                "out": "She said \"hi\""
              }
            },
            {
              "code": "console.log(\"line1\\nline2\");",
              "desc": "\\n starts a new line",
              "run": {
                "out": "line1\nline2"
              }
            },
            {
              "code": "console.log(\"apple\".localeCompare(\"banana\"));",
              "desc": "Alphabetical order: -1, 0 or 1",
              "run": {
                "out": "-1"
              }
            },
            {
              "code": "console.log(\"Hello\".split(\"\").reverse().join(\"\"));",
              "desc": "Reverse a string",
              "run": {
                "out": "olleH"
              }
            }
          ]
        }
      ]
    },
    {
      "id": "control",
      "title": "Control flow",
      "blurb": "Make decisions and repeat work: if, switch and loops.",
      "level": "beginner",
      "tutor": [
        "Normally code runs top to bottom. Control flow lets it choose a path (if, else, switch) or repeat itself (for, while). These are the building blocks of every program.",
        "The most common loop bug is a loop that never ends, because the condition never becomes false. If your page freezes, look at the while condition first.",
        "Run the for loop row, then change the 3 to 5. Then try the for...of row: it is the friendliest way to walk through a list."
      ],
      "tryIt": {
        "code": "for (let i = 1; i <= 3; i++) {\n  console.log(\"Round \" + i);\n}",
        "task": "Make it print 5 rounds, then make it skip round 3 using continue."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "if (age >= 18) {\n  console.log(\"adult\");\n}",
              "desc": "Run code only when a condition is true",
              "run": {
                "setup": "const age = 20;",
                "out": "adult"
              }
            },
            {
              "code": "if (age >= 18) {\n  console.log(\"adult\");\n} else {\n  console.log(\"minor\");\n}",
              "desc": "Choose between two paths",
              "run": {
                "setup": "const age = 12;",
                "out": "minor"
              }
            },
            {
              "code": "if (n > 0) {\n  console.log(\"positive\");\n} else if (n < 0) {\n  console.log(\"negative\");\n} else {\n  console.log(\"zero\");\n}",
              "desc": "Check several conditions in order",
              "run": {
                "setup": "const n = 0;",
                "out": "zero"
              }
            },
            {
              "code": "switch (day) {\n  case \"sat\":\n  case \"sun\":\n    console.log(\"weekend\");\n    break;\n  default:\n    console.log(\"weekday\");\n}",
              "desc": "Pick one branch by exact value",
              "run": {
                "setup": "const day = \"sun\";",
                "out": "weekend"
              }
            },
            {
              "code": "for (let i = 0; i < 3; i++) {\n  console.log(i);\n}",
              "desc": "Repeat a set number of times",
              "run": {
                "out": "0\n1\n2"
              }
            },
            {
              "code": "for (const fruit of [\"apple\", \"pear\"]) {\n  console.log(fruit);\n}",
              "desc": "Visit every item of an array",
              "run": {
                "out": "apple\npear"
              }
            },
            {
              "code": "for (const key in { a: 1, b: 2 }) {\n  console.log(key);\n}",
              "desc": "Visit every key of an object",
              "run": {
                "out": "a\nb"
              }
            },
            {
              "code": "let n = 3;\nwhile (n > 0) {\n  console.log(n);\n  n--;\n}",
              "desc": "Repeat while a condition stays true",
              "run": {
                "out": "3\n2\n1"
              }
            },
            {
              "code": "let n = 0;\ndo {\n  console.log(\"runs once\");\n} while (n > 0);",
              "desc": "Always runs at least once",
              "run": {
                "out": "runs once"
              }
            },
            {
              "code": "for (let i = 0; i < 10; i++) {\n  if (i === 3) break;\n  console.log(i);\n}",
              "desc": "Stop the loop early",
              "run": {
                "out": "0\n1\n2"
              }
            },
            {
              "code": "for (let i = 0; i < 4; i++) {\n  if (i === 2) continue;\n  console.log(i);\n}",
              "desc": "Skip this round, keep looping",
              "run": {
                "out": "0\n1\n3"
              }
            },
            {
              "code": "for (const [i, v] of [\"a\", \"b\"].entries()) {\n  console.log(i, v);\n}",
              "desc": "Loop with the position and the value",
              "run": {
                "out": "0 a\n1 b"
              }
            },
            {
              "code": "let total = 0;\nfor (let i = 1; i <= 100; i++) total += i;\nconsole.log(total);",
              "desc": "Add up the numbers 1 to 100",
              "run": {
                "out": "5050"
              }
            },
            {
              "code": "for (let row = 1; row <= 2; row++) {\n  for (let col = 1; col <= 2; col++) {\n    console.log(row, col);\n  }\n}",
              "desc": "A loop inside a loop",
              "run": {
                "out": "1 1\n1 2\n2 1\n2 2"
              }
            },
            {
              "code": "const grade = score >= 90 ? \"A\" : \"B\";\nconsole.log(grade);",
              "desc": "Ternary: choose a value in one line",
              "run": {
                "setup": "const score = 95;",
                "out": "A"
              }
            }
          ]
        }
      ]
    },
    {
      "id": "arrays",
      "title": "Arrays",
      "blurb": "An ordered list of values: create it, read it, add and remove.",
      "level": "beginner",
      "tutor": [
        "An array is a numbered list. The first item is at position 0, not 1: that trips up almost everyone once. Square brackets read an item, and a few methods add or remove them.",
        "Notice which methods change the original array (push, pop, shift, unshift, reverse) and which return a new one (concat, slice, the spread operator). Mixing them up is a classic source of bugs.",
        "Run push and pop, and watch the array change. Then try picking the last item with at(-1)."
      ],
      "tryIt": {
        "code": "const fruits = [\"apple\", \"pear\"];\nfruits.push(\"plum\");\nconsole.log(fruits);",
        "task": "Add two more fruits, then remove the first one with shift() and print again."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "const nums = [10, 20, 30];",
              "desc": "Create an array",
              "run": {
                "show": "nums",
                "out": "[ 10, 20, 30 ]"
              }
            },
            {
              "code": "console.log(nums[0], nums[2]);",
              "desc": "Read an item by position (starts at 0)",
              "run": {
                "setup": "const nums = [10, 20, 30];",
                "out": "10 30"
              }
            },
            {
              "code": "console.log(nums.length);",
              "desc": "How many items?",
              "run": {
                "setup": "const nums = [10, 20, 30];",
                "out": "3"
              }
            },
            {
              "code": "console.log(nums.at(-1));",
              "desc": "The last item",
              "run": {
                "setup": "const nums = [10, 20, 30];",
                "out": "30"
              }
            },
            {
              "code": "nums.push(40);",
              "desc": "Add to the end",
              "run": {
                "setup": "const nums = [10, 20, 30];",
                "show": "nums",
                "out": "[ 10, 20, 30, 40 ]"
              }
            },
            {
              "code": "nums.pop();",
              "desc": "Remove from the end",
              "run": {
                "setup": "const nums = [10, 20, 30];",
                "show": "nums",
                "out": "[ 10, 20 ]"
              }
            },
            {
              "code": "nums.unshift(5);",
              "desc": "Add to the start",
              "run": {
                "setup": "const nums = [10, 20, 30];",
                "show": "nums",
                "out": "[ 5, 10, 20, 30 ]"
              }
            },
            {
              "code": "nums.shift();",
              "desc": "Remove from the start",
              "run": {
                "setup": "const nums = [10, 20, 30];",
                "show": "nums",
                "out": "[ 20, 30 ]"
              }
            },
            {
              "code": "nums[1] = 99;",
              "desc": "Change an item",
              "run": {
                "setup": "const nums = [10, 20, 30];",
                "show": "nums",
                "out": "[ 10, 99, 30 ]"
              }
            },
            {
              "code": "console.log(nums.includes(20));",
              "desc": "Is this value in the array?",
              "run": {
                "setup": "const nums = [10, 20, 30];",
                "out": "true"
              }
            },
            {
              "code": "console.log(nums.indexOf(30));",
              "desc": "Where is it? (-1 means not found)",
              "run": {
                "setup": "const nums = [10, 20, 30];",
                "out": "2"
              }
            },
            {
              "code": "console.log(nums.join(\" - \"));",
              "desc": "Glue the items into one string",
              "run": {
                "setup": "const nums = [10, 20, 30];",
                "out": "10 - 20 - 30"
              }
            },
            {
              "code": "console.log([...nums, 40]);",
              "desc": "Copy an array and add to it",
              "run": {
                "setup": "const nums = [10, 20, 30];",
                "out": "[ 10, 20, 30, 40 ]"
              }
            },
            {
              "code": "console.log([1, 2].concat([3, 4]));",
              "desc": "Join two arrays",
              "run": {
                "out": "[ 1, 2, 3, 4 ]"
              }
            },
            {
              "code": "console.log(Array.from({ length: 3 }, (_, i) => i * 2));",
              "desc": "Build an array from a rule",
              "run": {
                "out": "[ 0, 2, 4 ]"
              }
            },
            {
              "code": "console.log(new Array(3).fill(0));",
              "desc": "An array of three zeros",
              "run": {
                "out": "[ 0, 0, 0 ]"
              }
            },
            {
              "code": "console.log([3, 1, 2].reverse());",
              "desc": "Flip the order (changes the original)",
              "run": {
                "out": "[ 2, 1, 3 ]"
              }
            },
            {
              "code": "const [first, second] = [10, 20, 30];\nconsole.log(first, second);",
              "desc": "Unpack items into variables",
              "run": {
                "out": "10 20"
              }
            },
            {
              "code": "console.log([1, [2, [3]]].flat(Infinity));",
              "desc": "Flatten nested arrays",
              "run": {
                "out": "[ 1, 2, 3 ]"
              }
            }
          ]
        }
      ]
    },
    {
      "id": "functions",
      "title": "Functions",
      "blurb": "Reusable blocks of code: give them inputs, get a result back.",
      "level": "beginner",
      "tutor": [
        "A function is a recipe you write once and use many times. Parameters are the ingredients, and return is the finished dish. Arrow functions are a shorter way to write the same thing.",
        "A function that forgets return gives back undefined. If your result prints as undefined, check for a missing return first.",
        "Run the closure row at the bottom: the counter remembers its number between calls. It looks like magic until you see that the inner function keeps access to the variable around it."
      ],
      "tryIt": {
        "code": "const square = (n) => n * n;\nconsole.log(square(5));",
        "task": "Write a function called cube that returns n * n * n and print cube(3)."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "function greet(name) {\n  return \"Hello, \" + name;\n}\nconsole.log(greet(\"Kai\"));",
              "desc": "Declare a function, then call it",
              "run": {
                "out": "Hello, Kai"
              }
            },
            {
              "code": "function add(a, b) {\n  return a + b;\n}\nconsole.log(add(2, 3));",
              "desc": "Take inputs and return a result",
              "run": {
                "out": "5"
              }
            },
            {
              "code": "const double = (n) => n * 2;\nconsole.log(double(4));",
              "desc": "Arrow function with one expression",
              "run": {
                "out": "8"
              }
            },
            {
              "code": "const area = (w, h) => {\n  const result = w * h;\n  return result;\n};\nconsole.log(area(3, 4));",
              "desc": "Arrow function with a body",
              "run": {
                "out": "12"
              }
            },
            {
              "code": "function hello(name = \"friend\") {\n  return \"Hi \" + name;\n}\nconsole.log(hello());",
              "desc": "Default value when no input is given",
              "run": {
                "out": "Hi friend"
              }
            },
            {
              "code": "function sum(...nums) {\n  return nums.reduce((a, b) => a + b, 0);\n}\nconsole.log(sum(1, 2, 3));",
              "desc": "Rest: collect any number of inputs",
              "run": {
                "out": "6"
              }
            },
            {
              "code": "console.log(Math.max(...[4, 9, 2]));",
              "desc": "Spread: turn an array into separate inputs",
              "run": {
                "out": "9"
              }
            },
            {
              "code": "function show({ name, age }) {\n  return name + \" is \" + age;\n}\nconsole.log(show({ name: \"Ada\", age: 36 }));",
              "desc": "Take an object and unpack it",
              "run": {
                "out": "Ada is 36"
              }
            },
            {
              "code": "const shout = function (s) {\n  return s.toUpperCase();\n};\nconsole.log(shout(\"hey\"));",
              "desc": "A function stored in a variable",
              "run": {
                "out": "HEY"
              }
            },
            {
              "code": "[1, 2, 3].forEach((n) => console.log(n * 10));",
              "desc": "Callback: hand a function to another function",
              "run": {
                "out": "10\n20\n30"
              }
            },
            {
              "code": "function makeCounter() {\n  let count = 0;\n  return () => ++count;\n}\nconst next = makeCounter();\nnext();\nconsole.log(next());",
              "desc": "Closure: a function remembers its surroundings",
              "run": {
                "out": "2"
              }
            },
            {
              "code": "const add = (a) => (b) => a + b;\nconsole.log(add(2)(3));",
              "desc": "A function that returns a function",
              "run": {
                "out": "5"
              }
            },
            {
              "code": "function factorial(n) {\n  return n <= 1 ? 1 : n * factorial(n - 1);\n}\nconsole.log(factorial(5));",
              "desc": "Recursion: a function that calls itself",
              "run": {
                "out": "120"
              }
            },
            {
              "code": "(function () {\n  console.log(\"runs right away\");\n})();",
              "desc": "Run a function the moment it is defined",
              "run": {
                "out": "runs right away"
              }
            },
            {
              "code": "console.log(typeof greet);",
              "desc": "Function declarations are available before they appear",
              "run": {
                "setup": "function greet() {}",
                "out": "function"
              }
            },
            {
              "code": "function noReturn() {}\nconsole.log(noReturn());",
              "desc": "Forgetting return gives undefined",
              "run": {
                "out": "undefined"
              }
            },
            {
              "code": "const name = \"outer\";\nfunction test() {\n  const name = \"inner\";\n  return name;\n}\nconsole.log(test(), name);",
              "desc": "Variables inside a function stay inside",
              "run": {
                "out": "inner outer"
              }
            }
          ]
        }
      ]
    },
    {
      "id": "array-methods",
      "title": "Array methods",
      "blurb": "The everyday tools for transforming, searching and sorting lists.",
      "level": "medium",
      "tutor": [
        "These are the workhorses of real JavaScript. map transforms every item, filter keeps some, reduce boils a list down to one value, and find grabs the first match. Each takes a small function as input.",
        "Watch out: sort() with no input sorts as text, so 10 comes before 9. Always pass a compare function for numbers. The two sort rows next to each other show the difference.",
        "Chain them: filter then map is how most data screens are built. Run the chain row and read it left to right like a sentence."
      ],
      "tryIt": {
        "code": "const prices = [5, 12, 8, 20];\nconsole.log(prices.filter((p) => p > 6).map((p) => p * 2));",
        "task": "Change the filter so only prices under 10 are kept, then add .reduce to total them."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "console.log([1, 2, 3].map((n) => n * 2));",
              "desc": "Transform every item into a new array",
              "run": {
                "out": "[ 2, 4, 6 ]"
              }
            },
            {
              "code": "console.log([1, 2, 3, 4].filter((n) => n % 2 === 0));",
              "desc": "Keep only the items that pass a test",
              "run": {
                "out": "[ 2, 4 ]"
              }
            },
            {
              "code": "console.log([1, 2, 3, 4].reduce((sum, n) => sum + n, 0));",
              "desc": "Boil a list down to one value",
              "run": {
                "out": "10"
              }
            },
            {
              "code": "console.log([5, 12, 8].find((n) => n > 6));",
              "desc": "First item that passes (or undefined)",
              "run": {
                "out": "12"
              }
            },
            {
              "code": "console.log([5, 12, 8].findIndex((n) => n > 6));",
              "desc": "Position of the first match",
              "run": {
                "out": "1"
              }
            },
            {
              "code": "console.log([5, 12, 8].findLast((n) => n > 6));",
              "desc": "Last item that passes",
              "run": {
                "out": "8"
              }
            },
            {
              "code": "console.log([1, 2, 3].some((n) => n > 2));",
              "desc": "Does at least one item pass?",
              "run": {
                "out": "true"
              }
            },
            {
              "code": "console.log([1, 2, 3].every((n) => n > 0));",
              "desc": "Do all items pass?",
              "run": {
                "out": "true"
              }
            },
            {
              "code": "console.log([3, 1, 2].sort((a, b) => a - b));",
              "desc": "Sort numbers, smallest first",
              "run": {
                "out": "[ 1, 2, 3 ]"
              }
            },
            {
              "code": "console.log([10, 9, 1].sort());",
              "desc": "Careful: no compare function sorts as text",
              "run": {
                "out": "[ 1, 10, 9 ]"
              }
            },
            {
              "code": "console.log([\"pear\", \"apple\"].sort());",
              "desc": "Words sort alphabetically by default",
              "run": {
                "out": "[ 'apple', 'pear' ]"
              }
            },
            {
              "code": "console.log([3, 1, 2].toSorted((a, b) => b - a));",
              "desc": "Sort into a new array (original untouched)",
              "run": {
                "out": "[ 3, 2, 1 ]"
              }
            },
            {
              "code": "console.log([1, 2, 3, 4].slice(1, 3));",
              "desc": "Copy part of an array (stop excluded)",
              "run": {
                "out": "[ 2, 3 ]"
              }
            },
            {
              "code": "const a = [1, 2, 3, 4];\nconsole.log(a.splice(1, 2), a);",
              "desc": "Remove items in place and get them back",
              "run": {
                "out": "[ 2, 3 ] [ 1, 4 ]"
              }
            },
            {
              "code": "const a = [1, 4];\na.splice(1, 0, 2, 3);\nconsole.log(a);",
              "desc": "Insert items at a position",
              "run": {
                "out": "[ 1, 2, 3, 4 ]"
              }
            },
            {
              "code": "console.log([[1, 2], [3]].flat());",
              "desc": "Flatten one level of nesting",
              "run": {
                "out": "[ 1, 2, 3 ]"
              }
            },
            {
              "code": "console.log([\"a b\", \"c\"].flatMap((s) => s.split(\" \")));",
              "desc": "Map, then flatten in one step",
              "run": {
                "out": "[ 'a', 'b', 'c' ]"
              }
            },
            {
              "code": "console.log([1, 2, 3, 4].filter((n) => n > 1).map((n) => n * 10));",
              "desc": "Chain methods: filter, then map",
              "run": {
                "out": "[ 20, 30, 40 ]"
              }
            },
            {
              "code": "const people = [{ name: \"Ada\" }, { name: \"Bo\" }];\nconsole.log(people.map((p) => p.name));",
              "desc": "Pull one field out of every object",
              "run": {
                "out": "[ 'Ada', 'Bo' ]"
              }
            },
            {
              "code": "const words = [\"a\", \"b\", \"a\"];\nconsole.log([...new Set(words)]);",
              "desc": "Remove duplicates with a Set",
              "run": {
                "out": "[ 'a', 'b' ]"
              }
            },
            {
              "code": "console.log(Math.max(...[3, 9, 4]));",
              "desc": "Largest number in an array",
              "run": {
                "out": "9"
              }
            },
            {
              "code": "const counts = {};\nfor (const w of [\"a\", \"b\", \"a\"]) counts[w] = (counts[w] ?? 0) + 1;\nconsole.log(counts);",
              "desc": "Count how often each item appears",
              "run": {
                "out": "{ a: 2, b: 1 }"
              }
            }
          ]
        }
      ]
    },
    {
      "id": "objects",
      "title": "Objects and JSON",
      "blurb": "Group related values under names, copy them, and turn them into text.",
      "level": "medium",
      "tutor": [
        "An object bundles related facts: a user has a name, an age and an email. You read each fact by its key. Objects are everywhere in JavaScript, and JSON is just an object written as text so it can travel over the internet.",
        "Assigning an object to a new variable does not copy it: both names point at the same thing. Use spread or structuredClone to make a real copy. This is behind many mysterious bugs.",
        "Try the destructuring rows: they unpack values in one line and make code much shorter. Then change a key and see what Object.entries gives you."
      ],
      "tryIt": {
        "code": "const pet = { name: \"Rex\", age: 3 };\nconsole.log(pet.name);",
        "task": "Add a 'species' property, then print the whole pet with JSON.stringify(pet, null, 2)."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "const user = { name: \"Ada\", age: 36 };",
              "desc": "Create an object",
              "run": {
                "show": "user",
                "out": "{ name: 'Ada', age: 36 }"
              }
            },
            {
              "code": "console.log(user.name, user[\"age\"]);",
              "desc": "Read a value with dot or brackets",
              "run": {
                "setup": "const user = { name: \"Ada\", age: 36 };",
                "out": "Ada 36"
              }
            },
            {
              "code": "user.email = \"ada@example.com\";",
              "desc": "Add or change a property",
              "run": {
                "setup": "const user = { name: \"Ada\" };",
                "show": "user",
                "out": "{ name: 'Ada', email: 'ada@example.com' }"
              }
            },
            {
              "code": "delete user.age;",
              "desc": "Remove a property",
              "run": {
                "setup": "const user = { name: \"Ada\", age: 36 };",
                "show": "user",
                "out": "{ name: 'Ada' }"
              }
            },
            {
              "code": "console.log(\"name\" in user);",
              "desc": "Does this key exist?",
              "run": {
                "setup": "const user = { name: \"Ada\" };",
                "out": "true"
              }
            },
            {
              "code": "console.log(Object.keys(user));",
              "desc": "List the keys",
              "run": {
                "setup": "const user = { name: \"Ada\", age: 36 };",
                "out": "[ 'name', 'age' ]"
              }
            },
            {
              "code": "console.log(Object.values(user));",
              "desc": "List the values",
              "run": {
                "setup": "const user = { name: \"Ada\", age: 36 };",
                "out": "[ 'Ada', 36 ]"
              }
            },
            {
              "code": "console.log(Object.entries(user));",
              "desc": "List [key, value] pairs",
              "run": {
                "setup": "const user = { name: \"Ada\", age: 36 };",
                "out": "[ [ 'name', 'Ada' ], [ 'age', 36 ] ]"
              }
            },
            {
              "code": "const { name, age } = user;\nconsole.log(name, age);",
              "desc": "Destructuring: unpack keys into variables",
              "run": {
                "setup": "const user = { name: \"Ada\", age: 36 };",
                "out": "Ada 36"
              }
            },
            {
              "code": "const { name: fullName } = user;\nconsole.log(fullName);",
              "desc": "Unpack and rename in one go",
              "run": {
                "setup": "const user = { name: \"Ada\" };",
                "out": "Ada"
              }
            },
            {
              "code": "const { role = \"guest\" } = user;\nconsole.log(role);",
              "desc": "Destructure with a default",
              "run": {
                "setup": "const user = { name: \"Ada\" };",
                "out": "guest"
              }
            },
            {
              "code": "const copy = { ...user, age: 37 };\nconsole.log(copy);",
              "desc": "Copy an object and change one field",
              "run": {
                "setup": "const user = { name: \"Ada\", age: 36 };",
                "out": "{ name: 'Ada', age: 37 }"
              }
            },
            {
              "code": "console.log({ ...{ a: 1 }, ...{ b: 2 } });",
              "desc": "Merge two objects",
              "run": {
                "out": "{ a: 1, b: 2 }"
              }
            },
            {
              "code": "const x = 1, y = 2;\nconsole.log({ x, y });",
              "desc": "Shorthand: key name equals variable name",
              "run": {
                "out": "{ x: 1, y: 2 }"
              }
            },
            {
              "code": "const key = \"color\";\nconsole.log({ [key]: \"red\" });",
              "desc": "Use a variable as the key",
              "run": {
                "out": "{ color: 'red' }"
              }
            },
            {
              "code": "const dog = {\n  name: \"Rex\",\n  bark() {\n    return this.name + \" says woof\";\n  },\n};\nconsole.log(dog.bark());",
              "desc": "A method: a function stored in an object",
              "run": {
                "out": "Rex says woof"
              }
            },
            {
              "code": "console.log(user.address?.city);",
              "desc": "Safe read of something that may not exist",
              "run": {
                "setup": "const user = { name: \"Ada\" };",
                "out": "undefined"
              }
            },
            {
              "code": "console.log(JSON.stringify({ a: 1, b: [2, 3] }));",
              "desc": "Turn an object into JSON text",
              "run": {
                "out": "{\"a\":1,\"b\":[2,3]}"
              }
            },
            {
              "code": "console.log(JSON.stringify({ a: 1 }, null, 2));",
              "desc": "Pretty-print JSON with indentation",
              "run": {
                "out": "{\n  \"a\": 1\n}"
              }
            },
            {
              "code": "console.log(JSON.parse('{\"a\":1,\"b\":[2,3]}').b[1]);",
              "desc": "Turn JSON text back into an object",
              "run": {
                "out": "3"
              }
            },
            {
              "code": "const original = { n: { v: 1 } };\nconst deep = structuredClone(original);\ndeep.n.v = 2;\nconsole.log(original.n.v);",
              "desc": "A true deep copy that does not affect the original",
              "run": {
                "out": "1"
              }
            },
            {
              "code": "console.log(Object.fromEntries([[\"a\", 1], [\"b\", 2]]));",
              "desc": "Build an object from pairs",
              "run": {
                "out": "{ a: 1, b: 2 }"
              }
            },
            {
              "code": "const frozen = Object.freeze({ a: 1 });\nconsole.log(Object.isFrozen(frozen));",
              "desc": "Freeze an object so it cannot change",
              "run": {
                "out": "true"
              }
            },
            {
              "code": "const m = new Map([[\"a\", 1]]);\nm.set(\"b\", 2);\nconsole.log(m.get(\"b\"), m.size);",
              "desc": "Map: key-value pairs with any key type",
              "run": {
                "out": "2 2"
              }
            }
          ]
        }
      ]
    },
    {
      "id": "classes",
      "title": "Classes and objects",
      "blurb": "A blueprint for making many similar objects with shared behaviour.",
      "level": "medium",
      "tutor": [
        "A class is a blueprint, and each object made from it with new is a separate thing built from that plan. The constructor sets up the starting values, and methods are the actions the object can do.",
        "Inside a class, this means the object that is being used. Forgetting new when you create an object is a common error: the class refuses to run without it.",
        "Read the extends row: a Dog can do everything an Animal does, plus its own tricks. That reuse is the reason classes exist."
      ],
      "tryIt": {
        "code": "class Cat {\n  constructor(name) {\n    this.name = name;\n  }\n  meow() {\n    return this.name + \" says meow\";\n  }\n}\nconsole.log(new Cat(\"Mia\").meow());",
        "task": "Add a 'sleep' method that returns the name plus ' is sleeping', and call it."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "class Dog {\n  constructor(name) {\n    this.name = name;\n  }\n  bark() {\n    return this.name + \" says woof\";\n  }\n}",
              "desc": "Define a class (a blueprint for objects)",
              "run": {
                "show": "new Dog(\"Rex\").bark()",
                "out": "Rex says woof"
              }
            },
            {
              "code": "console.log(new Dog(\"Rex\").name);",
              "desc": "Read a property of an object",
              "run": {
                "setup": "class Dog { constructor(name) { this.name = name; } }",
                "out": "Rex"
              }
            },
            {
              "code": "const a = new Dog(\"A\");\nconst b = new Dog(\"B\");\nconsole.log(a.name, b.name);",
              "desc": "Each object keeps its own values",
              "run": {
                "setup": "class Dog { constructor(name) { this.name = name; } }",
                "out": "A B"
              }
            },
            {
              "code": "class Puppy extends Dog {\n  bark() {\n    return super.bark() + \" (squeaky)\";\n  }\n}\nconsole.log(new Puppy(\"Bit\").bark());",
              "desc": "extends: reuse and tweak another class",
              "run": {
                "setup": "class Dog { constructor(name) { this.name = name; } bark() { return this.name + \" says woof\"; } }",
                "out": "Bit says woof (squeaky)"
              }
            },
            {
              "code": "class Counter {\n  static created = 0;\n  constructor() {\n    Counter.created++;\n  }\n}\nnew Counter();\nconsole.log(Counter.created);",
              "desc": "static: belongs to the class, not each object",
              "run": {
                "out": "1"
              }
            },
            {
              "code": "class Circle {\n  constructor(r) {\n    this.r = r;\n  }\n  get area() {\n    return Math.round(Math.PI * this.r ** 2);\n  }\n}",
              "desc": "A getter: looks like a property, runs code",
              "run": {
                "show": "new Circle(2).area",
                "out": "13"
              }
            },
            {
              "code": "class Wallet {\n  #money = 5;\n  spend(n) {\n    this.#money -= n;\n    return this.#money;\n  }\n}\nconsole.log(new Wallet().spend(2));",
              "desc": "#private fields are hidden from the outside",
              "run": {
                "out": "3"
              }
            },
            {
              "code": "console.log(new Dog(\"Rex\") instanceof Dog);",
              "desc": "Was this object made from that class?",
              "run": {
                "setup": "class Dog { constructor(name) { this.name = name; } }",
                "out": "true"
              }
            },
            {
              "code": "class Temp {\n  constructor(c) {\n    this.c = c;\n  }\n  toString() {\n    return this.c + \" degrees\";\n  }\n}",
              "desc": "toString controls how an object becomes text",
              "run": {
                "show": "`${new Temp(21)}`",
                "out": "21 degrees"
              }
            },
            {
              "code": "console.log(typeof class {});",
              "desc": "Under the hood a class is still a function",
              "run": {
                "out": "function"
              }
            }
          ]
        }
      ]
    },
    {
      "id": "errors",
      "title": "Errors and debugging",
      "blurb": "Catch problems before they crash your program, and read what they say.",
      "level": "medium",
      "tutor": [
        "When something goes wrong JavaScript throws an error and stops. try and catch let you handle it gracefully instead: the code in try runs, and if it throws, catch takes over.",
        "Read error messages from the top: the name (like TypeError) tells you the kind of problem, and the message tells you what. Do not catch an error and then ignore it: you will not know your code is broken.",
        "Run the throw row and look at the name and message separately. That is exactly what you will use when debugging real bugs."
      ],
      "tryIt": {
        "code": "try {\n  JSON.parse(\"{oops\");\n} catch (e) {\n  console.log(\"Problem:\", e.name);\n}",
        "task": "Change the bad JSON to valid JSON like '{\"a\":1}' and see that the catch no longer runs."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "try {\n  JSON.parse(\"{bad\");\n} catch (e) {\n  console.log(\"caught\", e.name);\n}",
              "desc": "try/catch: handle a failure without crashing",
              "run": {
                "out": "caught SyntaxError"
              }
            },
            {
              "code": "try {\n  console.log(\"ok\");\n} catch (e) {\n  console.log(\"never\");\n} finally {\n  console.log(\"always runs\");\n}",
              "desc": "finally runs whether or not it failed",
              "run": {
                "out": "ok\nalways runs"
              }
            },
            {
              "code": "try {\n  throw new Error(\"Something broke\");\n} catch (e) {\n  console.log(e.message);\n}",
              "desc": "Throw your own error",
              "run": {
                "out": "Something broke"
              }
            },
            {
              "code": "try {\n  null.name;\n} catch (e) {\n  console.log(e.name);\n}",
              "desc": "TypeError: using a value the wrong way",
              "run": {
                "out": "TypeError"
              }
            },
            {
              "code": "try {\n  missingVariable;\n} catch (e) {\n  console.log(e.name);\n}",
              "desc": "ReferenceError: a name that does not exist",
              "run": {
                "out": "ReferenceError"
              }
            },
            {
              "code": "try {\n  JSON.parse(\"{bad\");\n} catch {\n  console.log(\"optional catch binding\");\n}",
              "desc": "Catch without naming the error",
              "run": {
                "out": "optional catch binding"
              }
            },
            {
              "code": "class AppError extends Error {\n  constructor(message) {\n    super(message);\n    this.name = \"AppError\";\n  }\n}",
              "desc": "Make your own kind of error",
              "run": {
                "show": "new AppError(\"custom\").toString()",
                "out": "AppError: custom"
              }
            },
            {
              "code": "function divide(a, b) {\n  if (b === 0) throw new RangeError(\"b cannot be 0\");\n  return a / b;\n}\ntry { divide(1, 0); } catch (e) { console.log(e instanceof RangeError); }",
              "desc": "Check the kind of error with instanceof",
              "run": {
                "out": "true"
              }
            },
            {
              "code": "console.log(\"value:\", { a: 1 });",
              "desc": "console.log: look inside your program",
              "run": {
                "out": "value: { a: 1 }"
              }
            },
            {
              "code": "console.table([{ a: 1 }, { a: 2 }]);",
              "desc": "console.table prints a list of objects as a table",
              "noRun": "prints a formatted table to the console, which is not captured here"
            },
            {
              "code": "console.error(\"something is wrong\");",
              "desc": "console.error: log in red as an error",
              "noRun": "prints to the error stream, not the normal output"
            },
            {
              "code": "debugger;",
              "desc": "Pause here when developer tools are open",
              "noRun": "only does something inside a browser debugger"
            },
            {
              "code": "console.assert(total > 0, \"total should be positive\");",
              "desc": "Print a warning only when a check fails",
              "noRun": "only prints when the check fails, and the console is not captured here"
            }
          ]
        }
      ]
    },
    {
      "id": "math-dates-regex",
      "title": "Math, dates and patterns",
      "blurb": "Round numbers, work with dates, and find patterns in text.",
      "level": "medium",
      "tutor": [
        "Three small toolboxes in one section. Math handles rounding and powers, Date handles days and times, and regular expressions (the slashes) describe patterns to look for in text.",
        "Dates count months from 0, so January is 0 and December is 11. Nearly everyone gets bitten by this once. Regular expressions look scary but start small: \\d means a digit, + means one or more.",
        "Run the regex rows and read each pattern out loud: 'one or more digits', 'start of text, word characters, an at sign'. Then change the text it tests."
      ],
      "tryIt": {
        "code": "console.log(Math.round(7.45 * 10) / 10);\nconsole.log(new Date(2024, 11, 25).getMonth());",
        "task": "Print the month number of your own birthday (remember January is 0)."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "console.log(Math.round(2.5), Math.round(2.4));",
              "desc": "Round to the nearest whole number",
              "run": {
                "out": "3 2"
              }
            },
            {
              "code": "console.log(Math.floor(2.9), Math.ceil(2.1));",
              "desc": "Round down or up",
              "run": {
                "out": "2 3"
              }
            },
            {
              "code": "console.log(Math.trunc(-2.9));",
              "desc": "Chop off the decimals",
              "run": {
                "out": "-2"
              }
            },
            {
              "code": "console.log(Math.max(1, 5, 3), Math.min(1, 5, 3));",
              "desc": "Largest and smallest",
              "run": {
                "out": "5 1"
              }
            },
            {
              "code": "console.log(Math.abs(-7), Math.sqrt(16), Math.pow(2, 3));",
              "desc": "Absolute value, square root, power",
              "run": {
                "out": "7 4 8"
              }
            },
            {
              "code": "console.log(Math.random() < 1);",
              "desc": "Random number from 0 up to (not including) 1",
              "run": {
                "out": "true"
              }
            },
            {
              "code": "console.log(Math.floor(Math.random() * 6) + 1 <= 6);",
              "desc": "Roll a dice: random whole number 1 to 6",
              "run": {
                "out": "true"
              }
            },
            {
              "code": "console.log(new Date(\"2024-03-15T00:00:00Z\").toISOString());",
              "desc": "Make a date from text",
              "run": {
                "out": "2024-03-15T00:00:00.000Z"
              }
            },
            {
              "code": "console.log(new Date(2024, 0, 15).getMonth());",
              "desc": "Months count from 0: January is 0",
              "run": {
                "out": "0"
              }
            },
            {
              "code": "console.log(new Date(2024, 0, 15).getFullYear());",
              "desc": "Read the year",
              "run": {
                "out": "2024"
              }
            },
            {
              "code": "console.log(typeof Date.now());",
              "desc": "Milliseconds since 1970: a timestamp",
              "run": {
                "out": "number"
              }
            },
            {
              "code": "const d = new Date(\"2024-01-31T12:00:00Z\");\nd.setUTCDate(d.getUTCDate() + 1);\nconsole.log(d.toISOString().slice(0, 10));",
              "desc": "Add a day to a date",
              "run": {
                "out": "2024-02-01"
              }
            },
            {
              "code": "console.log((1234567.891).toLocaleString(\"en-US\"));",
              "desc": "Format a number with commas",
              "run": {
                "out": "1,234,567.891"
              }
            },
            {
              "code": "console.log(new Intl.NumberFormat(\"en-US\", { style: \"currency\", currency: \"USD\" }).format(9.5));",
              "desc": "Format money",
              "run": {
                "out": "$9.50"
              }
            },
            {
              "code": "console.log(/\\d+/.test(\"abc123\"));",
              "desc": "Regex: does the text match the pattern?",
              "run": {
                "out": "true"
              }
            },
            {
              "code": "console.log(\"a1b22c333\".match(/\\d+/g));",
              "desc": "Find every match",
              "run": {
                "out": "[ '1', '22', '333' ]"
              }
            },
            {
              "code": "console.log(\"2024-03-15\".replace(/(\\d+)-(\\d+)-(\\d+)/, \"$3/$2/$1\"));",
              "desc": "Rearrange pieces with capture groups",
              "run": {
                "out": "15/03/2024"
              }
            },
            {
              "code": "console.log(/^[\\w.]+@[\\w.]+\\.\\w+$/.test(\"ada@example.com\"));",
              "desc": "A simple email shape check",
              "run": {
                "out": "true"
              }
            },
            {
              "code": "const m = \"Ada, 36\".match(/(?<name>\\w+), (?<age>\\d+)/);\nconsole.log(m.groups.name, m.groups.age);",
              "desc": "Named groups: pull out labelled parts",
              "run": {
                "out": "Ada 36"
              }
            },
            {
              "code": "console.log(\"a  b   c\".split(/\\s+/));",
              "desc": "Split on any amount of whitespace",
              "run": {
                "out": "[ 'a', 'b', 'c' ]"
              }
            }
          ]
        }
      ]
    },
    {
      "id": "dom",
      "title": "The DOM and events",
      "blurb": "Find parts of a web page, change them, and react to clicks.",
      "level": "medium",
      "tutor": [
        "The DOM is the page turned into objects your code can reach. You find an element, then read or change it, and you listen for events like clicks. This is how every interactive website works.",
        "These rows need a real web page, so they cannot run here. Read them as a recipe: find, change, listen. The usual bug is that the script runs before the element exists, so it finds null.",
        "When you reach the lessons, you will try these in the browser. For now just notice the pattern: querySelector finds, addEventListener listens, classList and textContent change things."
      ],
      "tryIt": {
        "code": "const heading = { textContent: \"Old title\" };\nheading.textContent = \"New title\";\nconsole.log(heading.textContent);",
        "task": "Elements are objects, and this stand-in works the same way. Change the text, run it, then imagine the same line on a real page."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "const title = document.querySelector(\"h1\");",
              "desc": "Find the first matching element",
              "noRun": "needs a browser page (the DOM does not exist outside one)"
            },
            {
              "code": "const items = document.querySelectorAll(\".item\");",
              "desc": "Find all matching elements",
              "noRun": "needs a browser page (the DOM does not exist outside one)"
            },
            {
              "code": "const box = document.getElementById(\"box\");",
              "desc": "Find an element by its id",
              "noRun": "needs a browser page (the DOM does not exist outside one)"
            },
            {
              "code": "title.textContent = \"New title\";",
              "desc": "Change the text of an element",
              "noRun": "needs a browser page (the DOM does not exist outside one)"
            },
            {
              "code": "box.innerHTML = \"<b>Bold</b>\";",
              "desc": "Set the HTML inside (only with trusted text)",
              "noRun": "needs a browser page (the DOM does not exist outside one)"
            },
            {
              "code": "box.style.color = \"red\";",
              "desc": "Change a style directly",
              "noRun": "needs a browser page (the DOM does not exist outside one)"
            },
            {
              "code": "box.classList.add(\"active\");",
              "desc": "Add a CSS class",
              "noRun": "needs a browser page (the DOM does not exist outside one)"
            },
            {
              "code": "box.classList.remove(\"active\");",
              "desc": "Remove a CSS class",
              "noRun": "needs a browser page (the DOM does not exist outside one)"
            },
            {
              "code": "box.classList.toggle(\"open\");",
              "desc": "Add the class if missing, remove it if there",
              "noRun": "needs a browser page (the DOM does not exist outside one)"
            },
            {
              "code": "box.setAttribute(\"title\", \"Hello\");",
              "desc": "Set an HTML attribute",
              "noRun": "needs a browser page (the DOM does not exist outside one)"
            },
            {
              "code": "const li = document.createElement(\"li\");\nli.textContent = \"New item\";\nlist.append(li);",
              "desc": "Create an element and add it to the page",
              "noRun": "needs a browser page (the DOM does not exist outside one)"
            },
            {
              "code": "li.remove();",
              "desc": "Remove an element from the page",
              "noRun": "needs a browser page (the DOM does not exist outside one)"
            },
            {
              "code": "button.addEventListener(\"click\", () => {\n  console.log(\"clicked\");\n});",
              "desc": "Run code when something is clicked",
              "noRun": "needs a browser page (the DOM does not exist outside one)"
            },
            {
              "code": "input.addEventListener(\"input\", (e) => {\n  console.log(e.target.value);\n});",
              "desc": "React to typing in a field",
              "noRun": "needs a browser page (the DOM does not exist outside one)"
            },
            {
              "code": "form.addEventListener(\"submit\", (e) => {\n  e.preventDefault();\n});",
              "desc": "Stop the page reloading on submit",
              "noRun": "needs a browser page (the DOM does not exist outside one)"
            },
            {
              "code": "document.addEventListener(\"DOMContentLoaded\", () => {\n  console.log(\"page ready\");\n});",
              "desc": "Wait until the page has loaded",
              "noRun": "needs a browser page (the DOM does not exist outside one)"
            },
            {
              "code": "localStorage.setItem(\"theme\", \"dark\");\nconst theme = localStorage.getItem(\"theme\");",
              "desc": "Save a small value in the browser",
              "noRun": "needs a browser page (the DOM does not exist outside one)"
            },
            {
              "code": "const rect = box.getBoundingClientRect();",
              "desc": "Get an element's size and position",
              "noRun": "needs a browser page (the DOM does not exist outside one)"
            }
          ]
        }
      ]
    },
    {
      "id": "async",
      "title": "Async: waiting for things",
      "blurb": "Code that finishes later: timers, promises and async/await.",
      "level": "hard",
      "tutor": [
        "Some things take time: loading data, waiting a second. JavaScript does not freeze while it waits. It carries on and comes back when the result is ready. A Promise is a receipt for a result that has not arrived yet.",
        "async/await lets you write waiting code that reads top to bottom. await only works inside an async function. If you forget await, you get the receipt (a Promise) instead of the answer, which prints as Promise { <pending> }.",
        "Most of these rows run later, so they cannot show output here. In the lessons you will run them for real and see the order in which things finish."
      ],
      "tables": [
        {
          "rows": [
            {
              "code": "setTimeout(() => {\n  console.log(\"one second later\");\n}, 1000);",
              "desc": "Run something after a delay",
              "noRun": "runs later (asynchronous), so there is no output to check yet"
            },
            {
              "code": "const timer = setInterval(() => {\n  console.log(\"tick\");\n}, 1000);\nclearInterval(timer);",
              "desc": "Repeat on a schedule, and stop it",
              "noRun": "runs later (asynchronous), so there is no output to check yet"
            },
            {
              "code": "console.log(Promise.resolve(5));",
              "desc": "A promise that has already finished with 5",
              "run": {
                "out": "Promise { 5 }"
              }
            },
            {
              "code": "async function load() {\n  return \"data\";\n}\nconsole.log(load());",
              "desc": "An async function always returns a Promise",
              "run": {
                "out": "Promise { 'data' }"
              }
            },
            {
              "code": "console.log(typeof Promise.resolve(1).then);",
              "desc": "Promises have .then for what comes next",
              "run": {
                "out": "function"
              }
            },
            {
              "code": "fetch(\"/api/users\")\n  .then((res) => res.json())\n  .then((data) => console.log(data));",
              "desc": "Fetch data, then use it",
              "noRun": "needs a network or a server"
            },
            {
              "code": "async function getUser() {\n  const res = await fetch(\"/api/user\");\n  return res.json();\n}",
              "desc": "The same idea with async/await",
              "noRun": "needs a network or a server"
            },
            {
              "code": "try {\n  const res = await fetch(url);\n  if (!res.ok) throw new Error(\"Request failed\");\n} catch (e) {\n  console.log(e.message);\n}",
              "desc": "Handle failed requests with try/catch",
              "noRun": "needs a network or a server"
            },
            {
              "code": "const [a, b] = await Promise.all([fetch(u1), fetch(u2)]);",
              "desc": "Wait for several things at once",
              "noRun": "needs a network or a server"
            },
            {
              "code": "const first = await Promise.race([p1, p2]);",
              "desc": "Take whichever finishes first",
              "noRun": "runs later (asynchronous), so there is no output to check yet"
            },
            {
              "code": "const results = await Promise.allSettled([p1, p2]);",
              "desc": "Wait for all, even if some fail",
              "noRun": "runs later (asynchronous), so there is no output to check yet"
            },
            {
              "code": "const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));\nawait sleep(500);",
              "desc": "Make your own sleep function",
              "noRun": "runs later (asynchronous), so there is no output to check yet"
            },
            {
              "code": "new Promise((resolve, reject) => {\n  resolve(\"done\");\n}).then(console.log);",
              "desc": "Create a promise by hand",
              "noRun": "runs later (asynchronous), so there is no output to check yet"
            },
            {
              "code": "promise.catch((err) => console.log(err.message));",
              "desc": "Handle a failed promise",
              "noRun": "runs later (asynchronous), so there is no output to check yet"
            },
            {
              "code": "promise.finally(() => console.log(\"cleanup\"));",
              "desc": "Run cleanup either way",
              "noRun": "runs later (asynchronous), so there is no output to check yet"
            },
            {
              "code": "const res = await fetch(\"/api\", {\n  method: \"POST\",\n  headers: { \"Content-Type\": \"application/json\" },\n  body: JSON.stringify({ name: \"Ada\" }),\n});",
              "desc": "Send data to a server",
              "noRun": "needs a network or a server"
            },
            {
              "code": "queueMicrotask(() => console.log(\"soon\"));",
              "desc": "Run right after the current code finishes",
              "noRun": "runs later (asynchronous), so there is no output to check yet"
            }
          ]
        }
      ]
    },
    {
      "id": "modules",
      "title": "Modules: splitting code into files",
      "blurb": "Share functions between files with export and import.",
      "level": "hard",
      "tutor": [
        "Real projects are made of many files. A module exports the things it wants to share, and other files import them by name. This keeps each file small and focused.",
        "The two kinds of export confuse everyone at first. Named exports are imported with curly braces and must match the name. A default export has no braces and can be given any name when you import it.",
        "These rows are parse-only because modules need files to exist. In the lessons you will build two small files that import each other."
      ],
      "tables": [
        {
          "rows": [
            {
              "code": "export const PI = 3.14159;",
              "desc": "Export a value by name",
              "noRun": "needs separate files to run"
            },
            {
              "code": "export function add(a, b) {\n  return a + b;\n}",
              "desc": "Export a function by name",
              "noRun": "needs separate files to run"
            },
            {
              "code": "export default function greet(name) {\n  return \"Hi \" + name;\n}",
              "desc": "Export one main thing from a file",
              "noRun": "needs separate files to run"
            },
            {
              "code": "import { PI, add } from \"./math.js\";",
              "desc": "Import named exports (names must match)",
              "noRun": "needs separate files to run"
            },
            {
              "code": "import greet from \"./greet.js\";",
              "desc": "Import the default export under any name",
              "noRun": "needs separate files to run"
            },
            {
              "code": "import { add as sum } from \"./math.js\";",
              "desc": "Rename an import",
              "noRun": "needs separate files to run"
            },
            {
              "code": "import * as math from \"./math.js\";",
              "desc": "Import everything under one name",
              "noRun": "needs separate files to run"
            },
            {
              "code": "const add = (a, b) => a + b;\nconst PI = 3.14159;\nexport { add, PI };",
              "desc": "Export several things at the end of a file",
              "noRun": "needs separate files to run"
            },
            {
              "code": "export { default as greet } from \"./greet.js\";",
              "desc": "Re-export from another file",
              "noRun": "needs separate files to run"
            },
            {
              "code": "const { default: fn } = await import(\"./lazy.js\");",
              "desc": "Load a module only when needed",
              "noRun": "needs separate files to run"
            },
            {
              "code": "import fs from \"node:fs\";",
              "desc": "Import a built-in Node.js module",
              "noRun": "needs Node.js and a file system"
            },
            {
              "code": "import React from \"react\";",
              "desc": "Import a package installed with npm",
              "noRun": "needs the package installed"
            }
          ]
        }
      ]
    }
  ]
};
