import { C, L, Q } from "../lib.mjs";

export default {
  key: "errors-exceptions",
  title: "Errors & Exceptions",
  description: "Read error messages, handle problems with try/except, raise your own and write safer code",
  color: "#7C3AED",
  after: "Object-Oriented Programming",
  nodes: [
    L("Reading an Error Message", [
      ["The last line is the answer", "When Python crashes it prints a traceback: a list of the places the code was running, with the most recent at the bottom. Read it from the bottom up. The very last line names the error type and says what went wrong, and the line above points at the exact code.", `traceback_text = """Traceback (most recent call last):
  File "shop.py", line 7, in <module>
    total = price * quantity
TypeError: can't multiply sequence by non-int of type 'str'"""

lines = traceback_text.split("\\n")
print(lines[-1])            # the error: read this first
print(lines[-2].strip())    # the line of code that failed`, { }],
      ["Meet the usual suspects", "A few error types cause most beginner bugs. Learn their names and you will fix things much faster. Below, try/except is only used to catch each error so we can print its name (you will learn it properly in the next lesson).", `def show(func):\n    try:\n        func()\n    except Exception as e:\n        print(type(e).__name__ + ":", e)\n\nshow(lambda: int("abc"))           # ValueError\nshow(lambda: [1, 2, 3][5])         # IndexError\nshow(lambda: {"a": 1}["b"])        # KeyError\nshow(lambda: "5" + 5)              # TypeError\nshow(lambda: undefined_name)       # NameError\nshow(lambda: 10 / 0)               # ZeroDivisionError\nshow(lambda: "hi".shout())         # AttributeError`],
      ["Three kinds of problems", "A SyntaxError means Python could not even read your code (a missing colon or bracket); it shows up before anything runs. A runtime error (an exception) happens while the program runs. A logic error is the sneakiest: no error message, but the answer is wrong. Exceptions are the kind you can catch and handle.", `# Syntax error: caught when Python reads the code\ntry:\n    compile("if True print(1)", "demo", "exec")\nexcept SyntaxError as e:\n    print("SyntaxError:", e.msg)\n\n# Logic error: runs fine, wrong answer\ndef average(a, b):\n    return a + b / 2      # should be (a + b) / 2\nprint(average(10, 20))    # 20.0, not 15.0`],
    ]),
    L("try, except, else, finally", [
      ["try and except", "Put the risky code in a try block. If an exception happens there, Python jumps to the matching except block instead of crashing. Catch specific error types so you only handle what you expect.", `def to_number(text):\n    try:\n        return int(text)\n    except ValueError:\n        return None\n\nprint(to_number("42"))     # 42\nprint(to_number("forty"))  # None`],
      ["Catching several errors, and getting the message", "Use as to keep the exception object, and a tuple to handle several types the same way. List specific errors before general ones, because the first matching except wins.", `def ratio(a, b):\n    try:\n        return a / b\n    except ZeroDivisionError:\n        return "cannot divide by zero"\n    except (TypeError, ValueError) as err:\n        return f"bad input: {err}"\n\nprint(ratio(6, 3))        # 2.0\nprint(ratio(1, 0))        # cannot divide by zero\nprint(ratio("a", 2))      # bad input: ...`],
      ["else and finally", "else runs only if the try block had no error: it keeps the success path separate. finally always runs, error or not, even if there is a return. Use it for cleanup like closing files or connections.", `def read_age(text):\n    steps = []\n    try:\n        age = int(text)\n    except ValueError:\n        steps.append("except")\n        age = None\n    else:\n        steps.append("else")\n    finally:\n        steps.append("finally")\n    return age, steps\n\nprint(read_age("30"))     # (30, ['else', 'finally'])\nprint(read_age("x"))      # (None, ['except', 'finally'])`],
    ]),
    C({
      title: "Safe Divide",
      description: "Divide two values without ever crashing.",
      instructions: "Write `solution(a, b)` that returns a divided by b rounded to 2 decimal places. If b is zero, return the text \"Cannot divide by zero\". If either value is not a number, return the text \"Numbers only\". Use try/except, not if statements, to detect the problems. Example: solution(10, 4) returns 2.5.",
      starter: "def solution(a, b):\n    # TODO: wrap the division in try/except\n    return None",
      solution: "def solution(a, b):\n    try:\n        return round(a / b, 2)\n    except ZeroDivisionError:\n        return \"Cannot divide by zero\"\n    except TypeError:\n        return \"Numbers only\"",
      hints: ["Put `return round(a / b, 2)` inside try:.", "Add one except for ZeroDivisionError and another for TypeError, each returning its message."],
      tests: [["10, 4", "2.5", "Normal division"], ["1, 0", "Cannot divide by zero", "Zero divisor"], ["'a', 2", "Numbers only", "Text instead of a number"], ["7, 2", "3.5", "Another normal case"], ["0, 5", "0.0", "Zero dividend is fine"], ["9, 3", "3.0", "Exact division"], ["1, 3", "0.33", "Rounds to two decimals"]],
    }),
    Q("Exceptions Quiz", [
      { question: "Which error does int(\"abc\") raise?", options: ["TypeError", "ValueError", "NameError", "SyntaxError"], correct: 1, explanation: "The argument has the right type (a string) but an unusable value, which is exactly what ValueError means.", check: 'try:\n    int("abc")\nexcept Exception as e:\n    print(type(e).__name__)' },
      { question: "Which error does [1, 2, 3][5] raise?", options: ["IndexError", "KeyError", "ValueError", "ZeroDivisionError"], correct: 0, explanation: "A list position that does not exist raises IndexError. (A missing dictionary key raises KeyError.)", check: 'try:\n    [1, 2, 3][5]\nexcept Exception as e:\n    print(type(e).__name__)' },
      { question: "Which error does \"5\" + 5 raise?", options: ["ValueError", "NameError", "KeyError", "TypeError"], correct: 3, explanation: "Python will not add a string and a number: the operation does not fit the types, which is a TypeError.", check: 'try:\n    "5" + 5\nexcept Exception as e:\n    print(type(e).__name__)' },
      { question: "The code below runs. What order do the blocks run in?\ntry:\n    int(\"x\")\nexcept ValueError:\n    ...\nelse:\n    ...\nfinally:\n    ...", options: ["try -> else -> finally", "try -> except -> else -> finally", "try -> finally -> except", "try -> except -> finally"], correct: 3, explanation: "int(\"x\") fails, so except runs. else is skipped because there was an error. finally always runs last.", check: 'order = []\ntry:\n    order.append("try")\n    int("x")\nexcept ValueError:\n    order.append("except")\nelse:\n    order.append("else")\nfinally:\n    order.append("finally")\nprint(" -> ".join(order))' },
      { question: "A program runs without any error message but prints the wrong answer. What kind of problem is it?", options: ["A logic error", "A SyntaxError", "A NameError", "An exception you can catch"], correct: 0, explanation: "A logic error is code that runs fine but does the wrong thing. No exception is raised, so try/except cannot help: you find it by testing and reading the code." },
    ]),
    L("raise and Custom Exceptions", [
      ["Raising your own error", "Sometimes your function knows the input is wrong. Instead of returning a strange value, raise an exception with a clear message. The caller can then decide what to do.", `def set_age(age):\n    if age < 0:\n        raise ValueError("age cannot be negative")\n    return age\n\ntry:\n    set_age(-5)\nexcept ValueError as e:\n    print("Problem:", e)      # Problem: age cannot be negative`],
      ["Make your own exception types", "A custom exception is a small class that inherits from Exception. It gives a problem a precise name so you can catch exactly that problem and nothing else.", `class InsufficientFunds(Exception):\n    pass\n\ndef withdraw(balance, amount):\n    if amount > balance:\n        raise InsufficientFunds(f"need {amount - balance} more")\n    return balance - amount\n\ntry:\n    withdraw(50, 80)\nexcept InsufficientFunds as e:\n    print("Declined:", e)     # Declined: need 30 more`],
      ["Exceptions are a family", "Exception types form a tree: KeyError and IndexError are kinds of LookupError, and almost everything is a kind of Exception. Catching a parent class catches all its children, so put the specific except blocks first.", `print(issubclass(KeyError, LookupError))      # True\nprint(issubclass(ZeroDivisionError, ArithmeticError))   # True\nprint(KeyError.__mro__[:3])\n\ntry:\n    {}["missing"]\nexcept LookupError as e:\n    print("caught a lookup problem:", repr(e))`],
    ]),
    L("When NOT to Catch, assert and Debugging", [
      ["Do not hide bugs", "A bare except: (or catching Exception and doing nothing) swallows every error, including your typos, so the bug stays invisible. Catch only the specific errors you can really handle, and let the rest crash loudly where you can see them.", `# Bad: hides every problem, even a typo in a variable name\ndef risky(data):\n    try:\n        return data["total"] + undefined_name\n    except:\n        return 0\n\nprint(risky({"total": 5}))     # 0 ... but why?!\n\n# Better: handle only what you expect\ndef better(data):\n    try:\n        return data["total"]\n    except KeyError:\n        return 0\nprint(better({}))`],
      ["Ask permission or ask forgiveness", "Python programmers often just try something and handle the error (EAFP: easier to ask forgiveness than permission). The other style checks first (LBYL: look before you leap). Use whichever reads clearer; try/except is the better choice when the check itself is awkward or racy.", `settings = {"theme": "dark"}\n\n# Look before you leap\nif "font" in settings:\n    font = settings["font"]\nelse:\n    font = "mono"\n\n# Easier to ask forgiveness\ntry:\n    font = settings["font"]\nexcept KeyError:\n    font = "mono"\nprint(font, settings.get("font", "mono"))`],
      ["assert and finding bugs", "assert checks something that must be true while your program runs, and raises AssertionError with your message if it is not. It is for catching your own mistakes, not for validating user input. To investigate a bug, print values, read the traceback from the bottom, and use breakpoint() to open Python's debugger.", `def average(numbers):\n    assert len(numbers) > 0, "average needs at least one number"\n    return sum(numbers) / len(numbers)\n\nprint(average([2, 4]))\ntry:\n    average([])\nexcept AssertionError as e:\n    print("assertion failed:", e)\n\n# breakpoint()   # uncomment on your own computer to pause and look around`],
    ]),
    C({
      title: "Validate an Age",
      description: "Turn text into a valid age, or explain what is wrong.",
      instructions: "Write `solution(text)` that returns a tuple. If `text` is a whole number from 0 to 120 (spaces around it are fine) return (\"ok\", age) with age as an int. If it is not a whole number return (\"error\", \"Age must be a whole number\"). If it is a whole number outside 0 to 120 return (\"error\", \"Age must be between 0 and 120\"). Use try/except for the conversion.",
      starter: "def solution(text):\n    # TODO: convert with int() inside try/except, then check the range\n    return None",
      solution: "def solution(text):\n    try:\n        age = int(text)\n    except ValueError:\n        return (\"error\", \"Age must be a whole number\")\n    if age < 0 or age > 120:\n        return (\"error\", \"Age must be between 0 and 120\")\n    return (\"ok\", age)",
      hints: ["int(\" 42 \") works: int() ignores spaces. int(\"abc\") and int(\"\") raise ValueError.", "Do the range check after the try/except, once you know the conversion worked."],
      tests: [['"25"', "('ok', 25)", "A normal age"], ['"abc"', "('error', 'Age must be a whole number')", "Not a number"], ['"-5"', "('error', 'Age must be between 0 and 120')", "Negative"], ['"200"', "('error', 'Age must be between 0 and 120')", "Too large"], ['" 42 "', "('ok', 42)", "Spaces are fine"], ['""', "('error', 'Age must be a whole number')", "Empty text"], ['"0"', "('ok', 0)", "Lower boundary"], ['"120"', "('ok', 120)", "Upper boundary"]],
    }),
    C({
      title: "Sum the Valid Numbers",
      description: "Add up what can be read and count what cannot.",
      instructions: "Write `solution(items)`. `items` is a list of values that should be whole numbers but some are text like \"x\" or even None. Convert each with int(). Return a tuple (total, bad_count): the sum of the items that converted, and how many could not be converted. Example: solution([\"1\", \"2\", \"x\", \"4\"]) returns (7, 1).",
      starter: "def solution(items):\n    # TODO: loop, try int(item), count the failures\n    return None",
      solution: "def solution(items):\n    total = 0\n    bad = 0\n    for item in items:\n        try:\n            total += int(item)\n        except (ValueError, TypeError):\n            bad += 1\n    return (total, bad)",
      hints: ["int(\"x\") raises ValueError, and int(None) raises TypeError. Catch both with except (ValueError, TypeError).", "Keep two counters. Add to total inside try, and add to bad inside except."],
      tests: [['["1", "2", "x", "4"]', "(7, 1)", "One bad item"], ["[]", "(0, 0)", "Empty list"], ['["a", "b"]', "(0, 2)", "Everything is bad"], ['["10", "-3", " 5 "]', "(12, 0)", "Negatives and spaces"], ['[1, "2", None]', "(3, 1)", "Numbers, text and None"], ['["3.5", "4"]', "(4, 1)", "A decimal string is not a whole number"]],
    }),
    C({
      title: "Withdraw with a Custom Error",
      description: "Raise and catch your own exception type.",
      instructions: "Write `solution(balance, amount)`. Inside it, define a custom exception class `InsufficientFunds(Exception)`. Write the withdrawal so that it raises InsufficientFunds when amount is greater than balance, then catch it. Return the new balance when it works, or the text \"Declined: need N more\" (N is how much is missing) when it does not. Example: solution(50, 80) returns \"Declined: need 30 more\".",
      starter: "def solution(balance, amount):\n    # TODO: define class InsufficientFunds(Exception), raise it, and catch it\n    return None",
      solution: "def solution(balance, amount):\n    class InsufficientFunds(Exception):\n        pass\n\n    def withdraw():\n        if amount > balance:\n            raise InsufficientFunds(amount - balance)\n        return balance - amount\n\n    try:\n        return withdraw()\n    except InsufficientFunds as err:\n        return f\"Declined: need {err} more\"",
      hints: ["A custom exception is just: class InsufficientFunds(Exception): pass.", "raise InsufficientFunds(amount - balance) stores the missing amount; str(err) gives it back in the except block."],
      tests: [["50, 80", "Declined: need 30 more", "Not enough money"], ["100, 30", "70", "Enough money"], ["20, 20", "0", "Exactly the balance"], ["0, 5", "Declined: need 5 more", "Empty account"], ["500, 0", "500", "Withdrawing nothing"]],
    }),
    Q("Raising and Handling Quiz", [
      { question: "What does this print?\ntry:\n    assert 1 + 1 == 3, \"math is broken\"\nexcept AssertionError as e:\n    print(e)", options: ["math is broken", "AssertionError", "False", "Nothing"], correct: 0, explanation: "A failed assert raises AssertionError carrying your message. print(e) shows just that message.", check: 'try:\n    assert 1 + 1 == 3, "math is broken"\nexcept AssertionError as e:\n    print(e)' },
      { question: "What does this print?\nclass MyError(Exception):\n    pass\ntry:\n    raise MyError(\"boom\")\nexcept MyError as e:\n    print(e)", options: ["MyError", "boom", "Exception", "It crashes"], correct: 1, explanation: "The custom exception carries the message \"boom\", and except MyError catches it, so print(e) shows boom.", check: 'class MyError(Exception):\n    pass\ntry:\n    raise MyError("boom")\nexcept MyError as e:\n    print(e)' },
      { question: "Why is a bare `except:` that returns a default value usually a bad idea?", options: ["It makes the program slower", "It is a syntax error", "It also hides unrelated bugs such as typos", "It only works with numbers"], correct: 2, explanation: "A bare except catches everything, including mistakes you did not expect. The bug is still there but now silent, which makes it far harder to find." },
      { question: "You write `except Exception:` before `except ValueError:`. What happens to the ValueError block?", options: ["It runs first", "Python raises a SyntaxError", "Both blocks run", "It never runs, because the earlier except already matches"], correct: 3, explanation: "Python uses the first matching except. Exception is the parent of ValueError, so it catches it first. Put specific handlers before general ones." },
      { question: "Which statement about `finally` is true?", options: ["It runs only when no error happened", "It runs only when an error happened", "It runs whether or not there was an error", "It replaces the except block"], correct: 2, explanation: "finally is for cleanup that must always happen, such as closing a file, so it runs in every case." },
    ]),
  ],
};
