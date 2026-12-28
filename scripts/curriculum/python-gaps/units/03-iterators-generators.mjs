import { C, L, Q } from "../lib.mjs";

export default {
  key: "iterators-generators",
  title: "Iterators & Generators",
  description: "How for loops really work, plus enumerate, zip, yield and itertools",
  color: "#2563EB",
  after: "Functions, Level 2",
  nodes: [
    L("Iterables and Iterators", [
      ["What a for loop really does", "A for loop asks an iterable (a list, string, dict, range...) for an iterator, then keeps asking that iterator for the next item until it runs out. You can do the same steps by hand with iter() and next().", `numbers = [10, 20, 30]\nit = iter(numbers)        # get an iterator\nprint(next(it))           # 10\nprint(next(it))           # 20\nprint(next(it))           # 30\nprint(next(it, "done"))   # done (a default instead of an error)`],
      ["An iterator is used up once", "A list can be looped over again and again, because every loop gets a fresh iterator. An iterator itself remembers where it is, so once you have gone through it, it is empty.", `it = iter([1, 2, 3])\nprint(list(it))    # [1, 2, 3]\nprint(list(it))    # []  (already used up)\n\nnums = [1, 2, 3]\nprint(sum(nums), sum(nums))   # 6 6  (a list can be reused)`],
      ["Things you can loop over", "Strings, lists, tuples, sets, dictionaries, ranges and files are all iterable. Looping over a dict gives its keys; use .items() for key and value together. Many functions (list, sum, max, sorted, join) accept any iterable.", `for ch in "hey":\n    print(ch, end=" ")\nprint()\nprices = {"tea": 3, "cake": 5}\nfor key in prices:\n    print(key)\nfor key, value in prices.items():\n    print(key, value)\nprint(max("python"), sorted({3, 1, 2}), list(range(3)))`],
    ]),
    L("enumerate, zip and Friends", [
      ["enumerate: the item and its position", "When you need both the item and its index, do not manage a counter yourself. enumerate gives you (index, item) pairs, and start= lets you count from 1.", `fruits = ["apple", "pear", "fig"]\nfor i, fruit in enumerate(fruits):\n    print(i, fruit)\nfor number, fruit in enumerate(fruits, start=1):\n    print(f"{number}. {fruit}")`],
      ["zip: walk two lists together", "zip pairs up items from several iterables and stops at the shortest one. It is perfect for combining a list of names with a list of scores, or for building a dictionary.", `names = ["Ana", "Bo", "Cy"]\nscores = [9, 7]\nfor name, score in zip(names, scores):\n    print(name, score)           # Cy is dropped: scores ran out\nprint(dict(zip(["a", "b"], [1, 2])))   # {'a': 1, 'b': 2}\nprint(list(zip(*[(1, "x"), (2, "y")])))   # unzip: [(1, 2), ('x', 'y')]`],
      ["Handy helpers", "reversed walks backwards, sorted returns a new sorted list, any asks if at least one item is truthy, and all asks if every item is. They all work on any iterable.", `scores = [72, 95, 88]\nprint(list(reversed(scores)))\nprint(sorted(scores, reverse=True))\nprint(any(s >= 90 for s in scores))   # True\nprint(all(s >= 80 for s in scores))   # False\nprint(min(scores), max(scores), sum(scores))`],
    ]),
    C({
      title: "Pair Up",
      description: "Combine two lists into a dictionary.",
      instructions: "Write `solution(names, values)` that returns a dictionary mapping each name to the value in the same position. If the lists have different lengths, only pair up as many as the shorter list has. Example: solution([\"a\", \"b\"], [1, 2]) returns {\"a\": 1, \"b\": 2}.",
      starter: "def solution(names, values):\n    # TODO: zip the two lists together\n    return None",
      solution: "def solution(names, values):\n    return dict(zip(names, values))",
      hints: ["zip(names, values) walks both lists at the same time and stops at the shorter one.", "dict() can turn a zip of pairs straight into a dictionary."],
      tests: [['["a", "b"], [1, 2]', "{'a': 1, 'b': 2}", "Equal lengths"], ['["a", "b", "c"], [1, 2]', "{'a': 1, 'b': 2}", "More names than values"], ["[], []", "{}", "Both empty"], ['["x"], [9, 8]', "{'x': 9}", "More values than names"], ['["p", "q"], [0, 0]', "{'p': 0, 'q': 0}", "Zero values are kept"]],
    }),
    Q("Iterators Quiz", [
      { question: "What does this print?\nprint(list(enumerate([\"a\", \"b\"], start=1)))", options: ["[(0, 'a'), (1, 'b')]", "[(1, 'a'), (2, 'b')]", "[('a', 1), ('b', 2)]", "[1, 2]"], correct: 1, explanation: "enumerate yields (index, item) pairs. start=1 makes the counting begin at 1.", check: 'print(list(enumerate(["a", "b"], start=1)))' },
      { question: "What does this print?\nprint(list(zip([1, 2, 3], [\"a\", \"b\"])))", options: ["[(1, 'a'), (2, 'b'), (3, None)]", "It raises an error", "[(1, 'a'), (2, 'b')]", "[1, 'a', 2, 'b']"], correct: 2, explanation: "zip stops as soon as the shortest iterable runs out, so the 3 is dropped.", check: 'print(list(zip([1, 2, 3], ["a", "b"])))' },
      { question: "What does this print?\nit = iter([1, 2, 3])\nlist(it)\nprint(list(it))", options: ["[1, 2, 3]", "[]", "[1]", "It raises an error"], correct: 1, explanation: "The first list(it) used the iterator up. A second pass finds nothing left, so you get an empty list.", check: 'it = iter([1, 2, 3])\nlist(it)\nprint(list(it))' },
      { question: "Which of these is an iterator (it has __next__), not only an iterable?", options: ["[1, 2]", "(1, 2)", "range(3)", "iter([1, 2])"], correct: 3, explanation: "Lists, tuples and ranges are iterable: you can ask them for an iterator. iter([1, 2]) IS an iterator and remembers its position.", check: 'for name, obj in [("[1, 2]", [1, 2]), ("(1, 2)", (1, 2)), ("range(3)", range(3)), ("iter([1, 2])", iter([1, 2]))]:\n    if hasattr(obj, "__next__"):\n        print(name)' },
      { question: "What does this print?\nprint(dict(zip(\"ab\", [1, 2])))", options: ["{'a': 1, 'b': 2}", "{'a': 'b'}", "[('a', 1), ('b', 2)]", "{1: 'a', 2: 'b'}"], correct: 0, explanation: "A string is iterable, so zip pairs 'a' with 1 and 'b' with 2, and dict() turns the pairs into a dictionary.", check: 'print(dict(zip("ab", [1, 2])))' },
    ]),
    L("Generators with yield", [
      ["yield: hand back a value and pause", "A function with yield inside is a generator function. Calling it does not run the body yet: it returns a generator, which is an iterator. Each time you ask for the next value, the function runs until the next yield, hands that value over, and freezes with all its variables intact.", `def count_up(limit):\n    n = 1\n    while n <= limit:\n        yield n\n        n += 1\n\ngen = count_up(3)\nprint(next(gen))      # 1\nprint(next(gen))      # 2\nprint(list(gen))      # [3]  (what is left)\nfor n in count_up(3):\n    print(n)`],
      ["Why generators are great", "A generator makes values one at a time, only when asked. It never builds the whole list in memory, so it can handle a million items, a huge file or even an endless sequence.", `def squares():\n    n = 1\n    while True:          # endless!\n        yield n * n\n        n += 1\n\ngen = squares()\nfirst_five = [next(gen) for _ in range(5)]\nprint(first_five)        # [1, 4, 9, 16, 25]`],
      ["return vs yield", "return ends a function and gives back one answer. yield gives back many answers over time and lets the function continue where it left off. A return inside a generator simply stops it.", `def evens_up_to(n):\n    for i in range(n + 1):\n        if i % 2 == 0:\n            yield i\n\nprint(list(evens_up_to(10)))     # [0, 2, 4, 6, 8, 10]\nprint(sum(evens_up_to(10)))      # 30`],
    ]),
    L("Generator Expressions and itertools", [
      ["Generator expressions", "Write a comprehension with parentheses instead of brackets and you get a generator expression: same shape, but lazy. It is ideal inside sum(), max() and any().", `total = sum(x * x for x in range(1, 5))\nprint(total)                      # 30\nsquares = (x * x for x in range(3))\nprint(squares)                    # <generator object ...>\nprint(list(squares))              # [0, 1, 4]\nprint(any(len(w) > 5 for w in ["hi", "python"]))`],
      ["itertools: a toolbox for loops", "The itertools module builds complex iteration out of simple pieces. islice takes a slice of any iterator, count counts forever, chain joins iterables, and product and combinations build all the pairings you need.", `from itertools import islice, count, chain, product, combinations\n\nprint(list(islice(count(5), 3)))             # [5, 6, 7]\nprint(list(chain([1, 2], "ab")))             # [1, 2, 'a', 'b']\nprint(list(product("AB", [1, 2])))           # all pairs\nprint(list(combinations([1, 2, 3], 2)))      # [(1, 2), (1, 3), (2, 3)]`],
      ["Pick the right tool", "Use a list when you need the whole collection again and again, and a generator when you only walk through it once or the data is large. A good habit: write a comprehension first, and switch to a generator when memory or speed matters.", `import sys\nbig_list = [n for n in range(100000)]\nbig_gen = (n for n in range(100000))\nprint(sys.getsizeof(big_list) > sys.getsizeof(big_gen))   # True\nprint(sum(big_gen))`],
    ]),
    C({
      title: "Fibonacci Generator",
      description: "Use a generator to produce the first n Fibonacci numbers.",
      instructions: "Write `solution(n)` that returns a list of the first n Fibonacci numbers (0, 1, 1, 2, 3, 5, 8, ...). Write an inner generator function with yield, then collect the first n values. Example: solution(6) returns [0, 1, 1, 2, 3, 5]. For n = 0 return an empty list.",
      starter: "def solution(n):\n    # TODO: write a generator that yields Fibonacci numbers forever,\n    # then take the first n values\n    return None",
      solution: "def solution(n):\n    def fib():\n        a, b = 0, 1\n        while True:\n            yield a\n            a, b = b, a + b\n    gen = fib()\n    return [next(gen) for _ in range(n)]",
      hints: ["Keep two variables, a and b, start them at 0 and 1, yield a, then update both with a, b = b, a + b.", "An endless generator is fine because you only ask for n values: [next(gen) for _ in range(n)]."],
      tests: [["6", "[0, 1, 1, 2, 3, 5]", "First six"], ["0", "[]", "Zero numbers"], ["1", "[0]", "Only the first"], ["2", "[0, 1]", "Two numbers"], ["12", "[0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89]", "A longer run"]],
    }),
    C({
      title: "Split Into Chunks",
      description: "Break a sequence into batches of a fixed size.",
      instructions: "Write `solution(items, size)` that splits a list (or string) into consecutive pieces of at most `size` items and returns them as a list. The last piece may be shorter. Example: solution([1, 2, 3, 4, 5], 2) returns [[1, 2], [3, 4], [5]], and solution(\"abcdef\", 4) returns [\"abcd\", \"ef\"].",
      starter: "def solution(items, size):\n    # TODO: step through the items `size` at a time\n    return None",
      solution: "def solution(items, size):\n    return [items[i:i + size] for i in range(0, len(items), size)]",
      hints: ["range(0, len(items), size) counts 0, size, 2*size, ... which are the start of each chunk.", "Slice with items[i:i + size]. Slicing past the end is safe in Python."],
      tests: [["[1, 2, 3, 4, 5], 2", "[[1, 2], [3, 4], [5]]", "Uneven last chunk"], ["[], 3", "[]", "Nothing to split"], ["[1, 2, 3], 3", "[[1, 2, 3]]", "Exactly one chunk"], ["[1, 2, 3], 5", "[[1, 2, 3]]", "Chunk bigger than the list"], ["'abcdef', 4", "['abcd', 'ef']", "Works on strings"], ["[1, 2, 3, 4], 1", "[[1], [2], [3], [4]]", "One item per chunk"]],
    }),
    Q("Generators Quiz", [
      { question: "What does this print?\ndef g():\n    yield 1\n    yield 2\nprint(list(g()))", options: ["1", "[2]", "[1, 2]", "<generator object g>"], correct: 2, explanation: "list() runs the generator to the end and collects every yielded value: [1, 2].", check: 'def g():\n    yield 1\n    yield 2\nprint(list(g()))' },
      { question: "What happens when you call a generator function like g()?", options: ["It runs the whole body immediately", "It returns a generator object, and the body runs as values are requested", "It returns None", "It raises an error until you call next()"], correct: 1, explanation: "Calling a generator function only creates the generator. The code inside runs piece by piece each time a value is requested." },
      { question: "What does this print?\nprint(sum(x * x for x in range(4)))", options: ["6", "14", "30", "9"], correct: 1, explanation: "The squares of 0, 1, 2 and 3 are 0, 1, 4 and 9, which add up to 14.", check: 'print(sum(x * x for x in range(4)))' },
      { question: "What does this print?\nfrom itertools import islice, count\nprint(list(islice(count(5), 3)))", options: ["[5, 6, 7]", "[6, 7, 8]", "[0, 1, 2]", "It never finishes"], correct: 0, explanation: "count(5) counts 5, 6, 7, ... forever, and islice takes only the first 3 values, so the loop ends.", check: 'from itertools import islice, count\nprint(list(islice(count(5), 3)))' },
      { question: "Why might you use a generator instead of a list for a million values?", options: ["Generators are always faster", "Generators can be indexed like lists", "A list cannot hold a million values", "It makes the values one at a time instead of storing them all in memory"], correct: 3, explanation: "A generator keeps only its current state, so memory use stays small no matter how many values it will produce." },
    ]),
  ],
};
