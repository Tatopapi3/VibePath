"""Four BEGINNER chests (ids 11-14): the very first lessons a newcomer meets.
11 First Spell (first function), 12 Type Chest (data types), 13 Letter Chest (indexing & slicing),
14 Bug Hunter's Chest (reading errors & debugging)."""
from chests_lib import S, Q, T, upsert

# ---------------------------------------------------------------- 11 first function
c11 = {
  "id": 11, "title": "The First Spell Chest", "concept": "Your first function", "tier": "wood", "level": "beginner",
  "teaser": "A tiny chest humming with a faint glow. Before any treasure, every ninja learns one spell: the function.",
  "tests": [
    T("4 doubled", "4", "8"),
    T("10 doubled", "10", "20"),
    T("zero stays zero", "0", "0"),
    T("a negative number", "-3", "-6"),
  ],
  "python": {
    "lesson": S('''
      **Code** is a list of instructions for the computer. You write it, run it, and the computer follows it one line at a time, from the top.

      The simplest instruction is `print`. It shows something on the screen:

      ```python
      print("Hello!")   # shows: Hello!
      ```

      Anything after a `#` is a **comment**: a note for humans that the computer ignores.

      A **function** is a named recipe you can use again and again. You build one with `def`:

      ```python
      def add_one(number):
          return number + 1
      ```

      - `def` starts the recipe and `add_one` is its name.
      - `number` inside the parentheses is a **parameter**: an ingredient you hand in.
      - The first line ends with `:` and the lines under it are **indented** (4 spaces). That is how Python knows they belong to the function.
      - `return` hands the answer back to whoever asked.

      To use a function, **call** it: write its name and put the ingredient in parentheses.

      ```python
      print(add_one(4))   # shows: 5
      ```

      **print vs return:** `print` only shows something on the screen for a human. `return` gives a value back so other code can use it.

      Every challenge in this game works the same way: **finish the function and return the answer.** The game calls your function with test inputs and checks what you return.
    '''),
    "instructions": "Finish `double_it(number)` so it returns the number multiplied by 2. Use `*` to multiply.",
    "starter": S('''
      def double_it(number):
          # Return the number times 2
          return number
    '''),
    "solution": S('''
      def double_it(number):
          return number * 2
    '''),
    "hints": [
        "`*` multiplies, so `number * 2` is double the number.",
        "Keep the word `return` in front of it: `return number * 2`.",
    ],
    "quiz": [
        Q("What does `return` do inside a function?",
          ["Sends a value back to whoever called the function", "Prints the value on the screen", "Deletes the function", "Repeats the function"],
          0, "`return` hands a value back to the caller. `print` is the one that shows things on the screen."),
        Q("What does this print?",
          ["7", "12", "43", "Error"],
          1, "`triple(4)` returns 4 * 3 = 12, and `print` shows it.",
          code='''
          def triple(n):
              return n * 3

          print(triple(4))
          '''),
        Q("What does this print?",
          ["6", "Error", "2", "add_one(5) is 6"],
          2, "The comment after `#` is ignored. `add_one(1)` returns 1 + 1 = 2.",
          code='''
          def add_one(n):
              return n + 1   # add_one(5) is 6

          print(add_one(1))
          '''),
    ],
  },
  "javascript": {
    "lesson": S('''
      **Code** is a list of instructions for the computer. You write it, run it, and the computer follows it one line at a time, from the top.

      The simplest instruction is `console.log`. It shows something on the screen:

      ```javascript
      console.log("Hello!");   // shows: Hello!
      ```

      Anything after `//` is a **comment**: a note for humans that the computer ignores. Most lines end with a semicolon `;`.

      A **function** is a named recipe you can use again and again. You build one with `function`:

      ```javascript
      function addOne(number) {
        return number + 1;
      }
      ```

      - `function` starts the recipe and `addOne` is its name.
      - `number` inside the parentheses is a **parameter**: an ingredient you hand in.
      - The curly braces `{ }` wrap everything that belongs to the function. (The indentation is just for people to read.)
      - `return` hands the answer back to whoever asked.

      To use a function, **call** it: write its name and put the ingredient in parentheses.

      ```javascript
      console.log(addOne(4));   // shows: 5
      ```

      **console.log vs return:** `console.log` only shows something on the screen for a human. `return` gives a value back so other code can use it.

      Every challenge in this game works the same way: **finish the function and return the answer.** The game calls your function with test inputs and checks what you return.
    '''),
    "instructions": "Finish `doubleIt(number)` so it returns the number multiplied by 2. Use `*` to multiply.",
    "starter": S('''
      function doubleIt(number) {
        // Return the number times 2
        return number;
      }
    '''),
    "solution": S('''
      function doubleIt(number) {
        return number * 2;
      }
    '''),
    "hints": [
        "`*` multiplies, so `number * 2` is double the number.",
        "Keep the word `return` in front of it: `return number * 2;`",
    ],
    "quiz": [
        Q("What does `return` do inside a function?",
          ["Sends a value back to whoever called the function", "Prints the value on the screen", "Deletes the function", "Repeats the function"],
          0, "`return` hands a value back to the caller. `console.log` is the one that shows things on the screen."),
        Q("What does this print?",
          ["7", "12", "43", "Error"],
          1, "`triple(4)` returns 4 * 3 = 12, and `console.log` shows it.",
          code='''
          function triple(n) {
            return n * 3;
          }

          console.log(triple(4));
          '''),
        Q("What does this print?",
          ["6", "Error", "2", "addOne(5) is 6"],
          2, "The comment after `//` is ignored. `addOne(1)` returns 1 + 1 = 2.",
          code='''
          function addOne(n) {
            return n + 1;   // addOne(5) is 6
          }

          console.log(addOne(1));
          '''),
    ],
  },
}

