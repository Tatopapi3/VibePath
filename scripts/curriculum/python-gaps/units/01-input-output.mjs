import { C, L, Q } from "../lib.mjs";

const pad = (s, n) => String(s).padEnd(n);
const rpad = (s, n) => String(s).padStart(n);

export default {
  key: "input-output",
  title: "User Input & Output",
  description: "Ask the user questions with input() and print results exactly the way you want",
  color: "#0EA5E9",
  after: "Flow Control", // placed right after this existing unit
  nodes: [
    L("Asking the User: input()", [
      ["input() pauses and asks", "So far your programs only talked. input() lets them listen. It shows a prompt, waits for the user to type something and press Enter, and hands you what they typed. Put the answer in a variable to use it later.", `name = input("What's your name? ")\nprint("Nice to meet you,", name)`, { stdin: "Ana\n" }],
      ["input() always gives you text", "Whatever the user types arrives as a string, even if it looks like a number. To do math with it, convert it with int() or float() first. This is the most common beginner surprise: \"5\" + \"5\" is \"55\", not 10.", `age_text = input("How old are you? ")\nprint(type(age_text))          # <class 'str'>\nage = int(age_text)\nprint("Next year you will be", age + 1)`, { stdin: "17\n" }],
      ["Check before you convert", "int(\"abc\") crashes with an error. A gentle way to stay safe for now: text.isdigit() tells you whether a string is made only of digits. (In the Errors & Exceptions unit you will learn the professional way: try/except.)", `text = "abc"\nprint(text.isdigit())      # False\nprint("42".isdigit())      # True\nif text.isdigit():\n    print(int(text) * 2)\nelse:\n    print("Please type a whole number")`],
      ["Where does input() work?", "input() needs a keyboard to wait on, so in this website's practice editor there is nobody to type. That is why the exercises give your function the would-be input as a parameter instead. The skills are identical: you write the part that handles the text, and on your own computer you add input() around it.", `def double(text):\n    return int(text) * 2\n\n# On your computer you would write:\n#   print(double(input("A number: ")))\nprint(double("21"))`],
    ]),
    L("Making Output Look Right", [
      ["print() has options", "print() takes two handy options. sep is what goes between the items (a space by default), and end is what goes after the last item (a newline by default). Setting end=\"\" keeps the next print on the same line.", `print("a", "b", "c", sep="-")      # a-b-c\nprint("Loading", end="...")\nprint("done")                     # Loading...done\nprint("Name:", "Ana", sep="\\t")    # a tab between`],
      ["Format numbers inside f-strings", "After a colon inside the braces you can tell Python how to show a value. .2f means two decimals, a comma adds thousands separators, and % turns 0.25 into 25%. These are called format specs, and they are how you print money and percentages properly.", `price = 1234.5\nprint(f"{price:,.2f}")     # 1,234.50\nshare = 0.256\nprint(f"{share:.1%}")      # 25.6%\nn = 7\nprint(f"{n:03d}")          # 007\nprint(f"{3.14159:.2f}")    # 3.14`],
      ["Line things up in columns", "A number after the colon is a minimum width. < pads on the right (left-aligned), > pads on the left (right-aligned), and ^ centers. Use them to print neat tables.", `rows = [("Tea", 2, 3.5), ("Cake", 1, 12.25)]\nfor item, qty, price in rows:\n    print(f"{item:<8}{qty:>3}{price:>8.2f}")\nprint(f"[{'hi':^6}]")   # [  hi  ]`],
      ["Two older styles you will see", "Older code uses .format() or the % operator. They work the same way, so you can read them when you meet them, but f-strings are the modern choice for your own code.", `name, score = "Ana", 9.5\nprint("{} scored {:.1f}".format(name, score))\nprint("%s scored %.1f" % (name, score))\nprint(f"{name} scored {score:.1f}")`],
    ]),
    C({
      title: "Format a Price",
      description: "Turn a number into a nicely formatted dollar amount.",
      instructions: "Write a function `solution(amount)` that returns the amount as a string with a dollar sign, thousands separators and exactly two decimals. Example: solution(1234.5) returns \"$1,234.50\".",
      starter: "def solution(amount):\n    # TODO: use an f-string with a format spec like :,.2f\n    return None",
      solution: "def solution(amount):\n    return f\"${amount:,.2f}\"",
      hints: ["Inside an f-string, put a colon after the value to add a format spec: f\"{amount:.2f}\" shows two decimals.", "Add a comma to the spec for thousands separators: :,.2f. Then put a $ in front of the braces."],
      tests: [["1234.5", "$1,234.50", "Thousands separator and padded decimals"], ["0", "$0.00", "Zero still shows two decimals"], ["5", "$5.00", "Whole number input"], ["1234567.891", "$1,234,567.89", "Millions and rounding"], ["999.999", "$1,000.00", "Rounds up across a thousand"], ["2.5", "$2.50", "One decimal place becomes two"]],
    }),
    Q("Input & Output Quiz", [
      { question: "What type does input() always return?", options: ["int", "float", "str", "Whatever type the user typed"], correct: 2, explanation: "input() always returns a string, even when the user types digits. Convert it with int() or float() before doing math." },
      { question: "What does this print?\nprint(\"a\", \"b\", sep=\"\")", options: ["a b", "ab", "a,b", "a\\nb"], correct: 1, explanation: "sep is placed between the items. An empty separator glues them together, so the output is ab.", check: 'print("a", "b", sep="")' },
      { question: "What does this print?\nprint(f\"{3.14159:.2f}\")", options: ["3.1", "3.142", "3.14159", "3.14"], correct: 3, explanation: ".2f rounds to two decimal places, so 3.14159 becomes 3.14.", check: 'print(f"{3.14159:.2f}")' },
      { question: "What does this print?\nprint(\"x\", end=\"\")\nprint(\"y\")", options: ["x y", "xy", "x\\ny", "y"], correct: 1, explanation: "end=\"\" removes the newline after x, so the next print continues on the same line: xy.", check: 'print("x", end="")\nprint("y")' },
      { question: "What does this print?\nprint(f\"{42:05d}\")", options: ["00042", "42000", "42", "  042"], correct: 0, explanation: "05d means a width of 5, padded with zeros on the left, so 42 becomes 00042.", check: 'print(f"{42:05d}")' },
    ]),
    L("Input, Convert, Output", [
      ["The pattern behind most programs", "Most small programs follow three steps: get input, convert and calculate, then print the result. Keep those steps in that order and you can build a tip calculator, a unit converter or a quiz.", `bill = float(input("Bill amount: "))\ntip_percent = float(input("Tip percent: "))\ntip = bill * tip_percent / 100\nprint(f"Tip: \${tip:.2f}")\nprint(f"Total: \${bill + tip:.2f}")`, { stdin: "50\n18\n" }],
      ["Put the thinking in a function", "Mixing input() and calculations makes code hard to test. Better: write a function that takes plain values and returns a result, and keep input() and print() in a thin layer around it. The function is easy to check, and it is what the exercises here grade.", `def calculate_tip(bill, percent):\n    return round(bill * percent / 100, 2)\n\ndef main():\n    bill = float(input("Bill amount: "))\n    percent = float(input("Tip percent: "))\n    print("Tip:", calculate_tip(bill, percent))\n\nmain()`, { stdin: "80\n15\n" }],
      ["Keep asking until it is valid", "A while True loop plus break lets you ask again until the answer is acceptable. It is the standard pattern for validating input.", `while True:\n    answer = input("How many players (1-4)? ")\n    if answer.isdigit() and 1 <= int(answer) <= 4:\n        break\n    print("Please type a number from 1 to 4.")\nprint("Starting with", answer, "players")`, { stdin: "nine\n7\n3\n" }],
    ]),
    C({
      title: "Tiny Calculator Line",
      description: "Read a line like \"7 + 5\" and answer it.",
      instructions: "Write `solution(line)`. The line has two whole numbers and one operator (+, - or *) separated by spaces, like \"7 + 5\". Return a string in the form \"7 + 5 = 12\". If the operator is anything else, return \"Unknown operator: ^\" (with the operator that was given). Extra spaces around the parts should not matter.",
      starter: "def solution(line):\n    # TODO: split the line, convert the numbers, then pick the operation\n    return None",
      solution: "def solution(line):\n    a, op, b = line.split()\n    a, b = int(a), int(b)\n    if op == \"+\":\n        result = a + b\n    elif op == \"-\":\n        result = a - b\n    elif op == \"*\":\n        result = a * b\n    else:\n        return f\"Unknown operator: {op}\"\n    return f\"{a} {op} {b} = {result}\"",
      hints: ["line.split() with no argument splits on any amount of whitespace and gives you three pieces.", "Convert the first and last piece with int(), then use if / elif / else on the operator."],
      tests: [["\"7 + 5\"", "7 + 5 = 12", "Addition"], ["\"10 - 20\"", "10 - 20 = -10", "Negative result"], ["\"6 * 7\"", "6 * 7 = 42", "Multiplication"], ["\"  3    +   4 \"", "3 + 4 = 7", "Extra spaces are ignored"], ["\"0 * 99\"", "0 * 99 = 0", "Zero"], ["\"2 ^ 3\"", "Unknown operator: ^", "Unsupported operator"]],
    }),
    C({
      title: "Receipt Line",
      description: "Print one aligned line of a receipt.",
      instructions: "Write `solution(item, qty, price)` that returns one receipt line: the item name left-aligned in 10 characters, the quantity right-aligned in 3 characters, then the text \" x \", then the price right-aligned in 7 characters with two decimals. Example: solution(\"Tea\", 2, 3.5) returns \"Tea         2 x    3.50\".",
      starter: "def solution(item, qty, price):\n    # TODO: f\"{item:<10}...\" with widths and alignment\n    return None",
      solution: "def solution(item, qty, price):\n    return f\"{item:<10}{qty:>3} x {price:>7.2f}\"",
      hints: ["< aligns left, > aligns right, and the number is the width: {item:<10}.", "The price needs both a width and two decimals: {price:>7.2f}."],
      tests: [
        ['"Tea", 2, 3.5', pad("Tea", 10) + rpad(2, 3) + " x " + rpad("3.50", 7), "Short name, small numbers"],
        ['"Cake", 1, 12.25', pad("Cake", 10) + rpad(1, 3) + " x " + rpad("12.25", 7), "Two-digit price"],
        ['"Sandwich", 12, 100', pad("Sandwich", 10) + rpad(12, 3) + " x " + rpad("100.00", 7), "Two-digit quantity and whole price"],
        ['"Gum", 5, 0.5', pad("Gum", 10) + rpad(5, 3) + " x " + rpad("0.50", 7), "Fractional price"],
        ['"Lemonade", 3, 1234.5', pad("Lemonade", 10) + rpad(3, 3) + " x " + rpad("1234.50", 7), "A full-width price"],
      ],
    }),
    Q("Input Habits Quiz", [
      { question: "A user types 12 and your program runs `n = input()`. What is `n + n`?", options: ["24", "12 12", "It raises an error", "\"1212\""], correct: 3, explanation: "n is the string \"12\", and + joins strings. The result is the string \"1212\". Convert with int(n) first if you want math.", check: 'n = "12"\nprint(chr(34) + (n + n) + chr(34))' },
      { question: "Why do the exercises on this site pass the \"input\" to your function as a parameter?", options: ["Because the editor has no keyboard to wait for, and functions are easy to test", "Because functions cannot call input()", "Because input() was removed from Python", "Because parameters are faster"], correct: 0, explanation: "A function that takes plain values and returns a result can be checked automatically. On your own computer you wrap it with input() and print()." },
      { question: "Which check is a safe way to see if a string holds a whole number (no minus sign)?", options: ["text.isnumber()", "text == int", "text.isdigit()", "int(text) == text"], correct: 2, explanation: "str.isdigit() returns True when every character is a digit. There is no isnumber(), and int(text) would crash on bad input." },
      { question: "What does this print?\nprint(f\"{0.256:.1%}\")", options: ["0.3%", "25.6%", "0.256%", "26%"], correct: 1, explanation: "The % format multiplies by 100 and adds a percent sign. With .1 you get one decimal: 25.6%.", check: 'print(f"{0.256:.1%}")' },
      { question: "What is the usual order of a small interactive program?", options: ["print, convert, input", "convert, print, input", "calculate, input, print", "input, convert and calculate, print"], correct: 3, explanation: "Ask for input, turn it into the right type and calculate, then print the result. That order shows up in almost every beginner program." },
    ]),
  ],
};
