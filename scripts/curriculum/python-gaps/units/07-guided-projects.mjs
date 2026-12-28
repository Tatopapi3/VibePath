import { C, L, Q } from "../lib.mjs";

// Receipt expectations are built with plain padding in JavaScript, independent of the Python solution.
const money = (n) => "$" + n.toFixed(2).padStart(8);
const line = (label, n) => label.padEnd(12) + money(n);
const receipt = (items, subtotal, tax, total) => [...items.map(([name, price]) => line(name, price)), "-".repeat(21), line("Subtotal", subtotal), line("Tax (8%)", tax), line("Total", total)].join("\n");

export default {
  key: "guided-projects",
  title: "Guided Mini Projects",
  description: "Nine small projects, each broken into steps: receipts, a magic 8-ball, banners, inventory, contacts, a bank and a text adventure",
  color: "#B45309",
  after: "Projects & Real-World Use",
  nodes: [
    L("Project 1: Receipt Printer", [
      ["Plan it in small steps", "Every program is easier when you cut it into steps you can test one at a time. For a receipt: (1) format one line, (2) print every item, (3) add up the subtotal, (4) work out the tax, (5) print the total. Do step 1 and check it before moving on.", `items = [("Tea", 3.5), ("Cake", 12.25)]\n\ndef money(amount):\n    return f"\${amount:>8.2f}"\n\ndef line(label, amount):\n    return f"{label:<12}{money(amount)}"\n\nprint(line("Tea", 3.5))\nprint(line("Cake", 12.25))`],
      ["Build it piece by piece", "Steps 2 and 3 use a loop (or join) and sum(). Notice that the finished receipt is a single string: lines joined by newline characters. Your challenge finishes steps 4 and 5 and puts everything together.", `items = [("Tea", 3.5), ("Cake", 12.25)]\nlines = [f"{name:<12}\${price:>8.2f}" for name, price in items]\nsubtotal = sum(price for name, price in items)\nlines.append("-" * 21)\nlines.append(f"{'Subtotal':<12}\${subtotal:>8.2f}")\nprint("\\n".join(lines))\n# still to do: the 8% tax and the total`],
    ]),
    C({
      title: "Receipt Printer",
      description: "Print a complete receipt with subtotal, tax and total.",
      instructions: "Write `solution(items)` where items is a list of (name, price) pairs. Return the receipt as one string with lines joined by \"\\n\": one line per item, then a line of 21 dashes, then Subtotal, Tax (8%) and Total lines. Every line is the label left-aligned in 12 characters followed by $ and the amount right-aligned in 8 characters with two decimals. Tax is 8% of the subtotal rounded to 2 decimals, and Total is subtotal plus tax rounded to 2 decimals.",
      starter: "def solution(items):\n    # TODO: item lines, a dashed line, then Subtotal, Tax (8%) and Total\n    return None",
      solution: "def solution(items):\n    def line(label, amount):\n        return f\"{label:<12}${amount:>8.2f}\"\n    subtotal = sum(price for name, price in items)\n    tax = round(subtotal * 0.08, 2)\n    total = round(subtotal + tax, 2)\n    lines = [line(name, price) for name, price in items]\n    lines.append(\"-\" * 21)\n    lines.append(line(\"Subtotal\", subtotal))\n    lines.append(line(\"Tax (8%)\", tax))\n    lines.append(line(\"Total\", total))\n    return \"\\n\".join(lines)",
      hints: ["Write a small helper line(label, amount) and reuse it for every row.", "Work out subtotal, then tax = round(subtotal * 0.08, 2), then total = round(subtotal + tax, 2), and join all the lines with \"\\n\"."],
      tests: [
        ['[("Tea", 3.5), ("Cake", 12.25)]', receipt([["Tea", 3.5], ["Cake", 12.25]], 15.75, 1.26, 17.01), "Two items"],
        ["[]", receipt([], 0, 0, 0), "Nothing bought"],
        ['[("Sofa", 100.0)]', receipt([["Sofa", 100]], 100, 8, 108), "One expensive item"],
        ['[("Pen", 1.25), ("Pen", 1.25), ("Ink", 2.5)]', receipt([["Pen", 1.25], ["Pen", 1.25], ["Ink", 2.5]], 5, 0.4, 5.4), "Repeated item names"],
        ['[("Lamp", 19.99)]', receipt([["Lamp", 19.99]], 19.99, 1.6, 21.59), "Tax needs rounding"],
      ],
    }),
    L("Project 2: Magic 8-Ball", [
      ["Plan it in small steps", "A Magic 8-Ball needs: a list of answers, a way to pick one, and a few rules about the question. In real life you would pick with random.choice. To make the project testable here, the \"roll\" is passed in, and the answer is ANSWERS[roll % len(ANSWERS)].", `import random\n\nANSWERS = ["It is certain.", "Ask again later.", "Don't count on it.", "Yes, definitely."]\n\n# On your own computer:\nrandom.seed(1)\nprint(random.choice(ANSWERS))\n\n# In the testable version, the roll is a parameter:\nroll = 6\nprint(ANSWERS[roll % len(ANSWERS)])   # remainder keeps the index in range`],
      ["Add the rules", "Good programs check their input first. Here: an empty question gets a friendly nudge, and text that does not end with a question mark is not a question. Order the checks from most specific to least, then fall through to the answer.", `def respond(question, roll):\n    question = question.strip()\n    if not question:\n        return "Ask a question first!"\n    if not question.endswith("?"):\n        return "That is not a question."\n    return "...pick an answer from the list..."\n\nprint(respond("", 3))\nprint(respond("Hello", 3))\nprint(respond("Will it rain?", 3))`],
    ]),
    C({
      title: "Magic 8-Ball",
      description: "Answer questions with a list, a remainder and a few rules.",
      instructions: "Write `solution(question, roll)`. Use this list in this order: [\"It is certain.\", \"Ask again later.\", \"Don't count on it.\", \"Yes, definitely.\", \"Very doubtful.\", \"Signs point to yes.\", \"Cannot predict now.\", \"Outlook not so good.\"]. Ignore spaces at both ends of the question. If the question is empty return \"Ask a question first!\". If it does not end with ? return \"That is not a question.\". Otherwise return the answer at position roll % 8.",
      starter: "def solution(question, roll):\n    answers = [\n        \"It is certain.\", \"Ask again later.\", \"Don't count on it.\", \"Yes, definitely.\",\n        \"Very doubtful.\", \"Signs point to yes.\", \"Cannot predict now.\", \"Outlook not so good.\",\n    ]\n    # TODO: strip the question, check the two rules, then pick an answer\n    return None",
      solution: "def solution(question, roll):\n    answers = [\n        \"It is certain.\", \"Ask again later.\", \"Don't count on it.\", \"Yes, definitely.\",\n        \"Very doubtful.\", \"Signs point to yes.\", \"Cannot predict now.\", \"Outlook not so good.\",\n    ]\n    question = question.strip()\n    if not question:\n        return \"Ask a question first!\"\n    if not question.endswith(\"?\"):\n        return \"That is not a question.\"\n    return answers[roll % len(answers)]",
      hints: ["question.strip() removes spaces at both ends. An empty string is falsy, so `if not question:` catches it.", "roll % len(answers) always gives a valid index, even for big rolls."],
      tests: [['"Will I win?", 0', "It is certain.", "First answer"], ['"Will I win?", 11', "Yes, definitely.", "Big roll wraps around (11 % 8 = 3)"], ['"", 4', "Ask a question first!", "Empty question"], ['"   ", 1', "Ask a question first!", "Only spaces"], ['"Is it Friday", 2', "That is not a question.", "No question mark"], ['"Really?", 7', "Outlook not so good.", "Last answer"], ['"  Really?  ", 5', "Signs point to yes.", "Spaces around a real question"]],
    }),
    L("Project 3: ASCII Banner", [
      ["Plan it in small steps", "A banner is three lines: a top border, the text with a character on each side, and a bottom border. The only maths is the width: the text length plus 4 (one border character and one space on each side). String multiplication builds the borders.", `text = "HI"\nchar = "*"\nwidth = len(text) + 4\nprint(char * width)\nprint(f"{char} {text} {char}")\nprint(char * width)`],
      ["Return it, do not print it", "Real functions return a value so other code can use it. Build the three lines, join them with \"\\n\", and return the string. Printing is the caller's job.", `def banner(text, char):\n    width = len(text) + 4\n    top = char * width\n    middle = f"{char} {text} {char}"\n    return "\\n".join([top, middle, top])\n\nresult = banner("Python", "#")\nprint(result)\nprint(len(result.split("\\n")))     # 3 lines`],
    ]),
    C({
      title: "ASCII Banner",
      description: "Frame a piece of text in a border of one character.",
      instructions: "Write `solution(text, char)` that returns a three-line banner as a single string with lines joined by \"\\n\". The first and last lines are `char` repeated (len(text) + 4) times. The middle line is char, a space, the text, a space, then char. Example: solution(\"HI\", \"*\") returns the three lines ******, * HI *, ******.",
      starter: "def solution(text, char):\n    # TODO: build the border, the middle line, and join them with \"\\n\"\n    return None",
      solution: "def solution(text, char):\n    border = char * (len(text) + 4)\n    return \"\\n\".join([border, f\"{char} {text} {char}\", border])",
      hints: ["The border width is len(text) + 4.", "Join the three lines with \"\\n\".join([...])."],
      tests: [['"HI", "*"', "******\n* HI *\n******", "Short text"], ['"Python", "#"', "##########\n# Python #\n##########", "Different border character"], ['"", "-"', "----\n-  -\n----", "Empty text"], ['"A", "="', "=====\n= A =\n=====", "A single letter"], ['"Hello World", "+"', "+++++++++++++++\n+ Hello World +\n+++++++++++++++", "Text with a space"]],
    }),
    L("Project 4: Tip Splitter", [
      ["Plan it in small steps", "Splitting a bill needs: the bill, a tip percentage and the number of people. Steps: add the tip to the bill, divide by the people, round to cents. Then think about what could go wrong: zero people would divide by zero.", `bill = 60\ntip_percent = 20\npeople = 4\ntotal = bill * (1 + tip_percent / 100)\nprint(total)            # 72.0\nprint(total / people)   # 18.0`],
      ["Guard the edges", "Handle the bad input before the maths, and format the result so it looks like money. Writing the guard first makes the rest of the function simple.", `def split(bill, tip_percent, people):\n    if people < 1:\n        return "Need at least 1 person"\n    share = bill * (1 + tip_percent / 100) / people\n    return f"\${share:.2f} each"\n\nprint(split(60, 20, 4))\nprint(split(80, 10, 0))`],
    ]),
    C({
      title: "Tip Splitter",
      description: "Share a bill with tip evenly between people.",
      instructions: "Write `solution(bill, tip_percent, people)`. If people is less than 1, return \"Need at least 1 person\". Otherwise add the tip percentage to the bill, divide by the number of people, and return the share formatted like \"$18.00 each\" (a dollar sign and exactly two decimals). Example: solution(60, 20, 4) returns \"$18.00 each\".",
      starter: "def solution(bill, tip_percent, people):\n    # TODO: guard against people < 1, then do the maths\n    return None",
      solution: "def solution(bill, tip_percent, people):\n    if people < 1:\n        return \"Need at least 1 person\"\n    share = bill * (1 + tip_percent / 100) / people\n    return f\"${share:.2f} each\"",
      hints: ["Check people < 1 first and return the message straight away.", "share = bill * (1 + tip_percent / 100) / people, then format with :.2f."],
      tests: [["60, 20, 4", "$18.00 each", "Even split"], ["100, 15, 3", "$38.33 each", "Rounds to cents"], ["45.5, 0, 2", "$22.75 each", "No tip"], ["80, 10, 0", "Need at least 1 person", "Nobody to share with"], ["0, 20, 3", "$0.00 each", "Free meal"], ["19.99, 18, 1", "$23.59 each", "One person pays it all"]],
    }),
    L("Project 5: Shirt Store Inventory", [
      ["Plan it in small steps", "An inventory is a dictionary from item to count. To fill an order you must check the stock first, then subtract. Orders that cannot be filled should be remembered so the shop can report them. Sketch the three outcomes: enough stock, not enough, and an item the shop never stocked.", `stock = {"S": 2, "M": 5}\nsize, qty = "M", 3\nprint(stock.get(size, 0) >= qty)    # True: we can fill it\nstock[size] -= qty\nprint(stock)                        # {'S': 2, 'M': 2}\nprint(stock.get("XL", 0) >= 1)      # False: never stocked`],
      ["Loop over the orders", "Process orders in order, because an earlier order uses stock a later one needs. Keep a list for the rejected orders and return both the updated stock and that list. dict.get(key, 0) gives a safe zero for unknown sizes.", `stock = {"S": 2, "M": 5}\nrejected = []\nfor size, qty in [("S", 1), ("M", 6)]:\n    if stock.get(size, 0) >= qty:\n        stock[size] -= qty\n    else:\n        rejected.append((size, qty))\nprint(stock, rejected)`],
    ]),
    C({
      title: "Shirt Store Inventory",
      description: "Fill orders from stock and report what could not be filled.",
      instructions: "Write `solution(stock, orders)`. `stock` is a dictionary of size to count, and `orders` is a list of (size, quantity) pairs processed in order. If there is enough stock for an order, subtract it. Otherwise (not enough, or the size is not in the stock) leave the stock alone and add the order to a rejected list. Return a tuple (stock, rejected). Example: solution({'S': 2}, [('S', 1), ('S', 5)]) returns ({'S': 1}, [('S', 5)]).",
      starter: "def solution(stock, orders):\n    # TODO: loop over orders, check stock.get(size, 0), update or reject\n    return None",
      solution: "def solution(stock, orders):\n    rejected = []\n    for size, qty in orders:\n        if stock.get(size, 0) >= qty:\n            stock[size] -= qty\n        else:\n            rejected.append((size, qty))\n    return (stock, rejected)",
      hints: ["stock.get(size, 0) is 0 for a size that was never stocked, so the same check covers both rejection reasons.", "Return (stock, rejected) after the loop. The dictionary was changed in place."],
      tests: [["{'S': 2, 'M': 5}, [('S', 1), ('M', 6), ('L', 1)]", "({'S': 1, 'M': 5}, [('M', 6), ('L', 1)])", "Mixed outcomes"], ["{'S': 2}, []", "({'S': 2}, [])", "No orders"], ["{'S': 2}, [('S', 2), ('S', 1)]", "({'S': 0}, [('S', 1)])", "Earlier orders use the stock"], ["{}, [('M', 1)]", "({}, [('M', 1)])", "Empty shop"], ["{'M': 3}, [('M', 1), ('M', 1), ('M', 1)]", "({'M': 0}, [])", "Exactly enough"]],
    }),
    L("Project 6: Contacts Book", [
      ["Plan it in small steps", "A contacts book stores names and numbers, so a dictionary is the natural choice. It supports a few commands: add, find, remove and list. Parsing each text command into a verb and arguments is the heart of the project: split the line and look at the first word.", `command = "add Ana 555-0101"\nparts = command.split()\nverb, args = parts[0], parts[1:]\nprint(verb, args)       # add ['Ana', '555-0101']\n\nbook = {}\nbook[args[0]] = args[1]\nprint(book)`],
      ["One function per command", "Keep the logic tidy by giving each command its own small function, and have one function that reads a line and calls the right one. A new command later is one new function, not a bigger tangle.", `book = {}\n\ndef add(name, number):\n    book[name] = number\n    return f"Added {name}"\n\ndef find(name):\n    return book.get(name, "Not found")\n\nprint(add("Ana", "555-0101"))\nprint(find("Ana"))\nprint(find("Bo"))`],
    ]),
    C({
      title: "Contacts Book",
      description: "Run a list of text commands against a phone book.",
      instructions: "Write `solution(commands)`. `commands` is a list of text commands, and you return a list with one output per command. The commands are: \"add NAME NUMBER\" returns \"Added NAME\" (or \"Updated NAME\" if the name already exists), \"find NAME\" returns the number or \"Not found\", \"remove NAME\" returns \"Removed NAME\" or \"Not found\", and \"list\" returns all names sorted and joined with \", \" (or \"Empty\" if there are none). The book starts empty.",
      starter: "def solution(commands):\n    book = {}\n    results = []\n    # TODO: split each command and handle add, find, remove, list\n    return results",
      solution: "def solution(commands):\n    book = {}\n    results = []\n    for command in commands:\n        parts = command.split()\n        verb = parts[0]\n        if verb == \"add\":\n            name, number = parts[1], parts[2]\n            results.append((\"Updated \" if name in book else \"Added \") + name)\n            book[name] = number\n        elif verb == \"find\":\n            results.append(book.get(parts[1], \"Not found\"))\n        elif verb == \"remove\":\n            if parts[1] in book:\n                del book[parts[1]]\n                results.append(\"Removed \" + parts[1])\n            else:\n                results.append(\"Not found\")\n        elif verb == \"list\":\n            results.append(\", \".join(sorted(book)) if book else \"Empty\")\n    return results",
      hints: ["command.split() gives you the verb as parts[0] and the arguments after it.", "Check `name in book` before adding to decide between \"Added\" and \"Updated\"."],
      tests: [['["add Ana 555-1", "find Ana", "find Bo"]', "['Added Ana', '555-1', 'Not found']", "Add and find"], ['["list"]', "['Empty']", "Empty book"], ['["add Bo 2", "add Al 1", "list"]', "['Added Bo', 'Added Al', 'Al, Bo']", "Names are sorted"], ['["add Ana 1", "add Ana 2", "find Ana"]', "['Added Ana', 'Updated Ana', '2']", "Adding again updates"], ['["add Cy 3", "remove Cy", "remove Cy", "list"]', "['Added Cy', 'Removed Cy', 'Not found', 'Empty']", "Remove twice"]],
    }),
    L("Project 7: Word Counter", [
      ["Plan it in small steps", "A word counter turns text into data. Steps: lowercase the text, pull out the words (ignoring punctuation), then measure. A regular expression such as [a-z']+ finds words, and Python's len, set and max (with key=len) do the measuring.", `import re\n\ntext = "The cat and the hat. The END!"\nwords = re.findall(r"[a-z']+", text.lower())\nprint(words)                 # ['the', 'cat', 'and', 'the', 'hat', 'the', 'end']\nprint(len(words))            # 7 words\nprint(len(set(words)))       # 5 different words`],
      ["Find the longest", "max(words, key=len) returns the longest word, and when two words tie it returns the first one it saw. Handle the empty text on purpose: max of nothing is an error.", `import re\n\ndef longest(text):\n    words = re.findall(r"[a-z']+", text.lower())\n    if not words:\n        return ""\n    return max(words, key=len)\n\nprint(longest("A tiny elephant sat"))   # elephant\nprint(longest("cat dog"))               # cat  (first of the ties)\nprint(repr(longest("...")))`],
    ]),
    C({
      title: "Word Counter",
      description: "Measure a piece of text.",
      instructions: "Write `solution(text)` that returns a tuple (word_count, unique_count, longest_word). A word is a run of letters and apostrophes, and capitalisation is ignored (everything lowercase). unique_count is the number of different words. longest_word is the longest word; on a tie return the first one. For text with no words return (0, 0, \"\"). Example: solution(\"The cat and the hat\") returns (5, 4, \"the\").",
      starter: "def solution(text):\n    # TODO: find the words, then count, unique count and longest\n    return None",
      solution: "import re\n\ndef solution(text):\n    words = re.findall(r\"[a-z']+\", text.lower())\n    if not words:\n        return (0, 0, \"\")\n    return (len(words), len(set(words)), max(words, key=len))",
      hints: ["re.findall(r\"[a-z']+\", text.lower()) gives the list of words. len(set(words)) counts the different ones.", "max(words, key=len) picks the longest and keeps the first on ties. Handle an empty list before calling it."],
      tests: [['"The cat and the hat"', "(5, 4, 'the')", "Repeated words, first of the ties"], ['""', "(0, 0, '')", "No text"], ['"A tiny elephant sat."', "(4, 4, 'elephant')", "Clear longest word"], ['"Go go GO!"', "(3, 1, 'go')", "Same word in different cases"], ['"... ??? ..."', "(0, 0, '')", "Only punctuation"], ['"Don\'t stop"', "(2, 2, \"don't\")", "Apostrophes belong to the word"]],
    }),
    L("Project 8: Simple Bank", [
      ["Plan it in small steps", "A bank account has one piece of state (the balance) and rules about changing it: you cannot deposit or withdraw zero or less, and you cannot withdraw more than you have. Put the state and the rules in a class, and make rule breaks raise exceptions.", `class Account:\n    def __init__(self, balance=0):\n        self.balance = balance\n\n    def deposit(self, amount):\n        if amount <= 0:\n            raise ValueError("amount must be positive")\n        self.balance += amount\n\nacct = Account(100)\nacct.deposit(50)\nprint(acct.balance)     # 150`],
      ["Let the caller decide what to do", "The account raises an error when a rule is broken, and the code using the account catches it and decides: show a message, count a declined payment, or try again. That keeps the rules in one place and the reactions in another.", `class InsufficientFunds(Exception):\n    pass\n\nclass Account:\n    def __init__(self, balance=0):\n        self.balance = balance\n    def withdraw(self, amount):\n        if amount > self.balance:\n            raise InsufficientFunds("not enough money")\n        self.balance -= amount\n\nacct = Account(20)\ntry:\n    acct.withdraw(50)\nexcept InsufficientFunds as err:\n    print("Declined:", err)\nprint(acct.balance)`],
    ]),
    C({
      title: "Simple Bank",
      description: "Replay a list of transactions against an account with rules.",
      instructions: "Write `solution(start, operations)`. Inside it create an `Account` class that holds a balance and raises an exception for broken rules. `operations` is a list of (kind, amount) pairs where kind is \"deposit\" or \"withdraw\". Rules: the amount must be greater than 0, and a withdrawal cannot be larger than the balance. A broken rule must not change the balance, and the operation counts as declined. Return a tuple (final_balance, declined_count). Example: solution(100, [(\"withdraw\", 30), (\"withdraw\", 500)]) returns (70, 1).",
      starter: "def solution(start, operations):\n    # TODO: define class Account, raise errors for broken rules,\n    # catch them in the loop and count the declined operations\n    return None",
      solution: "def solution(start, operations):\n    class Account:\n        def __init__(self, balance):\n            self.balance = balance\n\n        def deposit(self, amount):\n            if amount <= 0:\n                raise ValueError(\"amount must be positive\")\n            self.balance += amount\n\n        def withdraw(self, amount):\n            if amount <= 0:\n                raise ValueError(\"amount must be positive\")\n            if amount > self.balance:\n                raise ValueError(\"insufficient funds\")\n            self.balance -= amount\n\n    account = Account(start)\n    declined = 0\n    for kind, amount in operations:\n        try:\n            if kind == \"deposit\":\n                account.deposit(amount)\n            else:\n                account.withdraw(amount)\n        except ValueError:\n            declined += 1\n    return (account.balance, declined)",
      hints: ["Raise ValueError inside deposit and withdraw when a rule is broken, before changing the balance.", "In the loop, wrap the call in try/except ValueError and add 1 to a declined counter."],
      tests: [['100, [("withdraw", 30), ("withdraw", 500)]', "(70, 1)", "One declined withdrawal"], ["50, []", "(50, 0)", "No operations"], ['0, [("deposit", 25), ("deposit", 0), ("deposit", -5)]', "(25, 2)", "Deposits must be positive"], ['10, [("withdraw", 10), ("withdraw", 1)]', "(0, 1)", "Cannot go below zero"], ['20, [("deposit", 5), ("withdraw", 25)]', "(0, 0)", "Withdraw exactly the balance"]],
    }),
    L("Project 9: Text Adventure", [
      ["Plan it in small steps", "A text adventure is a state machine: at any moment you are in one room (the state), and each command may move you to another. A dictionary of dictionaries describes the whole map: for every room, which directions lead where. The program's only variable is the current room.", `rooms = {\n    "hall": {"north": "kitchen", "east": "library"},\n    "kitchen": {"south": "hall"},\n}\ncurrent = "hall"\nprint(rooms[current])                       # directions from the hall\nprint(rooms[current].get("up", "no way"))   # an unknown direction\ncurrent = rooms[current]["north"]\nprint(current)                              # kitchen`],
      ["Handle moves that go nowhere", "If a direction is not in the current room's exits, you simply stay where you are. Count only the moves that actually worked: that count is a simple score for the game.", `rooms = {"hall": {"north": "kitchen"}, "kitchen": {"south": "hall"}}\ncurrent, moved = "hall", 0\nfor direction in ["north", "west", "south"]:\n    exits = rooms[current]\n    if direction in exits:\n        current = exits[direction]\n        moved += 1\nprint(current, moved)    # hall 2`],
    ]),
    C({
      title: "Text Adventure",
      description: "Walk through a small map and report where you end up.",
      instructions: "Write `solution(moves)`. The map is: hall has north -> kitchen and east -> library; kitchen has south -> hall; library has west -> hall and up -> tower; tower has down -> library. You start in the hall. `moves` is a list of directions. For each one, move if that room has that exit, otherwise stay where you are. Return a tuple (final_room, successful_moves). Example: solution([\"north\", \"west\", \"south\"]) returns (\"hall\", 2).",
      starter: "def solution(moves):\n    rooms = {\n        \"hall\": {\"north\": \"kitchen\", \"east\": \"library\"},\n        \"kitchen\": {\"south\": \"hall\"},\n        \"library\": {\"west\": \"hall\", \"up\": \"tower\"},\n        \"tower\": {\"down\": \"library\"},\n    }\n    # TODO: track the current room and count the moves that worked\n    return None",
      solution: "def solution(moves):\n    rooms = {\n        \"hall\": {\"north\": \"kitchen\", \"east\": \"library\"},\n        \"kitchen\": {\"south\": \"hall\"},\n        \"library\": {\"west\": \"hall\", \"up\": \"tower\"},\n        \"tower\": {\"down\": \"library\"},\n    }\n    current = \"hall\"\n    moved = 0\n    for direction in moves:\n        exits = rooms[current]\n        if direction in exits:\n            current = exits[direction]\n            moved += 1\n    return (current, moved)",
      hints: ["Keep `current = \"hall\"` and look up rooms[current] each time to get the exits.", "Only change room and add to the counter when the direction is in the exits."],
      tests: [['["north", "west", "south"]', "('hall', 2)", "A blocked move in the middle"], ["[]", "('hall', 0)", "No moves"], ['["east", "up"]', "('tower', 2)", "Climb to the tower"], ['["up", "down", "south"]', "('hall', 0)", "Nothing works from the hall"], ['["east", "up", "down", "west", "north"]', "('kitchen', 5)", "A long tour"], ['["north", "north", "north"]', "('kitchen', 1)", "Repeated blocked moves"]],
    }),
    Q("Projects Checkpoint", [
      { question: "What is the best first step when you start a new program?", options: ["Write all the code at once", "Cut it into small steps and build and test one at a time", "Search for a finished copy", "Add comments to every line"], correct: 1, explanation: "Small steps that you can check as you go make bugs easy to find, because only the newest piece can be the problem." },
      { question: "Why does the Magic 8-Ball exercise take the roll as a parameter instead of calling random.choice inside?", options: ["Random numbers are not allowed in functions", "random does not exist in Python", "A function with a fixed input and output can be tested with exact answers", "It makes the program shorter"], correct: 2, explanation: "Randomness makes results change from run to run. Passing the random number in lets you test the logic with exact expected answers." },
      { question: "What does this print?\nstock = {\"M\": 5}\nprint(stock.get(\"XL\", 0) >= 1)", options: ["True", "KeyError", "None", "False"], correct: 3, explanation: "get returns the default 0 for a missing key, so the comparison 0 >= 1 is False and no error is raised.", check: 'stock = {"M": 5}\nprint(stock.get("XL", 0) >= 1)' },
      { question: "In the text adventure, what is the \"state\" of the program?", options: ["The current room", "The list of moves", "The print statements", "The dictionary of rooms, which never changes"], correct: 0, explanation: "The state is the thing that changes as the program runs: which room you are in. The map stays fixed." },
      { question: "In the bank project, why does the Account class raise exceptions instead of printing messages?", options: ["Exceptions are faster", "Printing is not allowed in classes", "Python requires it", "The code that uses the account can decide how to react, such as counting a declined payment"], correct: 3, explanation: "Raising keeps the rules in one place and lets each caller choose its own reaction: show a message, retry, or count a failure." },
    ]),
  ],
};