# ---------------------------------------------------------------- 12 data types
c12 = {
  "id": 12, "title": "The Type Chest", "concept": "Data types", "tier": "wood", "level": "beginner",
  "teaser": "Three locks: one marked 5, one marked \"5\" and one marked 5.0. They look alike, but each one opens something different.",
  "tests": [
    T("12 and 30", '"12", "30"', "42"),
    T("5 and 5", '"5", "5"', "10"),
    T("zeros", '"0", "0"', "0"),
    T("a negative", '"100", "-1"', "99"),
  ],
  "python": {
    "lesson": S('''
      Every value in a program has a **type**: what kind of thing it is. The four you will meet first:

      - `int`: whole numbers like `7` or `-3`
      - `float`: numbers with a decimal point like `2.5`
      - `str`: text (a **string**) like `"hello"`
      - `bool`: `True` or `False`

      Ask Python with `type()`:

      ```python
      print(type(5))      # <class 'int'>
      print(type(2.5))    # <class 'float'>
      print(type("hi"))   # <class 'str'>
      print(type(True))   # <class 'bool'>
      ```

      **Quotes turn anything into text.** `5` is a number, but `"5"` is text that happens to look like one. That changes what `+` does:

      ```python
      print(5 + 5)       # 10  (numbers are added)
      print("5" + "5")   # 55  (text is glued together)
      ```

      To switch types, **convert** the value:

      ```python
      print(int("5"))     # 5      text -> whole number
      print(float("2.5")) # 2.5    text -> decimal
      print(str(5))       # 5      number -> text
      ```

      This matters because anything a person types into a form arrives as **text**. Convert it first, then do the math:

      ```python
      total = int("5") + int("5")
      print(total)   # 10
      ```
    '''),
    "instructions": 'Finish `add_texts(a, b)`. Both inputs are whole numbers written as text, like "12" and "30". Return their numeric sum (42, not "1230").',
    "starter": S('''
      def add_texts(a, b):
          # a and b are text like "12". Return the sum as a number.
          return a + b
    '''),
    "solution": S('''
      def add_texts(a, b):
          return int(a) + int(b)
    '''),
    "hints": [
        'Right now `a + b` glues the two texts together. Convert each one to a number first with `int(...)`.',
        "`int(a) + int(b)` adds them as numbers.",
    ],
    "quiz": [
        Q("What does this print?",
          ["10", "55", "5 5", "Error"],
          1, 'Both values are text because of the quotes, so `+` glues them together: "5" + "5" is "55".',
          code='''
          print("5" + "5")
          '''),
        Q('Which expression turns the text "12" into the number 12?',
          ['str("12")', 'int("12")', 'type("12")', '"12" + 0'],
          1, '`int(...)` converts text to a whole number. `str` goes the other way, `type` only reports the type, and `"12" + 0` is an error.'),
        Q("What does this print?",
          ["<class 'int'>", "3.0", "<class 'float'>", "<class 'str'>"],
          2, "A number written with a decimal point is a `float`, even when it ends in .0.",
          code='''
          print(type(3.0))
          '''),
    ],
  },
  "javascript": {
    "lesson": S('''
      Every value in a program has a **type**: what kind of thing it is. The ones you will meet first:

      - `number`: any number, whole like `7` or decimal like `2.5` (JavaScript uses one type for both)
      - `string`: text like `"hello"`
      - `boolean`: `true` or `false`

      Ask JavaScript with `typeof`:

      ```javascript
      console.log(typeof 5);       // number
      console.log(typeof 2.5);     // number
      console.log(typeof "hi");    // string
      console.log(typeof true);    // boolean
      ```

      **Quotes turn anything into text.** `5` is a number, but `"5"` is text that happens to look like one. That changes what `+` does:

      ```javascript
      console.log(5 + 5);       // 10  (numbers are added)
      console.log("5" + "5");   // 55  (text is glued together)
      ```

      To switch types, **convert** the value:

      ```javascript
      console.log(Number("5"));      // 5     text -> number
      console.log(Number("2.5"));    // 2.5
      console.log(parseInt("5"));    // 5     text -> whole number
      console.log(String(5));        // 5     number -> text
      ```

      This matters because anything a person types into a form arrives as **text**. Convert it first, then do the math:

      ```javascript
      const total = Number("5") + Number("5");
      console.log(total);   // 10
      ```
    '''),
    "instructions": 'Finish `addTexts(a, b)`. Both inputs are whole numbers written as text, like "12" and "30". Return their numeric sum (42, not "1230").',
    "starter": S('''
      function addTexts(a, b) {
        // a and b are text like "12". Return the sum as a number.
        return a + b;
      }
    '''),
    "solution": S('''
      function addTexts(a, b) {
        return Number(a) + Number(b);
      }
    '''),
    "hints": [
        "Right now `a + b` glues the two texts together. Convert each one to a number first with `Number(...)`.",
        "`Number(a) + Number(b)` adds them as numbers.",
    ],
    "quiz": [
        Q("What does this print?",
          ["10", "55", "5 5", "Error"],
          1, 'Both values are text because of the quotes, so `+` glues them together: "5" + "5" is "55".',
          code='''
          console.log("5" + "5");
          '''),
        Q('Which expression turns the text "12" into the number 12?',
          ['String("12")', 'Number("12")', 'typeof "12"', '"12" + 0'],
          1, '`Number(...)` converts text to a number. `String` goes the other way, `typeof` only reports the type, and `"12" + 0` glues text to give "120".'),
        Q("What does this print?",
          ["float", "number", "double", "string"],
          1, "JavaScript has one number type for whole numbers and decimals, so `typeof 3.0` is `number`.",
          code='''
          console.log(typeof 3.0);
          '''),
    ],
  },
}

