import type { CheatSheet } from "./types";

// Python cheat sheet. Every runnable row is executed by tests/cheatsheets.test.ts and must print exactly what `out` says;
// the rest (NumPy, pandas, Matplotlib, input, randomness) are checked to be valid Python syntax.
export const pythonSheet: CheatSheet = {
  "slug": "python",
  "title": "Python",
  "language": "python",
  "emoji": "🐍",
  "intro": "Python is a popular, beginner-friendly programming language whose code reads almost like English. People use it for websites and apps, automation, data analysis, AI and much more.",
  "tutorIntro": [
    "Welcome! This cheat sheet is a map of the Python you will use over and over. Before the lessons, quizzes and coding exercises, we will walk through it together, one section at a time.",
    "Here is how to use it: read a section, press Run on any row to see what it does, then change the code and run it again. Experimenting is the whole point.",
    "You do not need to memorise any of this. Think of it as a map you will keep coming back to, and I am here whenever you want something explained a different way."
  ],
  "runner": "python",
  "sections": [
    {
      "id": "basics",
      "title": "Basic syntax",
      "blurb": "The first things every Python program does: show text, remember values, convert between types.",
      "level": "beginner",
      "tutor": [
        "This first section is the alphabet of Python. print() shows something on the screen, and a variable is a name you stick on a value so you can use it again later.",
        "Read each row left to right: the code on the left is exactly what you would type, and the description says what it does. Press Run on any row and compare what you see with what you expected.",
        "Common beginner mistake: mixing up = and ==. A single = means 'store this value in that name'. Two of them, ==, ask 'are these equal?'. We will meet == in a later section.",
        "Try this: run a row, change one value, and run it again. Breaking things on purpose is the fastest way to learn what they do."
      ],
      "tryIt": {
        "code": "name = \"Ada\"\nage = 30\nprint(name, \"is\", age)",
        "task": "Change name and age to yours and run it. Then add a third variable called city and print it too."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "print(\"Hello, Python!\")",
              "desc": "Show text on the screen",
              "run": {
                "out": "Hello, Python!"
              }
            },
            {
              "code": "print(\"Score:\", 10)",
              "desc": "Print several things, with a space between",
              "run": {
                "out": "Score: 10"
              }
            },
            {
              "code": "print(\"a\", \"b\", \"c\", sep=\"-\")",
              "desc": "Change what goes between the items",
              "run": {
                "out": "a-b-c"
              }
            },
            {
              "code": "print(\"loading\", end=\"...\")",
              "desc": "Change what ends the line",
              "run": {
                "out": "loading..."
              }
            },
            {
              "code": "city = \"Lima\"\nprint(city)",
              "desc": "Store text in a variable",
              "run": {
                "out": "Lima"
              }
            },
            {
              "code": "age = 21\nprint(age)",
              "desc": "Store a whole number",
              "run": {
                "out": "21"
              }
            },
            {
              "code": "price = 4.99\nprint(price)",
              "desc": "Store a decimal number",
              "run": {
                "out": "4.99"
              }
            },
            {
              "code": "is_open = True\nprint(is_open)",
              "desc": "Store True or False (a boolean)",
              "run": {
                "out": "True"
              }
            },
            {
              "code": "# this line is ignored by Python\nx = 1 + 1\nprint(x)",
              "desc": "Add a comment (a note for humans)",
              "run": {
                "out": "2"
              }
            },
            {
              "code": "x = 3.5\nprint(type(x))",
              "desc": "Ask what type a value is",
              "run": {
                "out": "<class 'float'>"
              }
            },
            {
              "code": "n = int(\"42\")\nprint(n + 1)",
              "desc": "Turn text into a whole number",
              "run": {
                "out": "43"
              }
            },
            {
              "code": "x = float(\"2.5\")\nprint(x * 2)",
              "desc": "Turn text into a decimal number",
              "run": {
                "out": "5.0"
              }
            },
            {
              "code": "text = str(100)\nprint(text + \" points\")",
              "desc": "Turn a number into text",
              "run": {
                "out": "100 points"
              }
            },
            {
              "code": "flag = bool(0)\nprint(flag)",
              "desc": "Zero and empty things count as False",
              "run": {
                "out": "False"
              }
            },
            {
              "code": "result = None\nprint(result is None)",
              "desc": "None means 'no value yet'",
              "run": {
                "out": "True"
              }
            },
            {
              "code": "size = len(\"Python\")\nprint(size)",
              "desc": "Count the characters in text",
              "run": {
                "out": "6"
              }
            },
            {
              "code": "a, b = 10, 20\nprint(a + b)",
              "desc": "Give two variables a value at once",
              "run": {
                "out": "30"
              }
            },
            {
              "code": "a, b = 1, 2\na, b = b, a\nprint(a, b)",
              "desc": "Swap two variables",
              "run": {
                "out": "2 1"
              }
            },
            {
              "code": "name = input(\"Your name: \")",
              "desc": "Ask the user to type something",
              "noRun": "waits for someone to type, so it cannot run here"
            }
          ]
        }
      ]
    },
    {
      "id": "numbers",
      "title": "Numbers & operators",
      "blurb": "Do math, compare values, and combine yes/no questions.",
      "level": "beginner",
      "tutor": [
        "Python is a very good calculator. This section shows the math symbols plus the comparison symbols that ask questions like 'is 5 bigger than 3?'. Those questions answer with True or False.",
        "Watch the two kinds of division: / always gives a decimal (7 / 2 is 3.5), while // throws away the remainder (7 // 2 is 3). The % symbol gives you the remainder, which is perfect for questions like 'is this number even?'.",
        "Common beginner mistake: expecting 0.1 + 0.2 to equal exactly 0.3. Computers store decimals approximately, so tiny differences appear. Use round() when you compare decimals.",
        "Try this: predict the result of 17 % 5 in your head before you run it."
      ],
      "tryIt": {
        "code": "minutes = 135\nprint(minutes // 60, \"hours and\", minutes % 60, \"minutes\")",
        "task": "Change minutes to 200 and predict the output before you run it."
      },
      "tables": [
        {
          "title": "Math",
          "rows": [
            {
              "code": "print(7 + 3)",
              "desc": "Add",
              "run": {
                "out": "10"
              }
            },
            {
              "code": "print(7 - 3)",
              "desc": "Subtract",
              "run": {
                "out": "4"
              }
            },
            {
              "code": "print(7 * 3)",
              "desc": "Multiply",
              "run": {
                "out": "21"
              }
            },
            {
              "code": "print(7 / 2)",
              "desc": "Divide (always gives a decimal)",
              "run": {
                "out": "3.5"
              }
            },
            {
              "code": "print(7 // 2)",
              "desc": "Floor division: drop the remainder",
              "run": {
                "out": "3"
              }
            },
            {
              "code": "print(7 % 2)",
              "desc": "Remainder (modulo)",
              "run": {
                "out": "1"
              }
            },
            {
              "code": "print(2 ** 5)",
              "desc": "Power: 2 to the 5th",
              "run": {
                "out": "32"
              }
            },
            {
              "code": "x = 5\nx += 2\nprint(x)",
              "desc": "Add to a variable in place",
              "run": {
                "out": "7"
              }
            },
            {
              "code": "print(abs(-8))",
              "desc": "Distance from zero",
              "run": {
                "out": "8"
              }
            },
            {
              "code": "print(round(3.14159, 2))",
              "desc": "Round to 2 decimal places",
              "run": {
                "out": "3.14"
              }
            },
            {
              "code": "print(int(7.9))",
              "desc": "int() cuts off the decimals",
              "run": {
                "out": "7"
              }
            },
            {
              "code": "print(divmod(17, 5))",
              "desc": "Quotient and remainder together",
              "run": {
                "out": "(3, 2)"
              }
            },
            {
              "code": "print(max(4, 9, 2), min(4, 9, 2))",
              "desc": "Biggest and smallest",
              "run": {
                "out": "9 2"
              }
            },
            {
              "code": "print(sum([1, 2, 3]))",
              "desc": "Add up a list",
              "run": {
                "out": "6"
              }
            },
            {
              "code": "print(0.1 + 0.2 == 0.3)",
              "desc": "Decimals can be slightly off",
              "run": {
                "out": "False"
              }
            },
            {
              "code": "print(round(0.1 + 0.2, 2) == 0.3)",
              "desc": "Round before comparing decimals",
              "run": {
                "out": "True"
              }
            }
          ]
        },
        {
          "title": "Comparisons & logic",
          "rows": [
            {
              "code": "print(5 > 3)",
              "desc": "Greater than",
              "run": {
                "out": "True"
              }
            },
            {
              "code": "print(5 == 5.0)",
              "desc": "Equal to (two equals signs)",
              "run": {
                "out": "True"
              }
            },
            {
              "code": "print(5 != 3)",
              "desc": "Not equal to",
              "run": {
                "out": "True"
              }
            },
            {
              "code": "print(2 <= 2)",
              "desc": "Less than or equal to",
              "run": {
                "out": "True"
              }
            },
            {
              "code": "print(3 < 5 and 5 < 8)",
              "desc": "and: both must be true",
              "run": {
                "out": "True"
              }
            },
            {
              "code": "print(1 > 2 or 1 < 2)",
              "desc": "or: at least one must be true",
              "run": {
                "out": "True"
              }
            },
            {
              "code": "print(not True)",
              "desc": "not: flip True and False",
              "run": {
                "out": "False"
              }
            },
            {
              "code": "print(\"a\" in \"cat\")",
              "desc": "in: is it inside?",
              "run": {
                "out": "True"
              }
            },
            {
              "code": "print(10 % 3 == 1)",
              "desc": "A test you can use as a condition",
              "run": {
                "out": "True"
              }
            }
          ]
        }
      ]
    },
    {
      "id": "strings",
      "title": "String manipulation",
      "blurb": "Everything you can do with text: join it, cut it, search it, clean it.",
      "level": "beginner",
      "tutor": [
        "A string is just text between quotes. Python gives every string a toolbox of methods, written with a dot after the text, like \"hello\".upper().",
        "Two ideas to hold on to: strings are indexed starting at 0, so \"Python\"[0] is \"P\", and slices like [0:3] stop just before the last number. Also, string methods return a NEW string; they never change the original.",
        "Common beginner mistake: forgetting that name.upper() does nothing to name unless you save the result: name = name.upper().",
        "Try this: take the text \"  Hello  \" and make it \"hello\" using two methods in a row."
      ],
      "tryIt": {
        "code": "text = \"  Hello  \"\nprint(text.strip().lower())",
        "task": "Change it so the output is HELLO WORLD from the text \"  hello world  \"."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "print(\"Hello\" + \" \" + \"World\")",
              "desc": "Join strings together",
              "run": {
                "out": "Hello World"
              }
            },
            {
              "code": "print(\"ha\" * 3)",
              "desc": "Repeat a string",
              "run": {
                "out": "hahaha"
              }
            },
            {
              "code": "print(len(\"Python\"))",
              "desc": "Count characters",
              "run": {
                "out": "6"
              }
            },
            {
              "code": "print(\"hello\".upper())",
              "desc": "All capitals",
              "run": {
                "out": "HELLO"
              }
            },
            {
              "code": "print(\"HELLO\".lower())",
              "desc": "All lowercase",
              "run": {
                "out": "hello"
              }
            },
            {
              "code": "print(\"hello\".capitalize())",
              "desc": "Capitalize the first letter",
              "run": {
                "out": "Hello"
              }
            },
            {
              "code": "print(\"hello world\".title())",
              "desc": "Capitalize each word",
              "run": {
                "out": "Hello World"
              }
            },
            {
              "code": "word = \"Python\"\nprint(word[0])",
              "desc": "First character (positions start at 0)",
              "run": {
                "out": "P"
              }
            },
            {
              "code": "word = \"Python\"\nprint(word[-1])",
              "desc": "Last character",
              "run": {
                "out": "n"
              }
            },
            {
              "code": "word = \"Python\"\nprint(word[0:3])",
              "desc": "Slice: positions 0 up to 3",
              "run": {
                "out": "Pyt"
              }
            },
            {
              "code": "word = \"Python\"\nprint(word[::2])",
              "desc": "Slice with a step: every second letter",
              "run": {
                "out": "Pto"
              }
            },
            {
              "code": "word = \"Python\"\nprint(word[::-1])",
              "desc": "Reverse a string",
              "run": {
                "out": "nohtyP"
              }
            },
            {
              "code": "print(\"Hello World\".find(\"World\"))",
              "desc": "Position of a piece (-1 if missing)",
              "run": {
                "out": "6"
              }
            },
            {
              "code": "print(\"banana\".count(\"a\"))",
              "desc": "Count how often a piece appears",
              "run": {
                "out": "3"
              }
            },
            {
              "code": "print(\"Hello\".replace(\"H\", \"J\"))",
              "desc": "Replace characters",
              "run": {
                "out": "Jello"
              }
            },
            {
              "code": "print(\"a,b,c\".split(\",\"))",
              "desc": "Split into a list",
              "run": {
                "out": "['a', 'b', 'c']"
              }
            },
            {
              "code": "print(\"-\".join([\"a\", \"b\", \"c\"]))",
              "desc": "Join a list into one string",
              "run": {
                "out": "a-b-c"
              }
            },
            {
              "code": "print(\"  Python  \".strip() + \"!\")",
              "desc": "Remove surrounding spaces",
              "run": {
                "out": "Python!"
              }
            },
            {
              "code": "print(\"Python\".startswith(\"Py\"))",
              "desc": "Check the beginning",
              "run": {
                "out": "True"
              }
            },
            {
              "code": "print(\"Python\".endswith(\"on\"))",
              "desc": "Check the ending",
              "run": {
                "out": "True"
              }
            },
            {
              "code": "print(\"abc\".isalpha(), \"123\".isdigit())",
              "desc": "Is it letters? Is it digits?",
              "run": {
                "out": "True True"
              }
            },
            {
              "code": "name = \"Sam\"\nprint(f\"Hello, {name}!\")",
              "desc": "f-string: put variables inside text",
              "run": {
                "out": "Hello, Sam!"
              }
            },
            {
              "code": "price = 3.14159\nprint(f\"{price:.2f}\")",
              "desc": "f-string: format to 2 decimals",
              "run": {
                "out": "3.14"
              }
            },
            {
              "code": "print(\"line one\\nline two\")",
              "desc": "\\n starts a new line",
              "run": {
                "out": "line one\nline two"
              }
            },
            {
              "code": "print(\"She said \\\"hi\\\"\")",
              "desc": "Put quotes inside quotes with a backslash",
              "run": {
                "out": "She said \"hi\""
              }
            },
            {
              "code": "price = 1234567.891\nprint(f\"{price:,.2f}\")",
              "desc": "Thousands separators and 2 decimals",
              "run": {
                "out": "1,234,567.89"
              }
            },
            {
              "code": "print(f\"{0.256:.1%}\")",
              "desc": "Show a fraction as a percentage",
              "run": {
                "out": "25.6%"
              }
            },
            {
              "code": "print(f\"[{'hi':>6}] [{'hi':<6}] [{'hi':^6}]\")",
              "desc": "Right, left and centre inside a width",
              "run": {
                "out": "[    hi] [hi    ] [  hi  ]"
              }
            },
            {
              "code": "print(f\"{42:05d} {255:x} {5:b}\")",
              "desc": "Zero-pad, hex and binary",
              "run": {
                "out": "00042 ff 101"
              }
            },
            {
              "code": "name = \"Ann\"\nprint(f\"{name!r}\")",
              "desc": "!r shows the value with quotes, as code would",
              "run": {
                "out": "'Ann'"
              }
            },
            {
              "code": "x = 7\nprint(f\"{x=}\")",
              "desc": "f\"{x=}\" prints the name and the value (great for debugging)",
              "run": {
                "out": "x=7"
              }
            },
            {
              "code": "print(\"{} is {} years old\".format(\"Ann\", 30))",
              "desc": "The older .format() style",
              "run": {
                "out": "Ann is 30 years old"
              }
            },
            {
              "code": "print(\"%s has %d items\" % (\"Cart\", 3))",
              "desc": "The oldest style, still common in old code",
              "run": {
                "out": "Cart has 3 items"
              }
            },
            {
              "code": "text = \"\"\"one\ntwo\"\"\"\nprint(text.splitlines())",
              "desc": "Triple quotes make multi-line text",
              "run": {
                "out": "['one', 'two']"
              }
            },
            {
              "code": "print(r\"C:\\new\\table\")",
              "desc": "A raw string keeps backslashes as they are",
              "run": {
                "out": "C:\\new\\table"
              }
            },
            {
              "code": "print(\"center\".center(12, \"*\"), \"42\".zfill(5))",
              "desc": "Centre with a fill character; pad with zeros",
              "run": {
                "out": "***center*** 00042"
              }
            },
            {
              "code": "print(\"x\".ljust(3, \".\") + \"|\", \"x\".rjust(3, \".\") + \"|\")",
              "desc": "Pad to a width on either side",
              "run": {
                "out": "x..| ..x|"
              }
            },
            {
              "code": "print(\"one two\".partition(\" \"))",
              "desc": "Split into before, separator, after",
              "run": {
                "out": "('one', ' ', 'two')"
              }
            },
            {
              "code": "print(\"Hello World\".swapcase())",
              "desc": "Flip upper and lower case",
              "run": {
                "out": "hELLO wORLD"
              }
            },
            {
              "code": "print(\" \".join(w.capitalize() for w in \"make me a title\".split()))",
              "desc": "Capitalise every word",
              "run": {
                "out": "Make Me A Title"
              }
            },
            {
              "code": "print(\"level\" == \"level\"[::-1])",
              "desc": "Palindrome test with a reversed slice",
              "run": {
                "out": "True"
              }
            },
            {
              "code": "print(len(\"é\"), len(\"é\".encode(\"utf-8\")))",
              "desc": "Characters are not bytes: 1 character, 2 bytes",
              "run": {
                "out": "1 2"
              }
            },
            {
              "code": "print(\"abc\" < \"abd\", \"Z\" < \"a\")",
              "desc": "Text compares by character code, capitals first",
              "run": {
                "out": "True True"
              }
            }
          ]
        }
      ]
    },
    {
      "id": "data-structures",
      "title": "Data structures",
      "blurb": "Lists, tuples, sets and dictionaries: four ways to keep many values together.",
      "level": "beginner",
      "tutor": [
        "When one value is not enough you need a container. A list keeps things in order and can change, a tuple is a list that is locked, a set keeps only unique items, and a dictionary stores key and value pairs like a phone book.",
        "Lists use square brackets, tuples use round brackets, and sets and dictionaries both use curly braces. A dictionary has colons inside the braces, which is how Python tells them apart.",
        "Common beginner mistake: asking for an item that is not there. nums[10] on a short list or ages[\"Zed\"] with a missing key will crash. For dictionaries, .get() is the safe way to ask.",
        "Try this: make a list of three foods, add a fourth with append, then print the whole list."
      ],
      "tryIt": {
        "code": "foods = [\"pizza\", \"rice\", \"soup\"]\nprint(foods)",
        "task": "Add a fourth food with append, then print only the last item using [-1]."
      },
      "tables": [
        {
          "title": "Lists",
          "rows": [
            {
              "code": "nums = [1, 2, 3, 4, 5]\nprint(nums)",
              "desc": "Create a list",
              "run": {
                "out": "[1, 2, 3, 4, 5]"
              }
            },
            {
              "code": "nums = [10, 20, 30]\nprint(nums[0])",
              "desc": "First item (index 0)",
              "run": {
                "out": "10"
              }
            },
            {
              "code": "nums = [10, 20, 30]\nprint(nums[-1])",
              "desc": "Last item",
              "run": {
                "out": "30"
              }
            },
            {
              "code": "nums = [1, 2, 3, 4, 5]\nprint(nums[1:4])",
              "desc": "Slice: items 1 up to 4",
              "run": {
                "out": "[2, 3, 4]"
              }
            },
            {
              "code": "nums = [1, 2, 3]\nnums.append(4)\nprint(nums)",
              "desc": "Add to the end",
              "run": {
                "out": "[1, 2, 3, 4]"
              }
            },
            {
              "code": "nums = [1, 3]\nnums.insert(1, 2)\nprint(nums)",
              "desc": "Insert at a position",
              "run": {
                "out": "[1, 2, 3]"
              }
            },
            {
              "code": "nums = [1, 2, 3, 2]\nnums.remove(2)\nprint(nums)",
              "desc": "Remove the first matching value",
              "run": {
                "out": "[1, 3, 2]"
              }
            },
            {
              "code": "nums = [1, 2, 3]\nlast = nums.pop()\nprint((last, nums))",
              "desc": "Remove and return the last item",
              "run": {
                "out": "(3, [1, 2])"
              }
            },
            {
              "code": "nums = [3, 1, 2]\nnums.sort()\nprint(nums)",
              "desc": "Sort in place",
              "run": {
                "out": "[1, 2, 3]"
              }
            },
            {
              "code": "nums = [3, 1, 2]\nprint(sorted(nums))",
              "desc": "Sorted copy (original unchanged)",
              "run": {
                "out": "[1, 2, 3]"
              }
            },
            {
              "code": "nums = [1, 2, 3]\nnums.reverse()\nprint(nums)",
              "desc": "Reverse in place",
              "run": {
                "out": "[3, 2, 1]"
              }
            },
            {
              "code": "nums = [1, 2, 3]\nnums.extend([4, 5])\nprint(nums)",
              "desc": "Add many items",
              "run": {
                "out": "[1, 2, 3, 4, 5]"
              }
            },
            {
              "code": "nums = [4, 5, 6]\nprint(5 in nums)",
              "desc": "Is a value in the list?",
              "run": {
                "out": "True"
              }
            },
            {
              "code": "nums = [4, 5, 6]\nprint(nums.index(6))",
              "desc": "Where is a value?",
              "run": {
                "out": "2"
              }
            },
            {
              "code": "nums = [4, 5, 6]\nprint(len(nums))",
              "desc": "How many items?",
              "run": {
                "out": "3"
              }
            },
            {
              "code": "first, *rest = [1, 2, 3, 4]\nprint(first, rest)",
              "desc": "Unpack the first item and collect the rest",
              "run": {
                "out": "1 [2, 3, 4]"
              }
            },
            {
              "code": "a = {\"x\": 1}\nb = {\"y\": 2}\nprint({**a, **b})",
              "desc": "Merge two dictionaries",
              "run": {
                "out": "{'x': 1, 'y': 2}"
              }
            },
            {
              "code": "print(dict(zip([\"a\", \"b\"], [1, 2])))",
              "desc": "Build a dictionary from two lists",
              "run": {
                "out": "{'a': 1, 'b': 2}"
              }
            },
            {
              "code": "d = {\"b\": 2, \"a\": 1}\nprint(sorted(d.items()))",
              "desc": "Sort a dictionary by its keys",
              "run": {
                "out": "[('a', 1), ('b', 2)]"
              }
            },
            {
              "code": "d = {\"a\": 1}\nd.setdefault(\"b\", 5)\nprint(d)",
              "desc": "Add a key only if it is missing",
              "run": {
                "out": "{'a': 1, 'b': 5}"
              }
            },
            {
              "code": "d = {\"a\": 1}\nd.update({\"a\": 2, \"c\": 3})\nprint(d)",
              "desc": "Merge another dictionary into this one",
              "run": {
                "out": "{'a': 2, 'c': 3}"
              }
            },
            {
              "code": "d = {\"a\": 1, \"b\": 2}\nprint(d.pop(\"a\"), d)",
              "desc": "Remove a key and get its value",
              "run": {
                "out": "1 {'b': 2}"
              }
            },
            {
              "code": "nums = [1, 2, 3, 4, 5, 6]\nprint(nums[::2], nums[::-1])",
              "desc": "Slice with a step; step -1 reverses",
              "run": {
                "out": "[1, 3, 5] [6, 5, 4, 3, 2, 1]"
              }
            },
            {
              "code": "matrix = [[1, 2], [3, 4]]\nprint(list(zip(*matrix)))",
              "desc": "Flip rows and columns (transpose)",
              "run": {
                "out": "[(1, 3), (2, 4)]"
              }
            },
            {
              "code": "print(max([\"aa\", \"b\", \"cccc\"], key=len))",
              "desc": "max() with a key: the longest word",
              "run": {
                "out": "cccc"
              }
            },
            {
              "code": "print(sorted([3, 1, 2], reverse=True))",
              "desc": "Sort biggest first",
              "run": {
                "out": "[3, 2, 1]"
              }
            },
            {
              "code": "print(list(reversed([1, 2, 3])))",
              "desc": "Walk a list backwards",
              "run": {
                "out": "[3, 2, 1]"
              }
            },
            {
              "code": "words = [\"b\", \"a\"]\nprint(words.sort() is None)",
              "desc": "sort() changes the list and returns None",
              "run": {
                "out": "True"
              }
            },
            {
              "code": "print([0] * 3, [[0] * 2 for _ in range(2)])",
              "desc": "Make a list of zeros, or a grid of them",
              "run": {
                "out": "[0, 0, 0] [[0, 0], [0, 0]]"
              }
            },
            {
              "code": "print(len(set(\"hello\")))",
              "desc": "How many different letters",
              "run": {
                "out": "4"
              }
            },
            {
              "code": "print(sorted({1, 2, 3} - {2}), sorted({1, 2} ^ {2, 3}))",
              "desc": "Set difference and symmetric difference",
              "run": {
                "out": "[1, 3] [1, 3]"
              }
            },
            {
              "code": "print(list(enumerate(['a', 'b'], start=1)))",
              "desc": "Number items starting from 1",
              "run": {
                "out": "[(1, 'a'), (2, 'b')]"
              }
            }
          ]
        },
        {
          "title": "Tuples & sets",
          "rows": [
            {
              "code": "point = (3, 4)\nprint(point)",
              "desc": "Create a tuple (cannot be changed)",
              "run": {
                "out": "(3, 4)"
              }
            },
            {
              "code": "x, y = (3, 4)\nprint(x + y)",
              "desc": "Unpack a tuple into variables",
              "run": {
                "out": "7"
              }
            },
            {
              "code": "tags = {\"a\", \"b\", \"a\"}\nprint(sorted(tags))",
              "desc": "A set keeps only unique items",
              "run": {
                "out": "['a', 'b']"
              }
            },
            {
              "code": "s = {1, 2}\ns.add(3)\nprint(sorted(s))",
              "desc": "Add to a set",
              "run": {
                "out": "[1, 2, 3]"
              }
            },
            {
              "code": "print(sorted({1, 2, 3} | {3, 4}))",
              "desc": "Union: everything from both",
              "run": {
                "out": "[1, 2, 3, 4]"
              }
            },
            {
              "code": "print(sorted({1, 2, 3} & {2, 3, 4}))",
              "desc": "Intersection: only what both have",
              "run": {
                "out": "[2, 3]"
              }
            },
            {
              "code": "print(sorted(set([1, 1, 2, 2, 3])))",
              "desc": "Remove duplicates from a list",
              "run": {
                "out": "[1, 2, 3]"
              }
            }
          ]
        },
        {
          "title": "Dictionaries",
          "rows": [
            {
              "code": "d = {\"name\": \"Alice\"}\nprint(d)",
              "desc": "Create a dictionary",
              "run": {
                "out": "{'name': 'Alice'}"
              }
            },
            {
              "code": "d = {\"name\": \"Alice\", \"age\": 25}\nprint(d[\"name\"])",
              "desc": "Get a value by key",
              "run": {
                "out": "Alice"
              }
            },
            {
              "code": "d = {\"name\": \"Alice\"}\nd[\"age\"] = 25\nprint(d)",
              "desc": "Add or update a pair",
              "run": {
                "out": "{'name': 'Alice', 'age': 25}"
              }
            },
            {
              "code": "d = {\"name\": \"Alice\"}\nprint(d.get(\"email\", \"none\"))",
              "desc": "Safe lookup with a default",
              "run": {
                "out": "none"
              }
            },
            {
              "code": "d = {\"a\": 1, \"b\": 2}\nprint(list(d.keys()))",
              "desc": "All the keys",
              "run": {
                "out": "['a', 'b']"
              }
            },
            {
              "code": "d = {\"a\": 1, \"b\": 2}\nprint(list(d.values()))",
              "desc": "All the values",
              "run": {
                "out": "[1, 2]"
              }
            },
            {
              "code": "d = {\"a\": 1, \"b\": 2}\nfor key, value in d.items():\n    print(key, value)",
              "desc": "Loop over keys and values",
              "run": {
                "out": "a 1\nb 2"
              }
            },
            {
              "code": "d = {\"a\": 1, \"b\": 2}\ndel d[\"a\"]\nprint(d)",
              "desc": "Delete a pair",
              "run": {
                "out": "{'b': 2}"
              }
            },
            {
              "code": "d = {\"a\": 1}\nprint(\"a\" in d)",
              "desc": "Is the key there?",
              "run": {
                "out": "True"
              }
            },
            {
              "code": "d = {\"a\": 1, \"b\": 2}\nprint(len(d))",
              "desc": "How many pairs?",
              "run": {
                "out": "2"
              }
            }
          ]
        }
      ]
    },
    {
      "id": "control-flow",
      "title": "Control flow",
      "blurb": "Make decisions with if, and repeat work with loops.",
      "level": "beginner",
      "tutor": [
        "So far code ran top to bottom, every line, every time. Control flow lets your program choose (if / elif / else) and repeat (for / while). This is where programs start to feel smart.",
        "Python uses indentation, the spaces at the start of a line, to know what belongs inside an if or a loop. Four spaces is the standard. The colon at the end of the first line is required.",
        "Common beginner mistake: an infinite while loop, where nothing inside ever makes the condition false. If a program never stops, check that something in the loop changes.",
        "Try this: change the number after range() and predict how many times the loop runs."
      ],
      "tryIt": {
        "code": "for i in range(3):\n    print(\"Round\", i)",
        "task": "Make it print Round 1, Round 2, Round 3 (starting at 1) by changing only the range()."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "x = 12\nif x > 10:\n    print(\"High\")",
              "desc": "Run code only if something is true",
              "run": {
                "out": "High"
              }
            },
            {
              "code": "x = 3\nif x > 5:\n    print(\"High\")\nelse:\n    print(\"Low\")",
              "desc": "Choose between two paths",
              "run": {
                "out": "Low"
              }
            },
            {
              "code": "x = 7\nif x > 10:\n    print(\"High\")\nelif x > 5:\n    print(\"Medium\")\nelse:\n    print(\"Low\")",
              "desc": "Check several conditions in order",
              "run": {
                "out": "Medium"
              }
            },
            {
              "code": "for i in range(3):\n    print(i)",
              "desc": "Repeat a fixed number of times",
              "run": {
                "out": "0\n1\n2"
              }
            },
            {
              "code": "for i in range(2, 10, 3):\n    print(i)",
              "desc": "range(start, stop, step)",
              "run": {
                "out": "2\n5\n8"
              }
            },
            {
              "code": "for fruit in [\"apple\", \"kiwi\"]:\n    print(fruit)",
              "desc": "Loop over a list",
              "run": {
                "out": "apple\nkiwi"
              }
            },
            {
              "code": "for ch in \"hi\":\n    print(ch)",
              "desc": "Loop over the letters of a string",
              "run": {
                "out": "h\ni"
              }
            },
            {
              "code": "for i, fruit in enumerate([\"apple\", \"kiwi\"]):\n    print(i, fruit)",
              "desc": "Loop with a position counter",
              "run": {
                "out": "0 apple\n1 kiwi"
              }
            },
            {
              "code": "names = [\"Ann\", \"Bo\"]\nages = [30, 25]\nfor n, a in zip(names, ages):\n    print(n, a)",
              "desc": "Loop over two lists together",
              "run": {
                "out": "Ann 30\nBo 25"
              }
            },
            {
              "code": "count = 0\nwhile count < 3:\n    print(count)\n    count += 1",
              "desc": "Repeat while something is true",
              "run": {
                "out": "0\n1\n2"
              }
            },
            {
              "code": "for i in range(10):\n    if i == 3:\n        break\n    print(i)",
              "desc": "Stop a loop early",
              "run": {
                "out": "0\n1\n2"
              }
            },
            {
              "code": "for i in range(5):\n    if i == 2:\n        continue\n    print(i)",
              "desc": "Skip to the next round",
              "run": {
                "out": "0\n1\n3\n4"
              }
            },
            {
              "code": "x = 8\nlabel = \"even\" if x % 2 == 0 else \"odd\"\nprint(label)",
              "desc": "One-line if (conditional expression)",
              "run": {
                "out": "even"
              }
            },
            {
              "code": "for i in range(2):\n    for j in range(2):\n        print(i, j)",
              "desc": "A loop inside a loop",
              "run": {
                "out": "0 0\n0 1\n1 0\n1 1"
              }
            },
            {
              "code": "for n in [1, 2]:\n    pass\nprint(n)",
              "desc": "pass: a placeholder that does nothing",
              "run": {
                "out": "2"
              }
            },
            {
              "code": "total = 0\nfor n in [4, 5, 6]:\n    total += n\nprint(total)",
              "desc": "Add things up with a loop",
              "run": {
                "out": "15"
              }
            },
            {
              "code": "for n in [1, 3, 5]:\n    if n % 2 == 0:\n        print(\"found even\")\n        break\nelse:\n    print(\"no evens\")",
              "desc": "else on a loop runs if no break happened",
              "run": {
                "out": "no evens"
              }
            },
            {
              "code": "if (n := len(\"hello\")) > 3:\n    print(n)",
              "desc": "Walrus := saves a value while testing it",
              "run": {
                "out": "5"
              }
            },
            {
              "code": "for i, x in enumerate(['a', 'b'], start=1):\n    print(i, x)",
              "desc": "A counter that starts at 1",
              "run": {
                "out": "1 a\n2 b"
              }
            },
            {
              "code": "for x in reversed(range(3)):\n    print(x)",
              "desc": "Count backwards",
              "run": {
                "out": "2\n1\n0"
              }
            },
            {
              "code": "n = 0\nwhile True:\n    n += 1\n    if n == 3:\n        break\nprint(n)",
              "desc": "Loop forever until you break out",
              "run": {
                "out": "3"
              }
            }
          ]
        }
      ]
    },
    {
      "id": "functions",
      "title": "Functions & comprehensions",
      "blurb": "Package code you want to reuse, and build lists in one line.",
      "level": "medium",
      "tutor": [
        "A function is a named recipe. You write it once with def, then call it as often as you like. Inputs go in the brackets (parameters) and the answer comes out with return.",
        "Notice the difference between print and return. print shows something to a human, return hands the value back to the code that called the function, so it can be used again.",
        "Comprehensions are a short way to build a list, set or dictionary from a loop. [n * n for n in range(5)] reads as 'n times n, for every n in the range'.",
        "Common beginner mistake: calling a function without brackets. greet is the function itself; greet() runs it. Try this: write a function that doubles a number, then call it three times."
      ],
      "tryIt": {
        "code": "def double(n):\n    return n * 2\n\nprint(double(4))",
        "task": "Add a second parameter so double(4, 3) multiplies 4 by 3, with a default of 2 so double(4) still works."
      },
      "tables": [
        {
          "title": "Functions",
          "rows": [
            {
              "code": "def greet():\n    print(\"Hello\")\n\ngreet()",
              "desc": "Define a function, then call it",
              "run": {
                "out": "Hello"
              }
            },
            {
              "code": "def greet(name):\n    print(f\"Hello, {name}\")\n\ngreet(\"Ana\")",
              "desc": "A function with a parameter",
              "run": {
                "out": "Hello, Ana"
              }
            },
            {
              "code": "def add(a, b):\n    return a + b\n\nprint(add(2, 3))",
              "desc": "Return a value",
              "run": {
                "out": "5"
              }
            },
            {
              "code": "def power(base, exp=2):\n    return base ** exp\n\nprint(power(5), power(2, 3))",
              "desc": "Default parameter value",
              "run": {
                "out": "25 8"
              }
            },
            {
              "code": "def box(w, h):\n    return w * h\n\nprint(box(h=2, w=5))",
              "desc": "Call with keyword arguments",
              "run": {
                "out": "10"
              }
            },
            {
              "code": "def total(*nums):\n    return sum(nums)\n\nprint(total(1, 2, 3, 4))",
              "desc": "Accept any number of arguments",
              "run": {
                "out": "10"
              }
            },
            {
              "code": "def show(**info):\n    print(info)\n\nshow(a=1, b=2)",
              "desc": "Accept any named arguments",
              "run": {
                "out": "{'a': 1, 'b': 2}"
              }
            },
            {
              "code": "def min_max(xs):\n    return min(xs), max(xs)\n\nlo, hi = min_max([4, 9, 1])\nprint(lo, hi)",
              "desc": "Return two values at once",
              "run": {
                "out": "1 9"
              }
            },
            {
              "code": "square = lambda x: x * x\nprint(square(6))",
              "desc": "A tiny one-line function (lambda)",
              "run": {
                "out": "36"
              }
            },
            {
              "code": "def hi():\n    \"\"\"Say hi.\"\"\"\n    return \"hi\"\nprint(hi.__doc__)",
              "desc": "A docstring explains the function",
              "run": {
                "out": "Say hi."
              }
            },
            {
              "code": "def fact(n):\n    return 1 if n <= 1 else n * fact(n - 1)\nprint(fact(5))",
              "desc": "A function that calls itself (recursion)",
              "run": {
                "out": "120"
              }
            },
            {
              "code": "x = 1\n\ndef change():\n    x = 2\n\nchange()\nprint(x)",
              "desc": "Variables inside a function stay inside",
              "run": {
                "out": "1"
              }
            },
            {
              "code": "def area(w: int, h: int) -> int:\n    return w * h\nprint(area(3, 4))",
              "desc": "Type hints describe the inputs and output",
              "run": {
                "out": "12"
              }
            },
            {
              "code": "print(list(map(str.upper, [\"a\", \"b\"])))",
              "desc": "map: apply a function to every item",
              "run": {
                "out": "['A', 'B']"
              }
            },
            {
              "code": "print(list(filter(lambda n: n > 2, [1, 2, 3, 4])))",
              "desc": "filter: keep only matching items",
              "run": {
                "out": "[3, 4]"
              }
            },
            {
              "code": "print(sorted([\"pear\", \"fig\", \"apple\"], key=len))",
              "desc": "Sort by a rule (shortest first)",
              "run": {
                "out": "['fig', 'pear', 'apple']"
              }
            },
            {
              "code": "print(any(n > 3 for n in [1, 5]), all(n > 3 for n in [1, 5]))",
              "desc": "any: at least one? all: every one?",
              "run": {
                "out": "True False"
              }
            },
            {
              "code": "def add(a, b):\n    return a + b\n\nprint(add(*[2, 3]))",
              "desc": "* spreads a list into arguments",
              "run": {
                "out": "5"
              }
            },
            {
              "code": "def add(a, b):\n    return a + b\n\nprint(add(**{\"a\": 1, \"b\": 2}))",
              "desc": "** spreads a dictionary into keyword arguments",
              "run": {
                "out": "3"
              }
            },
            {
              "code": "def add_item(x, items=[]):\n    items.append(x)\n    return items\n\nprint(add_item(1), add_item(2))",
              "desc": "Trap: a default list is shared between calls",
              "run": {
                "out": "[1, 2] [1, 2]"
              }
            },
            {
              "code": "def add_item(x, items=None):\n    items = items if items is not None else []\n    items.append(x)\n    return items\n\nprint(add_item(1), add_item(2))",
              "desc": "The safe pattern: default to None, make the list inside",
              "run": {
                "out": "[1] [2]"
              }
            },
            {
              "code": "count = 0\n\ndef bump():\n    global count\n    count += 1\n\nbump()\nprint(count)",
              "desc": "global lets a function change an outer variable",
              "run": {
                "out": "1"
              }
            },
            {
              "code": "def outer():\n    n = 0\n    def inner():\n        nonlocal n\n        n += 1\n    inner(); inner()\n    return n\nprint(outer())",
              "desc": "nonlocal: an inner function updates its parent's variable",
              "run": {
                "out": "2"
              }
            },
            {
              "code": "from functools import reduce\nprint(reduce(lambda a, b: a * b, [1, 2, 3, 4]))",
              "desc": "Fold a list down to one value",
              "run": {
                "out": "24"
              }
            },
            {
              "code": "from functools import partial\nhex2 = partial(int, base=2)\nprint(hex2('101'))",
              "desc": "Pre-fill an argument to make a new function",
              "run": {
                "out": "5"
              }
            },
            {
              "code": "print(sorted([\"b\", \"A\", \"c\"], key=str.lower))",
              "desc": "Sort ignoring upper and lower case",
              "run": {
                "out": "['A', 'b', 'c']"
              }
            },
            {
              "code": "if __name__ == \"__main__\":\n    print(\"running directly\")",
              "desc": "Run code only when the file is the program",
              "run": {
                "out": "running directly"
              }
            },
            {
              "code": "from typing import List, Optional\n\ndef first(xs: List[int]) -> Optional[int]:\n    return xs[0] if xs else None\n\nprint(first([]), first([7]))",
              "desc": "Type hints: documentation that tools can check",
              "run": {
                "out": "None 7"
              }
            }
          ]
        },
        {
          "title": "Comprehensions",
          "rows": [
            {
              "code": "squares = [n * n for n in range(5)]\nprint(squares)",
              "desc": "Basic list comprehension",
              "run": {
                "out": "[0, 1, 4, 9, 16]"
              }
            },
            {
              "code": "evens = [n for n in range(10) if n % 2 == 0]\nprint(evens)",
              "desc": "Keep only the even numbers",
              "run": {
                "out": "[0, 2, 4, 6, 8]"
              }
            },
            {
              "code": "words = [w.upper() for w in [\"a\", \"bb\", \"ccc\"] if len(w) > 1]\nprint(words)",
              "desc": "Transform and filter together",
              "run": {
                "out": "['BB', 'CCC']"
              }
            },
            {
              "code": "grid = [[r * c for c in range(3)] for r in range(3)]\nprint(grid)",
              "desc": "A comprehension inside a comprehension",
              "run": {
                "out": "[[0, 0, 0], [0, 1, 2], [0, 2, 4]]"
              }
            },
            {
              "code": "letters = {c for c in \"hello\"}\nprint(sorted(letters))",
              "desc": "Set comprehension",
              "run": {
                "out": "['e', 'h', 'l', 'o']"
              }
            },
            {
              "code": "squares = {n: n * n for n in range(4)}\nprint(squares)",
              "desc": "Dictionary comprehension",
              "run": {
                "out": "{0: 0, 1: 1, 2: 4, 3: 9}"
              }
            },
            {
              "code": "total = sum(n * n for n in range(4))\nprint(total)",
              "desc": "Generator expression (no list built)",
              "run": {
                "out": "14"
              }
            }
          ]
        }
      ]
    },
    {
      "id": "files-errors",
      "title": "File & error handling",
      "blurb": "Read and write files, and keep your program alive when something goes wrong.",
      "level": "medium",
      "tutor": [
        "Real programs read data from files and save results back. The safest way to open a file is a with block, because Python closes the file for you, even if something breaks in the middle.",
        "Mistakes will happen: a file is missing, a user types letters where you wanted a number. try / except lets you catch the error and respond politely instead of crashing.",
        "Common beginner mistake: opening a file with \"w\" when you meant to add to it. \"w\" erases the old content first. Use \"a\" to append, and \"r\" to only read. File rows here run in a scratch folder that already holds a data.txt with three lines.",
        "Try this: wrap int(input()) in a try/except ValueError so typing letters prints a friendly message."
      ],
      "tryIt": {
        "code": "text = \"12x\"\ntry:\n    print(int(text) + 1)\nexcept ValueError:\n    print(\"Please type digits only\")",
        "task": "Change text to \"12\", run it, then change it back and read what the except branch does."
      },
      "tables": [
        {
          "title": "File handling",
          "rows": [
            {
              "code": "f = open(\"data.txt\", \"r\")\nprint(f.name)",
              "desc": "Open a file for reading",
              "run": {
                "setup": "import os, tempfile\nos.chdir(tempfile.mkdtemp())\nwith open(\"data.txt\", \"w\") as _f:\n    _f.write(\"one\\ntwo\\nthree\\n\")",
                "out": "data.txt"
              }
            },
            {
              "code": "with open(\"data.txt\") as f:\n    text = f.read()\nprint(text)",
              "desc": "Read the whole file (closes itself)",
              "run": {
                "setup": "import os, tempfile\nos.chdir(tempfile.mkdtemp())\nwith open(\"data.txt\", \"w\") as _f:\n    _f.write(\"one\\ntwo\\nthree\\n\")",
                "out": "one\ntwo\nthree"
              }
            },
            {
              "code": "with open(\"data.txt\") as f:\n    first = f.readline()\nprint(first.strip())",
              "desc": "Read one line",
              "run": {
                "setup": "import os, tempfile\nos.chdir(tempfile.mkdtemp())\nwith open(\"data.txt\", \"w\") as _f:\n    _f.write(\"one\\ntwo\\nthree\\n\")",
                "out": "one"
              }
            },
            {
              "code": "with open(\"data.txt\") as f:\n    lines = f.readlines()\nprint(lines)",
              "desc": "Read all lines into a list",
              "run": {
                "setup": "import os, tempfile\nos.chdir(tempfile.mkdtemp())\nwith open(\"data.txt\", \"w\") as _f:\n    _f.write(\"one\\ntwo\\nthree\\n\")",
                "out": "['one\\n', 'two\\n', 'three\\n']"
              }
            },
            {
              "code": "with open(\"data.txt\") as f:\n    for line in f:\n        print(line.strip())",
              "desc": "Loop over the lines",
              "run": {
                "setup": "import os, tempfile\nos.chdir(tempfile.mkdtemp())\nwith open(\"data.txt\", \"w\") as _f:\n    _f.write(\"one\\ntwo\\nthree\\n\")",
                "out": "one\ntwo\nthree"
              }
            },
            {
              "code": "with open(\"out.txt\", \"w\") as f:\n    f.write(\"Hello\")\nprint(open(\"out.txt\").read())",
              "desc": "Write (erases what was there)",
              "run": {
                "setup": "import os, tempfile\nos.chdir(tempfile.mkdtemp())",
                "out": "Hello"
              }
            },
            {
              "code": "with open(\"data.txt\", \"a\") as f:\n    f.write(\"four\\n\")\nprint(len(open(\"data.txt\").readlines()))",
              "desc": "Append to the end of a file",
              "run": {
                "setup": "import os, tempfile\nos.chdir(tempfile.mkdtemp())\nwith open(\"data.txt\", \"w\") as _f:\n    _f.write(\"one\\ntwo\\nthree\\n\")",
                "out": "4"
              }
            },
            {
              "code": "f = open(\"data.txt\")\nf.close()\nprint(f.closed)",
              "desc": "Close a file by hand",
              "run": {
                "setup": "import os, tempfile\nos.chdir(tempfile.mkdtemp())\nwith open(\"data.txt\", \"w\") as _f:\n    _f.write(\"one\\ntwo\\nthree\\n\")",
                "out": "True"
              }
            },
            {
              "code": "import os\nok = os.path.exists(\"data.txt\")\nprint(ok)",
              "desc": "Does the file exist?",
              "run": {
                "setup": "import os, tempfile\nos.chdir(tempfile.mkdtemp())\nwith open(\"data.txt\", \"w\") as _f:\n    _f.write(\"one\\ntwo\\nthree\\n\")",
                "out": "True"
              }
            },
            {
              "code": "from pathlib import Path\ntext = Path(\"data.txt\").read_text()\nprint(text.count(\"\\n\"))",
              "desc": "Read a file with pathlib",
              "run": {
                "setup": "import os, tempfile\nos.chdir(tempfile.mkdtemp())\nwith open(\"data.txt\", \"w\") as _f:\n    _f.write(\"one\\ntwo\\nthree\\n\")",
                "out": "3"
              }
            },
            {
              "code": "from pathlib import Path\nn = Path(\"hi.txt\").write_text(\"hey\")\nprint(n)",
              "desc": "Write with pathlib (returns characters written)",
              "run": {
                "setup": "import os, tempfile\nos.chdir(tempfile.mkdtemp())",
                "out": "3"
              }
            }
          ]
        },
        {
          "title": "Error handling",
          "rows": [
            {
              "code": "try:\n    n = int(\"abc\")\nexcept ValueError:\n    print(\"Not a number\")",
              "desc": "Handle a specific error",
              "run": {
                "out": "Not a number"
              }
            },
            {
              "code": "try:\n    10 / 0\nexcept ZeroDivisionError as e:\n    print(\"Error:\", e)",
              "desc": "Get the error message with as e",
              "run": {
                "out": "Error: division by zero"
              }
            },
            {
              "code": "try:\n    int(None)\nexcept (TypeError, ValueError):\n    print(\"bad input\")",
              "desc": "Catch several error types",
              "run": {
                "out": "bad input"
              }
            },
            {
              "code": "try:\n    n = int(\"7\")\nexcept ValueError:\n    print(\"bad\")\nelse:\n    print(\"ok\", n)",
              "desc": "else runs only if nothing failed",
              "run": {
                "out": "ok 7"
              }
            },
            {
              "code": "try:\n    print(10 / 2)\nfinally:\n    print(\"done\")",
              "desc": "finally always runs (cleanup)",
              "run": {
                "out": "5.0\ndone"
              }
            },
            {
              "code": "try:\n    raise ValueError(\"Invalid input\")\nexcept ValueError as e:\n    print(e)",
              "desc": "Raise your own error",
              "run": {
                "out": "Invalid input"
              }
            },
            {
              "code": "class TooYoung(Exception):\n    pass\n\ntry:\n    raise TooYoung(\"under 18\")\nexcept TooYoung as e:\n    print(e)",
              "desc": "Make your own kind of error",
              "run": {
                "out": "under 18"
              }
            },
            {
              "code": "try:\n    assert 1 + 1 == 3, \"math is broken\"\nexcept AssertionError as e:\n    print(e)",
              "desc": "assert: stop if a belief is wrong",
              "run": {
                "out": "math is broken"
              }
            },
            {
              "code": "try:\n    [1, 2][5]\nexcept Exception as e:\n    print(type(e).__name__)",
              "desc": "Catch anything and see its type",
              "run": {
                "out": "IndexError"
              }
            }
          ]
        }
      ]
    },
    {
      "id": "classes",
      "title": "Classes & objects",
      "blurb": "Bundle data and the actions that belong to it into your own types.",
      "level": "medium",
      "tutor": [
        "A class is a blueprint, and an object is one thing built from it. A Dog class describes what every dog has (a name) and can do (bark). Dog(\"Rex\") then makes one real dog.",
        "The __init__ method runs when you create an object, and self means 'this particular object'. Attributes like self.name belong to the object, and methods are functions that live inside the class.",
        "Common beginner mistake: leaving self out of a method's parameters, or forgetting self. before an attribute. If you get a NameError inside a class, check that first.",
        "Try this: add a second method to the Dog class and call it on your own dog."
      ],
      "tryIt": {
        "code": "class Dog:\n    def __init__(self, name):\n        self.name = name\n    def bark(self):\n        return self.name + \" says woof\"\n\nprint(Dog(\"Rex\").bark())",
        "task": "Add a method called birthday that returns the dog's name plus \" turns one!\" and print it."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "class Dog:\n    def __init__(self, name):\n        self.name = name\n\nd = Dog(\"Rex\")\nprint(d.name)",
              "desc": "A class with a starting method",
              "run": {
                "out": "Rex"
              }
            },
            {
              "code": "class Dog:\n    def __init__(self, name):\n        self.name = name\n    def bark(self):\n        return self.name + \" says woof\"\n\nd = Dog(\"Rex\")\nprint(d.bark())",
              "desc": "Add a method",
              "run": {
                "out": "Rex says woof"
              }
            },
            {
              "code": "class Dog:\n    def __init__(self, name):\n        self.name = name\n    def __str__(self):\n        return f\"Dog({self.name})\"\n\nd = Dog(\"Rex\")\nprint(d)",
              "desc": "__str__ controls how print shows it",
              "run": {
                "out": "Dog(Rex)"
              }
            },
            {
              "code": "class Dog:\n    kind = \"canine\"\n    def __init__(self, name):\n        self.name = name\n\nd = Dog(\"Rex\")\nprint(d.kind)",
              "desc": "A value shared by every object",
              "run": {
                "out": "canine"
              }
            },
            {
              "code": "class Animal:\n    def speak(self):\n        return \"...\"\nclass Cat(Animal):\n    def speak(self):\n        return \"meow\"\nc = Cat()\nprint(c.speak())",
              "desc": "Inherit from another class",
              "run": {
                "out": "meow"
              }
            },
            {
              "code": "class Animal:\n    def __init__(self, name):\n        self.name = name\nclass Cat(Animal):\n    def __init__(self, name):\n        super().__init__(name)\nc = Cat(\"Tom\")\nprint(c.name)",
              "desc": "super() reuses the parent class setup",
              "run": {
                "out": "Tom"
              }
            },
            {
              "code": "class Dog:\n    pass\n\nd = Dog()\nprint(isinstance(d, Dog))",
              "desc": "Is it an object of this class?",
              "run": {
                "out": "True"
              }
            },
            {
              "code": "class Circle:\n    def __init__(self, r):\n        self.r = r\n    @property\n    def area(self):\n        return 3 * self.r ** 2\nc = Circle(2)\nprint(c.area)",
              "desc": "A property reads like an attribute",
              "run": {
                "out": "12"
              }
            },
            {
              "code": "class Counter:\n    count = 0\n    @classmethod\n    def bump(cls):\n        cls.count += 1\n\nCounter.bump()\nprint(Counter.count)",
              "desc": "A method on the class itself",
              "run": {
                "out": "1"
              }
            },
            {
              "code": "class Math:\n    @staticmethod\n    def double(n):\n        return n * 2\nprint(Math.double(21))",
              "desc": "A helper that needs no object",
              "run": {
                "out": "42"
              }
            },
            {
              "code": "from dataclasses import dataclass\n@dataclass\nclass Point:\n    x: int\n    y: int\np = Point(1, 2)\nprint(p)",
              "desc": "A dataclass writes the boilerplate for you",
              "run": {
                "out": "Point(x=1, y=2)"
              }
            },
            {
              "code": "class Bag:\n    def __init__(self):\n        self.items = [1, 2, 3]\n    def __len__(self):\n        return len(self.items)\n\nb = Bag()\nprint(len(b))",
              "desc": "__len__ lets len() work on your object",
              "run": {
                "out": "3"
              }
            }
          ]
        }
      ]
    },
    {
      "id": "common-errors",
      "title": "Common errors, and what they mean",
      "blurb": "The messages you will meet most often, decoded in plain words.",
      "level": "medium",
      "tutor": [
        "Every programmer sees errors all day long, so errors are information, not failure. Python tells you the type of the problem and the line where it happened. Read the last line first.",
        "Each row below triggers one famous error on purpose and prints its name. Learn the names: they usually point straight at the cause. A NameError means a typo or a missing variable, a TypeError means the wrong kind of value.",
        "Common beginner mistake: reading only the top of the red text. The most useful part is the last line, plus the line number just above it.",
        "Try this: run each row, then change the code so it no longer fails."
      ],
      "tryIt": {
        "code": "try:\n    print(int(\"abc\"))\nexcept Exception as e:\n    print(type(e).__name__, \"-\", e)",
        "task": "Change \"abc\" so the program prints a number instead of an error."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "try:\n    int(\"abc\")\nexcept Exception as e:\n    print(type(e).__name__)",
              "desc": "ValueError: right type, wrong content",
              "run": {
                "out": "ValueError"
              }
            },
            {
              "code": "try:\n    print(missing_name)\nexcept Exception as e:\n    print(type(e).__name__)",
              "desc": "NameError: that name does not exist",
              "run": {
                "out": "NameError"
              }
            },
            {
              "code": "try:\n    \"age: \" + 5\nexcept Exception as e:\n    print(type(e).__name__)",
              "desc": "TypeError: you mixed types that do not combine",
              "run": {
                "out": "TypeError"
              }
            },
            {
              "code": "try:\n    [1, 2, 3][5]\nexcept Exception as e:\n    print(type(e).__name__)",
              "desc": "IndexError: position past the end of a list",
              "run": {
                "out": "IndexError"
              }
            },
            {
              "code": "try:\n    {\"a\": 1}[\"b\"]\nexcept Exception as e:\n    print(type(e).__name__)",
              "desc": "KeyError: that key is not in the dictionary",
              "run": {
                "out": "KeyError"
              }
            },
            {
              "code": "try:\n    10 / 0\nexcept Exception as e:\n    print(type(e).__name__)",
              "desc": "ZeroDivisionError: you cannot divide by zero",
              "run": {
                "out": "ZeroDivisionError"
              }
            },
            {
              "code": "try:\n    \"hello\".push(\"x\")\nexcept Exception as e:\n    print(type(e).__name__)",
              "desc": "AttributeError: that thing has no such method",
              "run": {
                "out": "AttributeError"
              }
            },
            {
              "code": "try:\n    open(\"no_such_file.txt\")\nexcept Exception as e:\n    print(type(e).__name__)",
              "desc": "FileNotFoundError: the file is not there",
              "run": {
                "out": "FileNotFoundError"
              }
            },
            {
              "code": "try:\n    import not_a_real_module\nexcept Exception as e:\n    print(type(e).__name__)",
              "desc": "ModuleNotFoundError: library not installed",
              "run": {
                "out": "ModuleNotFoundError"
              }
            },
            {
              "code": "try:\n    len(5)\nexcept Exception as e:\n    print(type(e).__name__)",
              "desc": "TypeError: len() needs something with a length",
              "run": {
                "out": "TypeError"
              }
            },
            {
              "code": "try:\n    compile(\"print(\", \"x\", \"exec\")\nexcept Exception as e:\n    print(type(e).__name__)",
              "desc": "SyntaxError: the code is not valid Python",
              "run": {
                "out": "SyntaxError"
              }
            },
            {
              "code": "try:\n    compile(\"if True:\\nprint(1)\", \"x\", \"exec\")\nexcept Exception as e:\n    print(type(e).__name__)",
              "desc": "IndentationError: missing indentation",
              "run": {
                "out": "IndentationError"
              }
            },
            {
              "code": "def f():\n    print(count)\n    count = 1\n\ntry:\n    f()\nexcept UnboundLocalError:\n    print(\"UnboundLocalError\")",
              "desc": "UnboundLocalError: used before it was set",
              "run": {
                "out": "UnboundLocalError"
              }
            }
          ]
        }
      ]
    },
    {
      "id": "deeper",
      "title": "Going deeper: generators, decorators and context managers",
      "level": "medium",
      "blurb": "The patterns that show up in real Python code once the basics click.",
      "tutor": [
        "These are the patterns you see in real Python projects. A generator produces values one at a time instead of building a whole list. A decorator wraps a function to add behaviour. A context manager (the with statement) sets something up and always cleans up afterwards.",
        "You do not need these on day one, but you will meet them in other people's code, so it helps to know the shapes. Read each row, then change one thing and run it in the Try it box.",
        "Common mistake: forgetting that a generator is used up after one pass. Loop over it twice and the second loop is empty. If you need the values again, make a list from it first."
      ],
      "tryIt": {
        "code": "def countdown(n):\n    while n > 0:\n        yield n\n        n -= 1\n\nprint(list(countdown(3)))",
        "task": "Change countdown so it yields n, then stops at 1 (try countdown(5) and predict the output)."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "def countdown(n):\n    while n > 0:\n        yield n\n        n -= 1\n\nprint(list(countdown(3)))",
              "desc": "yield makes a generator: values on demand",
              "run": {
                "out": "[3, 2, 1]"
              }
            },
            {
              "code": "gen = (n * n for n in range(4))\nprint(next(gen), next(gen))",
              "desc": "A generator expression, read one value at a time",
              "run": {
                "out": "0 1"
              }
            },
            {
              "code": "gen = (n for n in range(3))\nprint(list(gen), list(gen))",
              "desc": "A generator is used up after one pass",
              "run": {
                "out": "[0, 1, 2] []"
              }
            },
            {
              "code": "def pairs():\n    yield 1\n    yield 2\n\nit = iter(pairs())\nprint(next(it), next(it))",
              "desc": "iter() and next() step through any iterable",
              "run": {
                "out": "1 2"
              }
            },
            {
              "code": "def shout(fn):\n    def wrapper(name): return fn(name).upper()\n    return wrapper\n@shout\ndef hi(name): return 'hi ' + name\nprint(hi('ann'))",
              "desc": "A decorator wraps a function to change it",
              "run": {
                "out": "HI ANN"
              }
            },
            {
              "code": "def log_calls(fn):\n    def wrapper(*a, **k):\n        print('calling', fn.__name__)\n        return fn(*a, **k)\n    return wrapper\n@log_calls\ndef add(a, b): return a + b\nprint(add(2, 3))",
              "desc": "A decorator that passes any arguments through",
              "run": {
                "out": "calling add\n5"
              }
            },
            {
              "code": "class Tag:\n    def __enter__(self):\n        print('open')\n    def __exit__(self, *exc):\n        print('close')\nwith Tag():\n    print('inside')",
              "desc": "A context manager runs setup and cleanup around a block",
              "run": {
                "out": "open\ninside\nclose"
              }
            },
            {
              "code": "from contextlib import contextmanager\n@contextmanager\ndef quiet():\n    print('start')\n    yield\n    print('end')\nwith quiet():\n    print('work')",
              "desc": "Write a context manager as a generator",
              "run": {
                "out": "start\nwork\nend"
              }
            },
            {
              "code": "def make_adder(n):\n    return lambda x: x + n\n\nadd5 = make_adder(5)\nprint(add5(10))",
              "desc": "A closure remembers the variable it was made with",
              "run": {
                "out": "15"
              }
            },
            {
              "code": "fns = [lambda x, i=i: x * i for i in range(3)]\nprint([f(10) for f in fns])",
              "desc": "Trap: capture the loop variable with a default",
              "run": {
                "out": "[0, 10, 20]"
              }
            },
            {
              "code": "def f(*args, **kwargs):\n    return args, kwargs\n\nprint(f(1, 2, a=3))",
              "desc": "*args and **kwargs collect whatever you pass",
              "run": {
                "out": "((1, 2), {'a': 3})"
              }
            },
            {
              "code": "def first_word(text):\n    return text.split()[0]\n\nprint(list(map(first_word, ['hi there', 'big world'])))",
              "desc": "Hand your own function to map()",
              "run": {
                "out": "['hi', 'big']"
              }
            },
            {
              "code": "from dataclasses import dataclass, field\n@dataclass\nclass Cart:\n    items: list = field(default_factory=list)\nc = Cart()\nc.items.append('pen')\nprint(c)",
              "desc": "dataclass with a safe list default",
              "run": {
                "out": "Cart(items=['pen'])"
              }
            },
            {
              "code": "class Temp:\n    def __init__(self, c): self.c = c\n    def __repr__(self): return f'Temp({self.c})'\n    def __eq__(self, o): return self.c == o.c\nprint(Temp(5), Temp(5) == Temp(5))",
              "desc": "Special methods control printing and ==",
              "run": {
                "out": "Temp(5) True"
              }
            },
            {
              "code": "class Stack:\n    def __init__(self): self.items = [1, 2]\n    def __len__(self): return len(self.items)\n    def __iter__(self): return iter(self.items)\ns = Stack()\nprint(len(s), list(s))",
              "desc": "__len__ and __iter__ make your class act like a list",
              "run": {
                "out": "2 [1, 2]"
              }
            },
            {
              "code": "try:\n    try:\n        int('x')\n    except ValueError as e:\n        raise RuntimeError('bad config') from e\nexcept RuntimeError as err:\n    print(err, '<-', type(err.__cause__).__name__)",
              "desc": "raise ... from keeps the original cause",
              "run": {
                "out": "bad config <- ValueError"
              }
            },
            {
              "code": "import contextlib\nwith contextlib.suppress(KeyError):\n    {}['missing']\nprint('carried on')",
              "desc": "suppress ignores one kind of error, on purpose",
              "run": {
                "out": "carried on"
              }
            }
          ]
        }
      ]
    },
    {
      "id": "traps",
      "title": "Copies, identity and common traps",
      "level": "medium",
      "blurb": "The surprises that trip up almost everyone once, shown safely.",
      "tutor": [
        "Python variables are labels stuck on objects, not boxes holding copies. Write b = a for a list and both names point at the same list, so changing one changes the other. Most of the surprises on this page come from that one idea.",
        "== asks 'do these have the same value?' while is asks 'are these the exact same object?'. Use == for values and is only for None. A shallow copy copies the outer list, a deep copy copies everything inside too.",
        "Common mistake: modifying a list while looping over it, or using a mutable default argument. The rows show each trap and its fix. Try the Try it box and predict the output before you run it."
      ],
      "tryIt": {
        "code": "a = [1, 2]\nb = a\nb.append(3)\nprint(a)\nc = a.copy()\nc.append(4)\nprint(a, c)",
        "task": "Predict both lines of output first, then run it. Why did the first change a?"
      },
      "tables": [
        {
          "rows": [
            {
              "code": "a = [1, 2]\nb = a\nb.append(3)\nprint(a)",
              "desc": "b = a does not copy: both names share one list",
              "run": {
                "out": "[1, 2, 3]"
              }
            },
            {
              "code": "a = [1, 2]\nb = a.copy()\nb.append(3)\nprint(a, b)",
              "desc": "copy() makes a separate list",
              "run": {
                "out": "[1, 2] [1, 2, 3]"
              }
            },
            {
              "code": "import copy\na = [[1], [2]]\nb = copy.copy(a)\nb[0].append(9)\nprint(a)",
              "desc": "A shallow copy still shares the inner lists",
              "run": {
                "out": "[[1, 9], [2]]"
              }
            },
            {
              "code": "import copy\na = [[1], [2]]\nb = copy.deepcopy(a)\nb[0].append(9)\nprint(a)",
              "desc": "A deep copy copies the inner lists too",
              "run": {
                "out": "[[1], [2]]"
              }
            },
            {
              "code": "a = [1]\nb = [1]\nprint(a == b, a is b)",
              "desc": "== compares values, is compares identity",
              "run": {
                "out": "True False"
              }
            },
            {
              "code": "x = None\nprint(x is None, x == None)",
              "desc": "Use is None, never == None, to test for None",
              "run": {
                "out": "True True"
              }
            },
            {
              "code": "nums = [1, 2, 3, 4]\nfor n in nums[:]:\n    if n % 2 == 0:\n        nums.remove(n)\nprint(nums)",
              "desc": "Loop over a copy when you change the list",
              "run": {
                "out": "[1, 3]"
              }
            },
            {
              "code": "print(sorted(['b1', 'a2', 'a1'], key=lambda s: s[0]))",
              "desc": "Sorting is stable: ties keep their original order",
              "run": {
                "out": "['a2', 'a1', 'b1']"
              }
            },
            {
              "code": "t = ([1], [2])\nt[0].append(9)\nprint(t)",
              "desc": "A tuple is fixed, but a list inside it can change",
              "run": {
                "out": "([1, 9], [2])"
              }
            },
            {
              "code": "print(0.1 + 0.2, round(0.1 + 0.2, 2))",
              "desc": "Decimals are approximate: round before comparing",
              "run": {
                "out": "0.30000000000000004 0.3"
              }
            },
            {
              "code": "print(int('7') + int('3'), '7' + '3')",
              "desc": "Numbers add, text joins: convert first",
              "run": {
                "out": "10 73"
              }
            },
            {
              "code": "print(bool([]), bool([0]), bool(''), bool(' '))",
              "desc": "Empty things are False; anything inside makes True",
              "run": {
                "out": "False True False True"
              }
            },
            {
              "code": "print(10 // 3, -10 // 3, 10 % 3, -10 % 3)",
              "desc": "Floor division rounds down, even for negatives",
              "run": {
                "out": "3 -4 1 2"
              }
            },
            {
              "code": "print(round(2.5), round(3.5), round(-2.5))",
              "desc": "round() goes to the nearest even number on .5",
              "run": {
                "out": "2 4 -2"
              }
            },
            {
              "code": "print(1_000_000 == 1000000, 0b101, 0o17, 0xff)",
              "desc": "Underscores in numbers, and binary/octal/hex",
              "run": {
                "out": "True 5 15 255"
              }
            },
            {
              "code": "data = [3, 1, 2]\nprint(sorted(data), data)",
              "desc": "sorted() returns a new list; the original stays",
              "run": {
                "out": "[1, 2, 3] [3, 1, 2]"
              }
            },
            {
              "code": "print('a' * 3 + 'b', [1] * 2 + [2], (1, 2) + (3,))",
              "desc": "Operators work on text, lists and tuples too",
              "run": {
                "out": "aaab [1, 1, 2] (1, 2, 3)"
              }
            }
          ]
        }
      ]
    },
    {
      "id": "standard-library",
      "title": "The standard library you will meet",
      "blurb": "Tools that come with Python: math, dates, JSON, counting and more.",
      "level": "medium",
      "tutor": [
        "Python comes with 'batteries included': hundreds of ready-made tools you load with import. You do not install anything for these, you just import them.",
        "Two ways to import: import math lets you write math.sqrt(16), and from math import sqrt lets you write sqrt(16). Both are fine. The dotted style tells a reader where a function comes from.",
        "Common beginner mistake: naming your own file the same as a module, like random.py or math.py. Python then imports your file instead of the real one and everything breaks.",
        "Try this: use collections.Counter on any sentence to find its most common letter."
      ],
      "tryIt": {
        "code": "from collections import Counter\n\nprint(Counter(\"mississippi\").most_common(2))",
        "task": "Try your own word and print the three most common letters."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "import math\nroot = math.sqrt(16)\nprint(root)",
              "desc": "Square root (math module)",
              "run": {
                "out": "4.0"
              }
            },
            {
              "code": "import math\nprint((math.ceil(4.2), math.floor(4.8)))",
              "desc": "Round up and round down",
              "run": {
                "out": "(5, 4)"
              }
            },
            {
              "code": "import math\nprint(round(math.pi, 4))",
              "desc": "The number pi, rounded",
              "run": {
                "out": "3.1416"
              }
            },
            {
              "code": "from math import sqrt\nr = sqrt(81)\nprint(r)",
              "desc": "Import just one function",
              "run": {
                "out": "9.0"
              }
            },
            {
              "code": "from datetime import date\nd = date(2026, 1, 31)\nprint(d.strftime(\"%b %d, %Y\"))",
              "desc": "Format a date as text",
              "run": {
                "out": "Jan 31, 2026"
              }
            },
            {
              "code": "from datetime import date\nprint((date(2026, 3, 1) - date(2026, 2, 1)).days)",
              "desc": "Days between two dates",
              "run": {
                "out": "28"
              }
            },
            {
              "code": "from datetime import date, timedelta\nd = date(2026, 1, 31) + timedelta(days=1)\nprint(d)",
              "desc": "Add days to a date",
              "run": {
                "out": "2026-02-01"
              }
            },
            {
              "code": "from datetime import date\ntoday = date.today()",
              "desc": "Today's date",
              "noRun": "the answer changes every day"
            },
            {
              "code": "import json\ntext = json.dumps({\"a\": 1, \"b\": [2, 3]})\nprint(text)",
              "desc": "Python data to JSON text",
              "run": {
                "out": "{\"a\": 1, \"b\": [2, 3]}"
              }
            },
            {
              "code": "import json\ndata = json.loads('{\"a\": 1, \"b\": [2, 3]}')\nprint(data[\"b\"])",
              "desc": "JSON text to Python data",
              "run": {
                "out": "[2, 3]"
              }
            },
            {
              "code": "from collections import Counter\nc = Counter(\"banana\")\nprint(c.most_common(1))",
              "desc": "Count how often things appear",
              "run": {
                "out": "[('a', 3)]"
              }
            },
            {
              "code": "from collections import defaultdict\nd = defaultdict(list)\nd[\"a\"].append(1)\nprint(dict(d))",
              "desc": "A dictionary with a default value",
              "run": {
                "out": "{'a': [1]}"
              }
            },
            {
              "code": "from collections import deque\nq = deque([1, 2, 3])\nq.popleft()\nprint(list(q))",
              "desc": "A queue: fast removal from the front",
              "run": {
                "out": "[2, 3]"
              }
            },
            {
              "code": "import itertools\nprint(list(itertools.chain([1], [2, 3])))",
              "desc": "Chain several lists together",
              "run": {
                "out": "[1, 2, 3]"
              }
            },
            {
              "code": "import statistics\nprint(statistics.mean([1, 2, 6]))",
              "desc": "Average of numbers",
              "run": {
                "out": "3"
              }
            },
            {
              "code": "import re\nprint(re.findall(r\"\\d+\", \"a1b22c333\"))",
              "desc": "Find all the numbers in text",
              "run": {
                "out": "['1', '22', '333']"
              }
            },
            {
              "code": "from pathlib import Path\np = Path(\"notes/todo.txt\")\nprint((p.name, p.suffix, p.parent.name))",
              "desc": "Pieces of a file path",
              "run": {
                "out": "('todo.txt', '.txt', 'notes')"
              }
            },
            {
              "code": "import csv, io\nrows = list(csv.reader(io.StringIO(\"a,b\\n1,2\")))\nprint(rows)",
              "desc": "Read CSV rows",
              "run": {
                "out": "[['a', 'b'], ['1', '2']]"
              }
            },
            {
              "code": "import random\nn = random.randint(1, 10)",
              "desc": "A random whole number",
              "noRun": "random, so the output is different every run"
            },
            {
              "code": "import os\nfolder = os.getcwd()",
              "desc": "The folder your program runs in",
              "noRun": "depends on your computer"
            },
            {
              "code": "import sys\nargs = sys.argv",
              "desc": "Words typed after the program name",
              "noRun": "needs a command line"
            },
            {
              "code": "from itertools import product\nprint(list(product('ab', [1, 2])))",
              "desc": "Every pairing of two lists",
              "run": {
                "out": "[('a', 1), ('a', 2), ('b', 1), ('b', 2)]"
              }
            },
            {
              "code": "from itertools import permutations, combinations\nprint(len(list(permutations('abc'))), list(combinations('abc', 2)))",
              "desc": "Orderings and choose-2 groups",
              "run": {
                "out": "6 [('a', 'b'), ('a', 'c'), ('b', 'c')]"
              }
            },
            {
              "code": "from itertools import groupby\nrows = ['apple', 'avocado', 'bean']\nprint([(k, list(g)) for k, g in groupby(rows, key=lambda w: w[0])])",
              "desc": "Group neighbouring items by a key",
              "run": {
                "out": "[('a', ['apple', 'avocado']), ('b', ['bean'])]"
              }
            },
            {
              "code": "from itertools import islice, count\nprint(list(islice(count(10), 3)))",
              "desc": "Take the first few items of an endless stream",
              "run": {
                "out": "[10, 11, 12]"
              }
            },
            {
              "code": "from itertools import accumulate\nprint(list(accumulate([1, 2, 3, 4])))",
              "desc": "Running totals",
              "run": {
                "out": "[1, 3, 6, 10]"
              }
            },
            {
              "code": "from functools import lru_cache\n\n@lru_cache(maxsize=None)\ndef fib(n):\n    return n if n < 2 else fib(n - 1) + fib(n - 2)\n\nprint(fib(30))",
              "desc": "Cache results so repeat calls are instant",
              "run": {
                "out": "832040"
              }
            },
            {
              "code": "from collections import namedtuple\nPoint = namedtuple('Point', 'x y')\np = Point(3, 4)\nprint(p.x, p.y)",
              "desc": "A tuple whose fields have names",
              "run": {
                "out": "3 4"
              }
            },
            {
              "code": "from collections import Counter\nc = Counter('hello')\nc.update('lo')\nprint(c['l'])",
              "desc": "Counter keeps counting when you update it",
              "run": {
                "out": "3"
              }
            },
            {
              "code": "import heapq\nheap = [5, 1, 3]\nheapq.heapify(heap)\nprint(heapq.heappop(heap))",
              "desc": "Always pop the smallest item first",
              "run": {
                "out": "1"
              }
            },
            {
              "code": "from datetime import datetime\nd = datetime(2026, 1, 31, 14, 5)\nprint(d.strftime('%H:%M on %d %b %Y'))",
              "desc": "Format a date and time",
              "run": {
                "out": "14:05 on 31 Jan 2026"
              }
            },
            {
              "code": "from datetime import datetime\nd = datetime.strptime('2026-03-01', '%Y-%m-%d')\nprint(d.weekday())",
              "desc": "Read text into a date (0 = Monday)",
              "run": {
                "out": "6"
              }
            },
            {
              "code": "from datetime import date\nprint(date.fromisoformat('2026-03-01') > date(2026, 2, 1))",
              "desc": "Dates compare like numbers",
              "run": {
                "out": "True"
              }
            },
            {
              "code": "import json\nprint(json.dumps({'b': 2, 'a': [1, 2]}, indent=2, sort_keys=True))",
              "desc": "Pretty-print JSON with sorted keys",
              "run": {
                "out": "{\n  \"a\": [\n    1,\n    2\n  ],\n  \"b\": 2\n}"
              }
            },
            {
              "code": "import json\ndata = {'name': 'Ann', 'tags': ['x', 'y']}\nprint(json.loads(json.dumps(data)) == data)",
              "desc": "A JSON round trip gives back the same data",
              "run": {
                "out": "True"
              }
            },
            {
              "code": "import enum\nclass Color(enum.Enum):\n    RED = 1\n    BLUE = 2\nprint(Color.RED.name, Color(2).name)",
              "desc": "Enum: a fixed set of named values",
              "run": {
                "out": "RED BLUE"
              }
            },
            {
              "code": "import string\nprint(string.ascii_lowercase[:5], string.digits)",
              "desc": "Handy ready-made character sets",
              "run": {
                "out": "abcde 0123456789"
              }
            },
            {
              "code": "import os\nvalue = os.environ.get('HOME')",
              "desc": "Read an environment variable (None if missing)",
              "noRun": "depends on your computer"
            },
            {
              "code": "import sys\nprint(sys.argv[1:])",
              "desc": "Command-line arguments passed to your script",
              "noRun": "needs arguments from a terminal"
            }
          ]
        }
      ]
    },
    {
      "id": "numpy",
      "title": "Libraries & NumPy",
      "blurb": "Install other people's code, then do math on whole arrays at once.",
      "level": "medium",
      "tutor": [
        "Beyond the standard library there are thousands of free libraries. You install one with pip in a terminal, then import it. NumPy is the most famous one for numbers.",
        "A NumPy array looks like a list but does math on every element at once. arr + 10 adds ten to each item with no loop. That is called vectorizing, and it is why data scientists love it.",
        "Common beginner mistake: forgetting that array arithmetic is element by element. arr * 2 doubles every item, while the list [1, 2] * 2 repeats the list. Same symbol, different meaning.",
        "These rows are for reading, because NumPy is not installed in this page. Try the idea in plain Python first, then come back when you install the library."
      ],
      "tryIt": {
        "code": "scores = [70, 80, 90]\nprint(sum(scores) / len(scores))",
        "task": "That is the average in plain Python. Add a fourth score and predict the new average, then run it."
      },
      "tables": [
        {
          "title": "Install and create",
          "rows": [
            {
              "code": "# In a terminal: python -m pip install numpy",
              "desc": "Install a library (type this in a terminal)",
              "noRun": "a terminal command, shown as a comment"
            },
            {
              "code": "import numpy as np",
              "desc": "Import NumPy (everyone calls it np)",
              "noRun": "needs numpy installed"
            },
            {
              "code": "arr = np.array([1, 2, 3, 4, 5])",
              "desc": "Create an array from a list",
              "noRun": "needs numpy installed"
            },
            {
              "code": "np.zeros((2, 3))",
              "desc": "A 2 by 3 array of zeros",
              "noRun": "needs numpy installed"
            },
            {
              "code": "np.ones(4)",
              "desc": "An array of four ones",
              "noRun": "needs numpy installed"
            },
            {
              "code": "np.arange(0, 10, 2)",
              "desc": "Like range(), but an array",
              "noRun": "needs numpy installed"
            },
            {
              "code": "np.linspace(0, 1, 5)",
              "desc": "Five evenly spaced numbers from 0 to 1",
              "noRun": "needs numpy installed"
            },
            {
              "code": "grid = np.arange(6).reshape(2, 3)",
              "desc": "Reshape into 2 rows and 3 columns",
              "noRun": "needs numpy installed"
            },
            {
              "code": "arr.shape",
              "desc": "Rows and columns of an array",
              "noRun": "needs numpy installed"
            }
          ]
        },
        {
          "title": "Math on arrays",
          "rows": [
            {
              "code": "arr + 10",
              "desc": "Add 10 to every element",
              "noRun": "needs numpy installed"
            },
            {
              "code": "arr * 2",
              "desc": "Multiply every element",
              "noRun": "needs numpy installed"
            },
            {
              "code": "arr[1:4]",
              "desc": "Slice like a list",
              "noRun": "needs numpy installed"
            },
            {
              "code": "arr[arr > 2]",
              "desc": "Keep only elements that pass a test",
              "noRun": "needs numpy installed"
            },
            {
              "code": "np.mean(arr)",
              "desc": "The average",
              "noRun": "needs numpy installed"
            },
            {
              "code": "np.median(arr)",
              "desc": "The middle value",
              "noRun": "needs numpy installed"
            },
            {
              "code": "np.std(arr)",
              "desc": "Standard deviation (how spread out)",
              "noRun": "needs numpy installed"
            },
            {
              "code": "grid.sum(axis=0)",
              "desc": "Add up each column",
              "noRun": "needs numpy installed"
            },
            {
              "code": "np.dot([1, 2], [3, 4])",
              "desc": "Dot product of two vectors",
              "noRun": "needs numpy installed"
            }
          ]
        }
      ]
    },
    {
      "id": "pandas",
      "title": "Pandas data handling",
      "blurb": "Work with tables of data the way you would in a spreadsheet, but in code.",
      "level": "hard",
      "tutor": [
        "Pandas gives Python a spreadsheet. A DataFrame is a table with named columns, and a Series is one column of it. Most data jobs start by loading a CSV file into a DataFrame.",
        "The habit to build: look first, then clean, then ask questions. head() and info() let you look, dropna() and fillna() clean, and filtering plus groupby answer the questions.",
        "Common beginner mistake: filtering with the word and. Pandas needs & with each test in brackets, like df[(df[\"age\"] > 20) & (df[\"city\"] == \"Lima\")].",
        "Pandas is not installed in this page, so these rows are for reading. Try them later in your own Python setup."
      ],
      "tables": [
        {
          "rows": [
            {
              "code": "import pandas as pd",
              "desc": "Import pandas (everyone calls it pd)",
              "noRun": "needs pandas installed"
            },
            {
              "code": "df = pd.DataFrame({\"Name\": [\"Ann\", \"Bo\"], \"Age\": [25, 30]})",
              "desc": "Make a table from a dictionary",
              "noRun": "needs pandas installed"
            },
            {
              "code": "df = pd.read_csv(\"data.csv\")",
              "desc": "Load a CSV file",
              "noRun": "needs pandas installed"
            },
            {
              "code": "df.head()",
              "desc": "The first five rows",
              "noRun": "needs pandas installed"
            },
            {
              "code": "df.tail()",
              "desc": "The last five rows",
              "noRun": "needs pandas installed"
            },
            {
              "code": "df.info()",
              "desc": "Columns, types and missing values",
              "noRun": "needs pandas installed"
            },
            {
              "code": "df.describe()",
              "desc": "Quick statistics for number columns",
              "noRun": "needs pandas installed"
            },
            {
              "code": "df.shape",
              "desc": "Number of rows and columns",
              "noRun": "needs pandas installed"
            },
            {
              "code": "df[\"Age\"]",
              "desc": "Select one column",
              "noRun": "needs pandas installed"
            },
            {
              "code": "df[[\"Name\", \"Age\"]]",
              "desc": "Select several columns",
              "noRun": "needs pandas installed"
            },
            {
              "code": "df[df[\"Age\"] > 25]",
              "desc": "Keep rows that match a test",
              "noRun": "needs pandas installed"
            },
            {
              "code": "df[(df[\"Age\"] > 20) & (df[\"Name\"] == \"Ann\")]",
              "desc": "Combine tests with & and brackets",
              "noRun": "needs pandas installed"
            },
            {
              "code": "df.loc[0, \"Name\"]",
              "desc": "Get one cell by label",
              "noRun": "needs pandas installed"
            },
            {
              "code": "df.iloc[0:2]",
              "desc": "Get rows by position",
              "noRun": "needs pandas installed"
            },
            {
              "code": "df[\"Senior\"] = df[\"Age\"] > 60",
              "desc": "Add a new column",
              "noRun": "needs pandas installed"
            },
            {
              "code": "df.sort_values(\"Age\", ascending=False)",
              "desc": "Sort the table",
              "noRun": "needs pandas installed"
            },
            {
              "code": "df.groupby(\"City\")[\"Age\"].mean()",
              "desc": "Average per group",
              "noRun": "needs pandas installed"
            },
            {
              "code": "df[\"City\"].value_counts()",
              "desc": "Count how often each value appears",
              "noRun": "needs pandas installed"
            },
            {
              "code": "df.isna().sum()",
              "desc": "Count missing values per column",
              "noRun": "needs pandas installed"
            },
            {
              "code": "df.dropna()",
              "desc": "Remove rows with missing values",
              "noRun": "needs pandas installed"
            },
            {
              "code": "df[\"Age\"] = df[\"Age\"].fillna(0)",
              "desc": "Fill missing values",
              "noRun": "needs pandas installed"
            },
            {
              "code": "df.rename(columns={\"Name\": \"Full name\"})",
              "desc": "Rename a column",
              "noRun": "needs pandas installed"
            },
            {
              "code": "df.to_csv(\"output.csv\", index=False)",
              "desc": "Save the table as a CSV file",
              "noRun": "needs pandas installed"
            }
          ]
        }
      ]
    },
    {
      "id": "matplotlib",
      "title": "Matplotlib data visualization",
      "blurb": "Turn numbers into charts you can show someone.",
      "level": "hard",
      "tutor": [
        "A chart often explains your data faster than a table. Matplotlib is the classic Python charting library. You import pyplot as plt, draw something, then label it so a stranger could understand it.",
        "The pattern is always the same: make the chart (plot, bar, hist, scatter or pie), add labels (title, xlabel, ylabel), then show it or save it. Labels are not optional, they are what makes a chart honest.",
        "Common beginner mistake: calling plt.show() before the chart is finished. Add everything first, show last. Also remember that plt.savefig has to come before plt.show().",
        "These rows are for reading here. Try them in your own Python setup after you install matplotlib."
      ],
      "tables": [
        {
          "rows": [
            {
              "code": "import matplotlib.pyplot as plt",
              "desc": "Import the plotting module",
              "noRun": "needs matplotlib installed"
            },
            {
              "code": "plt.plot([1, 2, 3], [4, 5, 6])",
              "desc": "A line chart",
              "noRun": "needs matplotlib installed"
            },
            {
              "code": "plt.bar([\"A\", \"B\", \"C\"], [4, 5, 6])",
              "desc": "A bar chart",
              "noRun": "needs matplotlib installed"
            },
            {
              "code": "plt.hist([1, 2, 2, 3, 4, 4, 4])",
              "desc": "A histogram: how often values occur",
              "noRun": "needs matplotlib installed"
            },
            {
              "code": "plt.scatter([1, 2, 3], [4, 5, 6])",
              "desc": "A scatter plot of points",
              "noRun": "needs matplotlib installed"
            },
            {
              "code": "plt.pie([30, 40, 30], labels=[\"x\", \"y\", \"z\"])",
              "desc": "A pie chart",
              "noRun": "needs matplotlib installed"
            },
            {
              "code": "plt.title(\"Sales by month\")",
              "desc": "Add a title",
              "noRun": "needs matplotlib installed"
            },
            {
              "code": "plt.xlabel(\"Month\")",
              "desc": "Label the horizontal axis",
              "noRun": "needs matplotlib installed"
            },
            {
              "code": "plt.ylabel(\"Sales\")",
              "desc": "Label the vertical axis",
              "noRun": "needs matplotlib installed"
            },
            {
              "code": "plt.legend([\"2025\", \"2026\"])",
              "desc": "Name each line in a legend",
              "noRun": "needs matplotlib installed"
            },
            {
              "code": "plt.grid(True)",
              "desc": "Show grid lines",
              "noRun": "needs matplotlib installed"
            },
            {
              "code": "plt.figure(figsize=(8, 4))",
              "desc": "Make the chart bigger",
              "noRun": "needs matplotlib installed"
            },
            {
              "code": "fig, ax = plt.subplots()",
              "desc": "Get a figure and an axes to draw on",
              "noRun": "needs matplotlib installed"
            },
            {
              "code": "plt.savefig(\"chart.png\")",
              "desc": "Save the chart as an image",
              "noRun": "needs matplotlib installed"
            },
            {
              "code": "plt.show()",
              "desc": "Open the chart in a window",
              "noRun": "needs matplotlib installed"
            }
          ]
        }
      ]
    }
  ]
};