# ---------------------------------------------------------------- 13 characters & slicing
c13 = {
  "id": 13, "title": "The Letter Chest", "concept": "Characters & slicing", "tier": "silver", "level": "beginner",
  "teaser": "A long scroll of letters is wound around this chest. Pull on the right ones and it falls open.",
  "tests": [
    T("a long word", '"treasure"', "TRE..."),
    T("lowercase dragon", '"dragon"', "DRA..."),
    T("shorter than 3 letters", '"ok"', "OK..."),
    T("a single letter", '"a"', "A..."),
  ],
  "python": {
    "lesson": S('''
      A string is a row of **characters** (letters, digits, spaces). Each one has a position number called an **index**, and **counting starts at 0**:

      ```python
      word = "dragon"
      print(len(word))     # 6   (len = how many characters)
      print(word[0])       # d   (the first one is index 0)
      print(word[1])       # r
      print(word[-1])      # n   (a negative index counts from the end)
      ```

      A **slice** takes a piece of the string: `word[start:stop]`. It includes `start` but stops just *before* `stop`:

      ```python
      print(word[0:3])   # dra
      print(word[:3])    # dra   (leave out the start to begin at 0)
      print(word[3:])    # gon   (leave out the stop to go to the end)
      ```

      Slices are forgiving: asking for more letters than exist just gives you what is there, with no error. `"ok"[:3]` is `"ok"`.

      Changing the case is easy too:

      ```python
      print(word.upper())   # DRAGON
      print("HeLLo".lower())   # hello
      ```

      You can chain pieces together with `+`:

      ```python
      print(word[0].upper() + word[1:])   # Dragon
      ```
    '''),
    "instructions": 'Finish `preview(word)`. Return the first 3 letters of the word in UPPERCASE followed by three dots, like "TRE..." for "treasure". Short words just use what they have ("ok" gives "OK...").',
    "starter": S('''
      def preview(word):
          # Take the first 3 letters, make them uppercase, then add "..."
          return word
    '''),
    "solution": S('''
      def preview(word):
          return word[:3].upper() + "..."
    '''),
    "hints": [
        "A slice like `word[:3]` gives the first 3 letters, and it is fine if the word is shorter.",
        'Chain it: `word[:3].upper() + "..."`.',
    ],
    "quiz": [
        Q("What does this print?",
          ["n", "i", "j", "a"],
          1, 'Counting starts at 0: "n" is index 0, so index 1 is "i".',
          code='''
          word = "ninja"
          print(word[1])
          '''),
        Q("What does this print?",
          ["rea", "eas", "easu", "reas"],
          1, 'The letters are t(0) r(1) e(2) a(3) s(4) u(5). A slice [2:5] starts at index 2 and stops before 5, so it gives "eas".',
          code='''
          print("treasure"[2:5])
          '''),
        Q("Which one gives the LAST character of `word`?",
          ["word[last]", "word[len(word)]", "word[-1]", "word[0]"],
          2, "A negative index counts from the end, so `word[-1]` is the last character. `word[len(word)]` is one past the end and is an error."),
    ],
  },
  "javascript": {
    "lesson": S('''
      A string is a row of **characters** (letters, digits, spaces). Each one has a position number called an **index**, and **counting starts at 0**:

      ```javascript
      const word = "dragon";
      console.log(word.length);              // 6   (how many characters)
      console.log(word[0]);                  // d   (the first one is index 0)
      console.log(word[1]);                  // r
      console.log(word[word.length - 1]);    // n   (the last one)
      ```

      A **slice** takes a piece of the string: `word.slice(start, stop)`. It includes `start` but stops just *before* `stop`:

      ```javascript
      console.log(word.slice(0, 3));   // dra
      console.log(word.slice(3));      // gon   (leave out the stop to go to the end)
      ```

      Slices are forgiving: asking for more letters than exist just gives you what is there, with no error. `"ok".slice(0, 3)` is `"ok"`.

      Changing the case is easy too:

      ```javascript
      console.log(word.toUpperCase());       // DRAGON
      console.log("HeLLo".toLowerCase());    // hello
      ```

      You can chain pieces together with `+`:

      ```javascript
      console.log(word[0].toUpperCase() + word.slice(1));   // Dragon
      ```
    '''),
    "instructions": 'Finish `preview(word)`. Return the first 3 letters of the word in UPPERCASE followed by three dots, like "TRE..." for "treasure". Short words just use what they have ("ok" gives "OK...").',
    "starter": S('''
      function preview(word) {
        // Take the first 3 letters, make them uppercase, then add "..."
        return word;
      }
    '''),
    "solution": S('''
      function preview(word) {
        return word.slice(0, 3).toUpperCase() + "...";
      }
    '''),
    "hints": [
        "`word.slice(0, 3)` gives the first 3 letters, and it is fine if the word is shorter.",
        'Chain it: `word.slice(0, 3).toUpperCase() + "..."`.',
    ],
    "quiz": [
        Q("What does this print?",
          ["n", "i", "j", "a"],
          1, 'Counting starts at 0: "n" is index 0, so index 1 is "i".',
          code='''
          const word = "ninja";
          console.log(word[1]);
          '''),
        Q("What does this print?",
          ["rea", "eas", "easu", "reas"],
          1, 'The letters are t(0) r(1) e(2) a(3) s(4) u(5). `slice(2, 5)` starts at index 2 and stops before 5, so it gives "eas".',
          code='''
          console.log("treasure".slice(2, 5));
          '''),
        Q("Which one gives the LAST character of `word`?",
          ["word[word.length]", "word[word.length - 1]", "word[-1]", "word.last()"],
          1, "The last index is length - 1, because counting starts at 0. `word[-1]` does not count from the end in JavaScript (it gives undefined), and `word[word.length]` is one past the end."),
    ],
  },
}

# ---------------------------------------------------------------- 14 reading errors & debugging
c14 = {
  "id": 14, "title": "The Bug Hunter's Chest", "concept": "Reading errors & debugging", "tier": "silver", "level": "beginner",
  "teaser": "Something has been nibbling at this chest. Tiny bugs everywhere, and only a sharp-eyed hunter can find them.",
  "tests": [
    T("a kid (8)", "8", "5"),
    T("just under 12", "11", "5"),
    T("exactly 12", "12", "12"),
    T("an adult (30)", "30", "12"),
    T("exactly 65", "65", "8"),
    T("a senior (80)", "80", "8"),
  ],
  "python": {
    "lesson": S('''
      Every programmer writes bugs, all the time. What makes someone good is how they **hunt** them.

      **Step 1: read the error message.** When Python crashes it tells you what went wrong and where. Look at the **last line** first, then the **line number**:

      ```
      Traceback (most recent call last):
        File "main.py", line 4, in <module>
      NameError: name 'scroe' is not defined
      ```

      That says: line 4, you used a name Python has never heard of. Look at it closely: `scroe` is a **typo** for `score`.

      **Four classic beginner bugs:**

      1. **Typo.** A misspelled name gives a `NameError`. Check every letter.
      2. **Wrong operator or off-by-one.** `age > 18` is false when `age` is exactly 18. If 18 should count, you need `age >= 18`. Always test the edges!
      3. **`=` vs `==`.** One `=` *stores* a value (`age = 18`). Two `==` *compare* (`age == 18`). Writing `if age = 18:` is a `SyntaxError`.
      4. **Forgetting `return`.** Without it the function gives back `None`:

      ```python
      def add(a, b):
          total = a + b   # computed... but never returned
      ```

      **A tiny debugging routine:**

      1. Read the error: last line, then line number.
      2. Compare what you **expected** with what you **got**.
      3. Change ONE thing, then run again.
      4. Repeat until every test passes.
    '''),
    "instructions": "The ticket machine is broken. `ticket_price(age)` should return 5 for kids under 12, 8 for seniors aged 65 and older, and 12 for everyone else. The code runs, but it has two bugs. Find and fix them.",
    "starter": S('''
      def ticket_price(age):
          # Kids under 12 pay 5, seniors (65 and older) pay 8, everyone else pays 12
          if age < 12:
              price = 5
          elif age > 65:
              price = 8
          else:
              price = 12
          return prcie
    '''),
    "solution": S('''
      def ticket_price(age):
          if age < 12:
              price = 5
          elif age >= 65:
              price = 8
          else:
              price = 12
          return price
    '''),
    "hints": [
        "Read the error: Python says a name is not defined. Compare the name in the `return` line with the variable you made above.",
        "After that, check the edge: should an age of exactly 65 get the senior price? Then `>` is wrong, you need `>=`.",
    ],
    "quiz": [
        Q("Python says `NameError: name 'scroe' is not defined` on line 4. What most likely happened?",
          ["Python is broken", "A typo in a name", "The function returned too much", "Line 4 is too long"],
          1, "A `NameError` means Python met a name it does not know. `scroe` is almost certainly a typo for `score`."),
        Q("What does this print?",
          ["5", "None", "Error", "0"],
          1, "`total` is calculated but never returned, so the function gives back `None`.",
          code='''
          def add(a, b):
              total = a + b

          print(add(2, 3))
          '''),
        Q("What does this print?",
          ["adult", "18", "minor", "Error"],
          2, "`18 > 18` is false, so the `else` branch runs. If 18 should count as an adult, use `>=`.",
          code='''
          age = 18
          if age > 18:
              print("adult")
          else:
              print("minor")
          '''),
    ],
  },
  "javascript": {
    "lesson": S('''
      Every programmer writes bugs, all the time. What makes someone good is how they **hunt** them.

      **Step 1: read the error message.** When JavaScript crashes it tells you what went wrong and where. Look at the **message** first, then the **line number**:

      ```
      ReferenceError: scroe is not defined
          at main.js:4
      ```

      That says: line 4, you used a name JavaScript has never heard of. Look at it closely: `scroe` is a **typo** for `score`.

      **Four classic beginner bugs:**

      1. **Typo.** A misspelled name gives a `ReferenceError`. Check every letter.
      2. **Wrong operator or off-by-one.** `age > 18` is false when `age` is exactly 18. If 18 should count, you need `age >= 18`. Always test the edges!
      3. **`=` vs `===`.** One `=` *stores* a value (`age = 18`). Three `===` *compare* (`age === 18`). Writing `if (age = 18)` does not compare: it silently overwrites `age`, and the check is always true!
      4. **Forgetting `return`.** Without it the function gives back `undefined`:

      ```javascript
      function add(a, b) {
        const total = a + b;   // computed... but never returned
      }
      ```

      **A tiny debugging routine:**

      1. Read the error: the message, then the line number.
      2. Compare what you **expected** with what you **got**.
      3. Change ONE thing, then run again.
      4. Repeat until every test passes.
    '''),
    "instructions": "The ticket machine is broken. `ticketPrice(age)` should return 5 for kids under 12, 8 for seniors aged 65 and older, and 12 for everyone else. The code runs, but it has two bugs. Find and fix them.",
    "starter": S('''
      function ticketPrice(age) {
        // Kids under 12 pay 5, seniors (65 and older) pay 8, everyone else pays 12
        let price;
        if (age < 12) {
          price = 5;
        } else if (age > 65) {
          price = 8;
        } else {
          price = 12;
        }
        return prcie;
      }
    '''),
    "solution": S('''
      function ticketPrice(age) {
        let price;
        if (age < 12) {
          price = 5;
        } else if (age >= 65) {
          price = 8;
        } else {
          price = 12;
        }
        return price;
      }
    '''),
    "hints": [
        "Read the error: JavaScript says a name is not defined. Compare the name in the `return` line with the variable you made above.",
        "After that, check the edge: should an age of exactly 65 get the senior price? Then `>` is wrong, you need `>=`.",
    ],
    "quiz": [
        Q("JavaScript says `ReferenceError: scroe is not defined` on line 4. What most likely happened?",
          ["JavaScript is broken", "A typo in a name", "The function returned too much", "Line 4 is too long"],
          1, "A `ReferenceError` means JavaScript met a name it does not know. `scroe` is almost certainly a typo for `score`."),
        Q("What does this print?",
          ["5", "undefined", "null", "Error"],
          1, "`total` is calculated but never returned, so the function gives back `undefined`.",
          code='''
          function add(a, b) {
            const total = a + b;
          }

          console.log(add(2, 3));
          '''),
        Q("What does this print?",
          ["adult", "18", "minor", "Error"],
          2, "`18 > 18` is false, so the `else` branch runs. If 18 should count as an adult, use `>=`.",
          code='''
          const age = 18;
          if (age > 18) {
            console.log("adult");
          } else {
            console.log("minor");
          }
          '''),
    ],
  },
}


def apply(chests):
    upsert(chests, [c11, c12, c13, c14])
