#!/usr/bin/env python3
"""Chests 15-19: two medium chests (nested records, tallies) and three hard ones (classes, recursion, sorting).
Medium chests carry 4 quiz questions, hard chests 5. Every solution/quiz snippet is executed by chests_lib.verify."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from chests_lib import S, Q, T, upsert

# ------------------------------------------------------------------ 15 nested records (medium)
PLAYERS = '[{"name": "Kai", "team": "red", "stats": {"score": 5}}, {"name": "Mia", "team": "blue", "stats": {"score": 9}}, {"name": "Rex", "team": "red", "stats": {"score": 7}}]'

nested = {
  "id": 15, "title": "The Nested Chest", "concept": "Lists of dictionaries / objects", "tier": "silver", "level": "medium",
  "teaser": "A chest packed with smaller chests. Real data is a list of records, and each record holds more data inside.",
  "tests": [
    T("red team", PLAYERS + ', "red"', "12"),
    T("blue team", PLAYERS + ', "blue"', "9"),
    T("a team with nobody on it", PLAYERS + ', "green"', "0"),
    T("no players at all", '[], "red"', "0"),
  ],
  "python": {
    "lesson": S('''
      Real data is rarely one number. It is usually a **list of records**, where each record is a dictionary, and a record can hold another dictionary inside it:

      ```python
      players = [
          {"name": "Kai", "team": "red", "stats": {"score": 5}},
          {"name": "Mia", "team": "blue", "stats": {"score": 9}},
      ]
      players[1]["name"]            # "Mia"
      players[1]["stats"]["score"]  # 9  (read one layer at a time)
      ```

      To work with the whole list, **loop over the records** and read what you need from each one. Add an `if` to filter, and a running total to aggregate:

      ```python
      total = 0
      for p in players:
          if p["team"] == "red":
              total += p["stats"]["score"]
      ```

      Read each `[...]` left to right: `p` is a record, `p["stats"]` is a smaller dictionary, and `["score"]` is the number inside it.
    '''),
    "instructions": 'Finish `team_total(players, team)`. Each player is a dictionary with a "team" and a nested "stats" dictionary holding a "score". Return the total score of every player on the given team (0 if nobody is on it).',
    "starter": S('''
      def team_total(players, team):
          total = 0
          # loop over players; if a player's team matches, add p["stats"]["score"]
          return total
    '''),
    "solution": S('''
      def team_total(players, team):
          total = 0
          for p in players:
              if p["team"] == team:
                  total += p["stats"]["score"]
          return total
    '''),
    "hints": ['Use `for p in players:` and compare `p["team"]` with `team`.', 'The score is two layers down: `p["stats"]["score"]`.'],
    "quiz": [
      Q("What does this print?", ["10", "9", "11", "Error"], 0,
        "`players[1]` is Mia's record. `+= 1` changes the score stored inside it from 9 to 10.",
        code='''
        players = [{"name": "Kai", "score": 5}, {"name": "Mia", "score": 9}]
        players[1]["score"] += 1
        print(players[1]["score"])
        '''),
      Q("What does this print?", ["6", "10", "4", "Error"], 0,
        "`team` holds the same dictionary twice, not two copies. Lowering `hp` through `team[0]` also changes `team[1]`.",
        code='''
        a = {"hp": 10}
        team = [a, a]
        team[0]["hp"] -= 4
        print(team[1]["hp"])
        '''),
      Q("What does this print?", ["13", "16", "8", "5"], 0,
        "Only records heavier than 4 are added: the sword (5) and the shield (8). The bow (3) is skipped.",
        code='''
        items = [{"n": "sword", "w": 5}, {"n": "shield", "w": 8}, {"n": "bow", "w": 3}]
        total = 0
        for it in items:
            if it["w"] > 4:
                total += it["w"]
        print(total)
        '''),
      Q('Given `team = [{"name": "Kai", "hp": 5}, {"name": "Mia", "hp": 8}]`, which expression reads Mia\'s hp?',
        ['team[1]["hp"]', 'team["Mia"]["hp"]', 'team["hp"][1]', 'team[2]["hp"]'], 0,
        "A list is indexed by position (Mia is at index 1, since counting starts at 0). Then the record is indexed by key."),
    ],
  },
  "javascript": {
    "lesson": S('''
      Real data is rarely one number. It is usually an **array of records**, where each record is an object, and a record can hold another object inside it:

      ```javascript
      const players = [
        { name: "Kai", team: "red", stats: { score: 5 } },
        { name: "Mia", team: "blue", stats: { score: 9 } },
      ];
      players[1].name;          // "Mia"
      players[1].stats.score;   // 9  (read one layer at a time)
      ```

      To work with the whole array, **loop over the records** and read what you need from each one. Add an `if` to filter, and a running total to aggregate:

      ```javascript
      let total = 0;
      for (const p of players) {
        if (p.team === "red") {
          total += p.stats.score;
        }
      }
      ```

      Read each `.` left to right: `p` is a record, `p.stats` is a smaller object, and `.score` is the number inside it.
    '''),
    "instructions": 'Finish `teamTotal(players, team)`. Each player is an object with a "team" and a nested "stats" object holding a "score". Return the total score of every player on the given team (0 if nobody is on it).',
    "starter": S('''
      function teamTotal(players, team) {
        let total = 0;
        // loop over players; if a player's team matches, add p.stats.score
        return total;
      }
    '''),
    "solution": S('''
      function teamTotal(players, team) {
        let total = 0;
        for (const p of players) {
          if (p.team === team) {
            total += p.stats.score;
          }
        }
        return total;
      }
    '''),
    "hints": ['Use `for (const p of players)` and compare `p.team` with `team`.', 'The score is two layers down: `p.stats.score`.'],
    "quiz": [
      Q("What does this print?", ["10", "9", "11", "NaN"], 0,
        "`players[1]` is Mia's record. `+= 1` changes the score stored inside it from 9 to 10.",
        code='''
        const players = [{ name: "Kai", score: 5 }, { name: "Mia", score: 9 }];
        players[1].score += 1;
        console.log(players[1].score);
        '''),
      Q("What does this print?", ["6", "10", "4", "undefined"], 0,
        "`team` holds the same object twice, not two copies. Lowering `hp` through `team[0]` also changes `team[1]`.",
        code='''
        const a = { hp: 10 };
        const team = [a, a];
        team[0].hp -= 4;
        console.log(team[1].hp);
        '''),
      Q("What does this print?", ["13", "16", "8", "5"], 0,
        "Only records heavier than 4 are added: the sword (5) and the shield (8). The bow (3) is skipped.",
        code='''
        const items = [{ n: "sword", w: 5 }, { n: "shield", w: 8 }, { n: "bow", w: 3 }];
        let total = 0;
        for (const it of items) {
          if (it.w > 4) {
            total += it.w;
          }
        }
        console.log(total);
        '''),
      Q('Given `team = [{ name: "Kai", hp: 5 }, { name: "Mia", hp: 8 }]`, which expression reads Mia\'s hp?',
        ['team[1].hp', 'team.Mia.hp', 'team.hp[1]', 'team[2].hp'], 0,
        "An array is indexed by position (Mia is at index 1, since counting starts at 0). Then the object is read with a dot."),
    ],
  },
}

# ------------------------------------------------------------------ 16 tallies (medium)
tally = {
  "id": 16, "title": "The Tally Chest", "concept": "Counting with dictionaries", "tier": "gold", "level": "medium",
  "teaser": "A chest covered in chalk marks. Counting how often things appear is one of the most useful tricks in programming.",
  "tests": [
    T("banana", '"banana"', "a"),
    T("spaces are ignored", '"hello world"', "l"),
    T("a tie goes to the earlier letter", '"abab"', "a"),
    T("capitals count too", '"Noon"', "n"),
    T("no letters at all", '"  "', "none"),
  ],
  "python": {
    "lesson": S('''
      A dictionary is perfect for **counting**: make the thing you count the key, and the number of times you saw it the value.

      ```python
      counts = {}
      for ch in "banana":
          if ch in counts:
              counts[ch] += 1
          else:
              counts[ch] = 1
      # {"b": 1, "a": 3, "n": 2}
      ```

      The `if`/`else` has a famous shortcut. `counts.get(ch, 0)` gives the current count, or `0` if the key is new:

      ```python
      counts[ch] = counts.get(ch, 0) + 1
      ```

      To find the **winner**, loop over the keys and remember the best one so far. Loop in `sorted(counts)` order and use a strict `>` so that on a tie the letter that comes first in the alphabet keeps the title.
    '''),
    "instructions": 'Finish `most_common_letter(text)`. Ignore spaces, treat capitals as lowercase, and return the letter that appears most often. If two letters tie, return the one that comes first in the alphabet. If the text has no letters, return "none".',
    "starter": S('''
      def most_common_letter(text):
          counts = {}
          # 1. count each letter of text.lower() (skip spaces)
          # 2. loop over sorted(counts) and keep the letter with the highest count
          return "none"
    '''),
    "solution": S('''
      def most_common_letter(text):
          counts = {}
          for ch in text.lower():
              if ch != " ":
                  counts[ch] = counts.get(ch, 0) + 1
          best = "none"
          best_count = 0
          for ch in sorted(counts):
              if counts[ch] > best_count:
                  best = ch
                  best_count = counts[ch]
          return best
    '''),
    "hints": ['Count with `counts[ch] = counts.get(ch, 0) + 1`.', 'Loop over `sorted(counts)` and only replace the best letter when `counts[ch] > best_count`.'],
    "quiz": [
      Q("What does this print?", ["2", "1", "3", "5"], 0,
        "The loop visits h, e, l, l, o. The letter `l` is seen twice, so its count ends at 2.",
        code='''
        counts = {}
        for ch in "hello":
            counts[ch] = counts.get(ch, 0) + 1
        print(counts["l"])
        '''),
      Q("What does this print?", ["2", "4", "3", "1"], 0,
        "A dictionary has one key per distinct word. \"go\" and \"stop\" are the only keys, even though \"go\" was counted three times.",
        code='''
        words = ["go", "stop", "go", "go"]
        seen = {}
        for w in words:
            seen[w] = seen.get(w, 0) + 1
        print(len(seen))
        '''),
      Q("What does this print?", ["6", "5", "1", "7"], 0,
        "\"y\" is not a key yet, so the `else` branch sets it to 5. The line after the `if` then adds 1, giving 6.",
        code='''
        counts = {"x": 1}
        if "y" in counts:
            counts["y"] += 1
        else:
            counts["y"] = 5
        counts["y"] += 1
        print(counts["y"])
        '''),
      Q('In Python, what happens when `counts = {}` and you run `counts["z"] += 1`?',
        ["KeyError: there is no \"z\" to add to yet", "counts[\"z\"] becomes 1", "counts[\"z\"] becomes 0", "Nothing happens"], 0,
        "`+=` first reads the current value, and reading a missing key raises a KeyError. That is why we use `.get(key, 0)` or check `in` first."),
    ],
  },
  "javascript": {
    "lesson": S('''
      An object is perfect for **counting**: make the thing you count the key, and the number of times you saw it the value.

      ```javascript
      const counts = {};
      for (const ch of "banana") {
        if (ch in counts) {
          counts[ch] += 1;
        } else {
          counts[ch] = 1;
        }
      }
      // { b: 1, a: 3, n: 2 }
      ```

      The `if`/`else` has a famous shortcut. `counts[ch] ?? 0` gives the current count, or `0` if the key is new:

      ```javascript
      counts[ch] = (counts[ch] ?? 0) + 1;
      ```

      To find the **winner**, loop over the keys and remember the best one so far. Loop over `Object.keys(counts).sort()` and use a strict `>` so that on a tie the letter that comes first in the alphabet keeps the title.
    '''),
    "instructions": 'Finish `mostCommonLetter(text)`. Ignore spaces, treat capitals as lowercase, and return the letter that appears most often. If two letters tie, return the one that comes first in the alphabet. If the text has no letters, return "none".',
    "starter": S('''
      function mostCommonLetter(text) {
        const counts = {};
        // 1. count each letter of text.toLowerCase() (skip spaces)
        // 2. loop over Object.keys(counts).sort() and keep the letter with the highest count
        return "none";
      }
    '''),
    "solution": S('''
      function mostCommonLetter(text) {
        const counts = {};
        for (const ch of text.toLowerCase()) {
          if (ch !== " ") {
            counts[ch] = (counts[ch] ?? 0) + 1;
          }
        }
        let best = "none";
        let bestCount = 0;
        for (const ch of Object.keys(counts).sort()) {
          if (counts[ch] > bestCount) {
            best = ch;
            bestCount = counts[ch];
          }
        }
        return best;
      }
    '''),
    "hints": ['Count with `counts[ch] = (counts[ch] ?? 0) + 1`.', 'Loop over `Object.keys(counts).sort()` and only replace the best letter when `counts[ch] > bestCount`.'],
    "quiz": [
      Q("What does this print?", ["2", "1", "3", "5"], 0,
        "The loop visits h, e, l, l, o. The letter `l` is seen twice, so its count ends at 2.",
        code='''
        const counts = {};
        for (const ch of "hello") {
          counts[ch] = (counts[ch] ?? 0) + 1;
        }
        console.log(counts.l);
        '''),
      Q("What does this print?", ["2", "4", "3", "1"], 0,
        "An object has one key per distinct word. \"go\" and \"stop\" are the only keys, even though \"go\" was counted three times.",
        code='''
        const words = ["go", "stop", "go", "go"];
        const seen = {};
        for (const w of words) {
          seen[w] = (seen[w] ?? 0) + 1;
        }
        console.log(Object.keys(seen).length);
        '''),
      Q("What does this print?", ["6", "5", "1", "7"], 0,
        "\"y\" is not a key yet, so the `else` branch sets it to 5. The line after the `if` then adds 1, giving 6.",
        code='''
        const counts = { x: 1 };
        if ("y" in counts) {
          counts.y += 1;
        } else {
          counts.y = 5;
        }
        counts.y += 1;
        console.log(counts.y);
        '''),
      Q("What does this print?", ["NaN", "1", "undefined", "It throws an error"], 0,
        "Unlike Python, JavaScript does not complain about a missing key. It gives `undefined`, and `undefined + 1` is `NaN`. That silent bug is why we write `?? 0`.",
        code='''
        const counts = { a: 1 };
        console.log(counts.z + 1);
        '''),
    ],
  },
}

# ------------------------------------------------------------------ 17 classes (hard)
classes = {
  "id": 17, "title": "The Class Chest", "concept": "Classes & objects", "tier": "gold", "level": "hard",
  "teaser": "A blueprint chest. Instead of one hero, you design what every hero is, then build as many as you like.",
  "tests": [
    T("Kai takes two hits", '[5, 3], []', "12/20"),
    T("Mia is hit then healed", '[], [8]', "20/17"),
    T("hp never drops below 0, healing never passes the max", '[30], [30]', "0/5"),
    T("nobody is hit", '[], []', "20/20"),
    T("many hits", '[10, 10], [4, 4, 4]', "0/13"),
  ],
  "python": {
    "lesson": S('''
      A **class** is a blueprint. An **object** is one thing built from it. Each object keeps its **own** data in **attributes**, and its **methods** are the actions it can do.

      ```python
      class Hero:
          def __init__(self, name, hp):
              self.name = name       # attributes live on self
              self.hp = hp

          def shout(self):
              return self.name + " has " + str(self.hp) + " hp"

      kai = Hero("Kai", 20)    # builds an object, runs __init__
      mia = Hero("Mia", 12)
      kai.shout()              # "Kai has 20 hp"
      ```

      `self` means **the object the method was called on**. In `kai.shout()`, `self` is `kai`, so Kai and Mia never mix up their hp. A method changes its object with `self.hp = ...` (use `return` only if you also want to hand a value back).

      Python lets the function above the class use it, because the class only has to exist by the time the function runs.
    '''),
    "instructions": 'The function `run_battle` is finished. Complete the `Hero` class below it. `__init__` must also remember `max_hp` (the starting hp). `hit(amount)` lowers hp but never below 0. `heal(amount)` raises hp but never above `max_hp`.',
    "starter": S('''
      def run_battle(hits_on_kai, hits_on_mia):
          kai = Hero("Kai", 20)
          mia = Hero("Mia", 20)
          for h in hits_on_kai:
              kai.hit(h)
          for h in hits_on_mia:
              mia.hit(h)
          mia.heal(5)
          return str(kai.hp) + "/" + str(mia.hp)

      class Hero:
          def __init__(self, name, hp):
              self.name = name
              self.hp = hp
              # also remember max_hp, the starting hp

          def hit(self, amount):
              # lose hp, but never go below 0
              pass

          def heal(self, amount):
              # gain hp, but never go above max_hp
              pass
    '''),
    "solution": S('''
      def run_battle(hits_on_kai, hits_on_mia):
          kai = Hero("Kai", 20)
          mia = Hero("Mia", 20)
          for h in hits_on_kai:
              kai.hit(h)
          for h in hits_on_mia:
              mia.hit(h)
          mia.heal(5)
          return str(kai.hp) + "/" + str(mia.hp)

      class Hero:
          def __init__(self, name, hp):
              self.name = name
              self.hp = hp
              self.max_hp = hp

          def hit(self, amount):
              self.hp = max(0, self.hp - amount)

          def heal(self, amount):
              self.hp = min(self.max_hp, self.hp + amount)
    '''),
    "hints": ['In `__init__`, add `self.max_hp = hp`.', 'Use `max(0, ...)` in `hit` and `min(self.max_hp, ...)` in `heal`, and assign the result back to `self.hp`.'],
    "quiz": [
      Q("What does this print?", ["1", "0", "2", "Error"], 0,
        "`items = []` sits in the class body, so it is ONE list shared by every Counter. `a.add(1)` puts the 1 in the list that `b` sees too.",
        code='''
        class Counter:
            items = []
            def add(self, x):
                self.items.append(x)
        a = Counter()
        b = Counter()
        a.add(1)
        print(len(b.items))
        '''),
      Q("What does this print?", ["9", "3", "None", "Error"], 0,
        "`b = a` does not build a second Box. Both names point at the same object, so changing `b.n` changes `a.n`.",
        code='''
        class Box:
            def __init__(self, n):
                self.n = n
        a = Box(3)
        b = a
        b.n = 9
        print(a.n)
        '''),
      Q("What does this print?", ["None", "6", "10", "Error"], 0,
        "`hit` changes `self.hp` but has no `return`, so calling it gives back `None`. The hp did change, but `result` is not the hp.",
        code='''
        class Hero:
            def __init__(self, hp):
                self.hp = hp
            def hit(self, n):
                self.hp = self.hp - n
        h = Hero(10)
        result = h.hit(4)
        print(result)
        '''),
      Q("What does this print?", ["7", "100", "10", "3"], 0,
        "Inside `hit`, `h.hp -= n` changes the real hero (10 -> 7). Then `h = Hero(100)` only points the local name `h` at a new object. The caller's `hero` is untouched.",
        code='''
        class Hero:
            def __init__(self, hp):
                self.hp = hp
        def hit(h, n):
            h.hp -= n
            h = Hero(100)
        hero = Hero(10)
        hit(hero, 3)
        print(hero.hp)
        '''),
      Q("When you call `kai.hit(5)`, what does `self` refer to inside `hit`?",
        ["The object `kai`", "The class `Hero`", "The number 5", "The most recently created Hero"], 0,
        "`self` is automatically `kai`, the object before the dot. That is how the same method works on many different heroes."),
    ],
  },
  "javascript": {
    "lesson": S('''
      A **class** is a blueprint. An **object** is one thing built from it. Each object keeps its **own** data in **properties**, and its **methods** are the actions it can do.

      ```javascript
      class Hero {
        constructor(name, hp) {
          this.name = name;     // properties live on this
          this.hp = hp;
        }

        shout() {
          return this.name + " has " + this.hp + " hp";
        }
      }

      const kai = new Hero("Kai", 20);   // builds an object, runs constructor
      const mia = new Hero("Mia", 12);
      kai.shout();                       // "Kai has 20 hp"
      ```

      `this` means **the object the method was called on**. In `kai.shout()`, `this` is `kai`, so Kai and Mia never mix up their hp. A method changes its object with `this.hp = ...` (use `return` only if you also want to hand a value back).

      The function above the class can use it, because the class only has to exist by the time the function actually runs.
    '''),
    "instructions": 'The function `runBattle` is finished. Complete the `Hero` class below it. The constructor must also remember `maxHp` (the starting hp). `hit(amount)` lowers hp but never below 0. `heal(amount)` raises hp but never above `maxHp`.',
    "starter": S('''
      function runBattle(hitsOnKai, hitsOnMia) {
        const kai = new Hero("Kai", 20);
        const mia = new Hero("Mia", 20);
        for (const h of hitsOnKai) {
          kai.hit(h);
        }
        for (const h of hitsOnMia) {
          mia.hit(h);
        }
        mia.heal(5);
        return kai.hp + "/" + mia.hp;
      }

      class Hero {
        constructor(name, hp) {
          this.name = name;
          this.hp = hp;
          // also remember maxHp, the starting hp
        }

        hit(amount) {
          // lose hp, but never go below 0
        }

        heal(amount) {
          // gain hp, but never go above maxHp
        }
      }
    '''),
    "solution": S('''
      function runBattle(hitsOnKai, hitsOnMia) {
        const kai = new Hero("Kai", 20);
        const mia = new Hero("Mia", 20);
        for (const h of hitsOnKai) {
          kai.hit(h);
        }
        for (const h of hitsOnMia) {
          mia.hit(h);
        }
        mia.heal(5);
        return kai.hp + "/" + mia.hp;
      }

      class Hero {
        constructor(name, hp) {
          this.name = name;
          this.hp = hp;
          this.maxHp = hp;
        }

        hit(amount) {
          this.hp = Math.max(0, this.hp - amount);
        }

        heal(amount) {
          this.hp = Math.min(this.maxHp, this.hp + amount);
        }
      }
    '''),
    "hints": ['In the constructor, add `this.maxHp = hp;`.', 'Use `Math.max(0, ...)` in `hit` and `Math.min(this.maxHp, ...)` in `heal`, and assign the result back to `this.hp`.'],
    "quiz": [
      Q("What does this print?", ["10", "6", "4", "undefined"], 0,
        "`let hp = this.hp` makes a separate local number. Lowering that local never touches `this.hp`, which stays 10. The method needed `this.hp -= n`.",
        code='''
        class Hero {
          constructor(hp) { this.hp = hp; }
          hit(n) { let hp = this.hp; hp -= n; }
        }
        const h = new Hero(10);
        h.hit(4);
        console.log(h.hp);
        '''),
      Q("What does this print?", ["9", "3", "undefined", "It throws an error"], 0,
        "`const b = a` does not build a second Box. Both names point at the same object, so changing `b.n` changes `a.n`.",
        code='''
        class Box {
          constructor(n) { this.n = n; }
        }
        const a = new Box(3);
        const b = a;
        b.n = 9;
        console.log(a.n);
        '''),
      Q("What does this print?", ["undefined", "6", "10", "null"], 0,
        "`hit` changes `this.hp` but has no `return`, so calling it gives back `undefined`. The hp did change, but `result` is not the hp.",
        code='''
        class Hero {
          constructor(hp) { this.hp = hp; }
          hit(n) { this.hp = this.hp - n; }
        }
        const h = new Hero(10);
        const result = h.hit(4);
        console.log(result);
        '''),
      Q("What does this print?", ["7", "100", "10", "3"], 0,
        "Inside `hit`, `h.hp -= n` changes the real hero (10 -> 7). Then `h = new Hero(100)` only points the local name `h` at a new object. The caller's `hero` is untouched.",
        code='''
        class Hero {
          constructor(hp) { this.hp = hp; }
        }
        function hit(h, n) {
          h.hp -= n;
          h = new Hero(100);
        }
        const hero = new Hero(10);
        hit(hero, 3);
        console.log(hero.hp);
        '''),
      Q("What does this print?", ["true", "false", "undefined", "It throws an error"], 0,
        "`const f = h.hit` pulls the method off its object, so when `f()` runs there is nothing before the dot. Class code is strict, so `this` is `undefined` (not the object). Always call methods as `h.hit()`.",
        code='''
        class Hero {
          constructor() { this.hp = 10; }
          hit() { return this === undefined; }
        }
        const h = new Hero();
        const f = h.hit;
        console.log(f());
        '''),
    ],
  },
}

# ------------------------------------------------------------------ 18 recursion (hard)
recursion = {
  "id": 18, "title": "The Echo Chest", "concept": "Recursion", "tier": "crystal", "level": "hard",
  "teaser": "Open it and you hear your own voice, smaller. A function that calls itself solves a big problem by solving a slightly smaller one.",
  "tests": [
    T("one digit", "7", "7"),
    T("123", "123", "6"),
    T("9999", "9999", "36"),
    T("zeros in the middle", "1000", "1"),
    T("zero", "0", "0"),
  ],
  "python": {
    "lesson": S('''
      **Recursion** means a function that **calls itself** on a smaller version of the problem. Every recursive function needs two parts:

      - a **base case**: an answer so small that no more calls are needed, which stops the chain
      - a **recursive case**: do a little work, then call yourself on something smaller

      ```python
      def countdown_sum(n):
          if n == 0:                  # base case
              return 0
          return n + countdown_sum(n - 1)   # recursive case

      countdown_sum(3)   # 3 + (2 + (1 + 0)) = 6
      ```

      Python keeps a **call stack**: `countdown_sum(3)` waits for `countdown_sum(2)`, which waits for `countdown_sum(1)`, which waits for `countdown_sum(0)`. That one returns `0`, then each waiting call finishes on the way back up.

      To peel digits off a number: `n % 10` is the **last digit** and `n // 10` is **everything else**.
    '''),
    "instructions": 'Finish `sum_digits(n)` so it adds up the digits of a whole number, using recursion: sum_digits(123) is 6. A single digit (n below 10) is its own sum.',
    "starter": S('''
      def sum_digits(n):
          # base case: a single digit is its own sum
          # recursive case: last digit (n % 10) + sum_digits(n // 10)
          return 0
    '''),
    "solution": S('''
      def sum_digits(n):
          if n < 10:
              return n
          return n % 10 + sum_digits(n // 10)
    '''),
    "hints": ['Base case: `if n < 10: return n`.', 'Otherwise return `n % 10 + sum_digits(n // 10)`. Remember the `return`.'],
    "quiz": [
      Q("What does this print?", ["24", "10", "4", "16"], 0,
        "Trace it: f(4) = 4 * f(3) = 4 * 3 * f(2) = 4 * 3 * 2 * f(1) = 4 * 3 * 2 * 1 * f(0) = 24, because f(0) is 1.",
        code='''
        def f(n):
            if n == 0:
                return 1
            return n * f(n - 1)
        print(f(4))
        '''),
      Q("What does this print?", ["123", "321", "3", "6"], 0,
        "`show(3)` calls `show(2)` BEFORE printing. The chain goes down to `show(0)`, which returns, so the first print is 1, then 2, then 3.",
        code='''
        def show(n):
            if n == 0:
                return
            show(n - 1)
            print(n, end="")
        show(3)
        '''),
      Q("What happens when a recursive function has no base case?",
        ["Python stops it with a RecursionError", "It returns None", "It returns 0", "It quietly loops forever"], 0,
        "Each call waits on the next one, so the call stack keeps growing. Python cuts it off at a limit and raises a RecursionError."),
      Q("What does this print?", ["8", "6", "13", "5"], 0,
        "This is Fibonacci: mystery(1)=1, (2)=1, (3)=2, (4)=3, (5)=5, (6)=8. Each answer is the sum of the two before it.",
        code='''
        def mystery(n):
            if n <= 1:
                return n
            return mystery(n - 1) + mystery(n - 2)
        print(mystery(6))
        '''),
      Q("What does this print?", ["None", "1", "3", "0"], 0,
        "`total(1)` computes `total(0) + 1` (which is 1) but never returns it, so the call hands back `None`. Only the base case has a `return`.",
        code='''
        def total(n):
            if n == 0:
                return 0
            total(n - 1) + n
        print(total(1))
        '''),
    ],
  },
  "javascript": {
    "lesson": S('''
      **Recursion** means a function that **calls itself** on a smaller version of the problem. Every recursive function needs two parts:

      - a **base case**: an answer so small that no more calls are needed, which stops the chain
      - a **recursive case**: do a little work, then call yourself on something smaller

      ```javascript
      function countdownSum(n) {
        if (n === 0) {                      // base case
          return 0;
        }
        return n + countdownSum(n - 1);     // recursive case
      }

      countdownSum(3);   // 3 + (2 + (1 + 0)) = 6
      ```

      JavaScript keeps a **call stack**: `countdownSum(3)` waits for `countdownSum(2)`, which waits for `countdownSum(1)`, which waits for `countdownSum(0)`. That one returns `0`, then each waiting call finishes on the way back up.

      To peel digits off a number: `n % 10` is the **last digit** and `Math.floor(n / 10)` is **everything else**.
    '''),
    "instructions": 'Finish `sumDigits(n)` so it adds up the digits of a whole number, using recursion: sumDigits(123) is 6. A single digit (n below 10) is its own sum.',
    "starter": S('''
      function sumDigits(n) {
        // base case: a single digit is its own sum
        // recursive case: last digit (n % 10) + sumDigits(Math.floor(n / 10))
        return 0;
      }
    '''),
    "solution": S('''
      function sumDigits(n) {
        if (n < 10) {
          return n;
        }
        return (n % 10) + sumDigits(Math.floor(n / 10));
      }
    '''),
    "hints": ['Base case: `if (n < 10) return n;`.', 'Otherwise return `(n % 10) + sumDigits(Math.floor(n / 10))`. Remember the `return`.'],
    "quiz": [
      Q("What does this print?", ["24", "10", "4", "16"], 0,
        "Trace it: f(4) = 4 * f(3) = 4 * 3 * f(2) = 4 * 3 * 2 * f(1) = 4 * 3 * 2 * 1 * f(0) = 24, because f(0) is 1.",
        code='''
        function f(n) {
          if (n === 0) return 1;
          return n * f(n - 1);
        }
        console.log(f(4));
        '''),
      Q("What does this print?", ["123", "321", "3", "6"], 0,
        "`show(3)` calls `show(2)` BEFORE adding to `out`. The chain goes down to `show(0)`, which returns, so 1 is added first, then 2, then 3.",
        code='''
        let out = "";
        function show(n) {
          if (n === 0) return;
          show(n - 1);
          out += n;
        }
        show(3);
        console.log(out);
        '''),
      Q("What happens when a recursive function has no base case?",
        ["JavaScript stops it with a RangeError (maximum call stack size exceeded)", "It returns undefined", "It returns 0", "It quietly loops forever"], 0,
        "Each call waits on the next one, so the call stack keeps growing. JavaScript cuts it off at a limit and throws a RangeError."),
      Q("What does this print?", ["8", "6", "13", "5"], 0,
        "This is Fibonacci: mystery(1)=1, (2)=1, (3)=2, (4)=3, (5)=5, (6)=8. Each answer is the sum of the two before it.",
        code='''
        function mystery(n) {
          if (n <= 1) return n;
          return mystery(n - 1) + mystery(n - 2);
        }
        console.log(mystery(6));
        '''),
      Q("What does this print?", ["undefined", "6", "3", "0"], 0,
        "The last line computes `total(n - 1) + n` but never returns it, so every call that reaches it gives back `undefined`. Only the base case returns a value.",
        code='''
        function total(n) {
          if (n === 0) return 0;
          total(n - 1) + n;
        }
        console.log(total(3));
        '''),
    ],
  },
}

# ------------------------------------------------------------------ 19 sorting (hard)
RANK_A = '[{"name": "Kai", "score": 50}, {"name": "Mia", "score": 80}, {"name": "Rex", "score": 65}]'
RANK_B = '[{"name": "Zed", "score": 70}, {"name": "Amy", "score": 70}, {"name": "Bo", "score": 90}]'

sorting = {
  "id": 19, "title": "The Sorting Chest", "concept": "Sorting & custom order", "tier": "crystal", "level": "hard",
  "teaser": "A chest that only opens when its contents are in the right order. Leaderboards, search results and playlists all depend on sorting.",
  "tests": [
    T("top two", RANK_A + ", 2", "Mia, Rex"),
    T("ties are broken by name", RANK_B + ", 3", "Bo, Amy, Zed"),
    T("asking for more than exist", '[{"name": "Kai", "score": 5}], 3', "Kai"),
    T("empty leaderboard", "[], 2", "nobody"),
  ],
  "python": {
    "lesson": S('''
      `sorted(items)` gives you a **new** sorted list. `items.sort()` sorts the list **in place** and returns `None`. To control the order, pass a **key function** that says what to sort by:

      ```python
      players = [{"name": "Kai", "score": 50}, {"name": "Mia", "score": 80}]
      sorted(players, key=lambda p: p["score"])                 # lowest score first
      sorted(players, key=lambda p: p["score"], reverse=True)   # highest first
      ```

      `lambda p: ...` is a tiny one-line function. For **tie-breaking**, make the key a tuple. Python compares the first item, and only looks at the second one when the first are equal. A minus sign flips a number's direction:

      ```python
      sorted(players, key=lambda p: (-p["score"], p["name"]))   # best score first, ties A to Z
      ```

      To keep just the first few, **slice**: `ranked[:3]` is the top three (and it never errors if there are fewer than three).
    '''),
    "instructions": 'Finish `top_players(players, n)`. Rank the players by score, highest first. If two players have the same score, the name that comes first in the alphabet ranks higher. Return the names of the top `n` players joined with ", " (for example "Mia, Rex"), or "nobody" if there are no players.',
    "starter": S('''
      def top_players(players, n):
          # 1. sort players: highest score first, ties by name A to Z
          # 2. keep the first n of them and collect their names
          # 3. join the names with ", " (or return "nobody" if there are none)
          return ""
    '''),
    "solution": S('''
      def top_players(players, n):
          ranked = sorted(players, key=lambda p: (-p["score"], p["name"]))
          names = [p["name"] for p in ranked[:n]]
          if not names:
              return "nobody"
          return ", ".join(names)
    '''),
    "hints": ['Sort with `key=lambda p: (-p["score"], p["name"])`.', 'Slice with `ranked[:n]`, then `", ".join(names)`. Check for an empty list first.'],
    "quiz": [
      Q("What does this print?", ["None", "[1, 2, 3]", "[3, 1, 2]", "Error"], 0,
        "`list.sort()` sorts the list in place and returns `None`. Printing its result shows `None`, not the sorted list. Use `sorted()` if you want the sorted list back.",
        code='''
        nums = [3, 1, 2]
        result = nums.sort()
        print(result)
        '''),
      Q("What does this print?", ["[100, 10, 9, 1]", "[9, 10, 100, 1]", "[1, 10, 100, 9]", "[1, 9, 10, 100]"], 0,
        "These are numbers, so they sort as numbers. `reverse=True` puts the biggest first: 100, 10, 9, 1.",
        code='''
        print(sorted([10, 9, 100, 1], reverse=True))
        '''),
      Q("What does this print?", ["['fig', 'pear', 'kiwi', 'apple']", "['fig', 'kiwi', 'pear', 'apple']", "['apple', 'fig', 'kiwi', 'pear']", "['pear', 'kiwi', 'fig', 'apple']"], 0,
        "`key=len` sorts by length: fig (3), then pear and kiwi (4), then apple (5). Python's sort is **stable**, so equal items keep their original order: pear stays before kiwi.",
        code='''
        words = ["pear", "fig", "apple", "kiwi"]
        print(sorted(words, key=len))
        '''),
      Q("What does this print?", ["3", "1", "2", "[1, 2, 3]"], 0,
        "`sorted(a)` builds a brand new list in `b`. The original `a` is untouched, so `a[0]` is still 3.",
        code='''
        a = [3, 1, 2]
        b = sorted(a)
        print(a[0])
        '''),
      Q('Which key sorts records by score from high to low, and by name from A to Z when scores tie?',
        ['key=lambda p: (-p["score"], p["name"])', 'key=lambda p: (p["score"], p["name"])', 'key=lambda p: (p["name"], -p["score"])', 'key=lambda p: -p["name"]'], 0,
        "The first part of the tuple decides the order, so it must be the negated score (high to low). The name only matters on a tie, and plain `p[\"name\"]` is already A to Z. Option 3 sorts by name first, and option 4 tries to negate a string."),
    ],
  },
  "javascript": {
    "lesson": S('''
      `[...items].sort()` sorts a **copy**. `items.sort()` sorts the array **in place** and returns that same array. To control the order, pass a **comparator**: a function `(a, b) => ...` that returns a negative number if `a` goes first, a positive number if `b` goes first, and `0` if they are equal.

      ```javascript
      const players = [{ name: "Kai", score: 50 }, { name: "Mia", score: 80 }];
      [...players].sort((a, b) => a.score - b.score);   // lowest score first
      [...players].sort((a, b) => b.score - a.score);   // highest first
      ```

      Careful: with **no** comparator, `.sort()` turns everything into text first, so `[10, 9, 100, 1].sort()` gives `[1, 10, 100, 9]`. Always pass a comparator for numbers.

      For **tie-breaking**, use `||`: when the first difference is `0` (a tie), JavaScript moves on to the second:

      ```javascript
      [...players].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));   // best first, ties A to Z
      ```

      To keep just the first few, `slice`: `ranked.slice(0, 3)` is the top three (and it never errors if there are fewer than three).
    '''),
    "instructions": 'Finish `topPlayers(players, n)`. Rank the players by score, highest first. If two players have the same score, the name that comes first in the alphabet ranks higher. Return the names of the top `n` players joined with ", " (for example "Mia, Rex"), or "nobody" if there are no players.',
    "starter": S('''
      function topPlayers(players, n) {
        // 1. sort a copy of players: highest score first, ties by name A to Z
        // 2. keep the first n of them and collect their names
        // 3. join the names with ", " (or return "nobody" if there are none)
        return "";
      }
    '''),
    "solution": S('''
      function topPlayers(players, n) {
        const ranked = [...players].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
        const names = ranked.slice(0, n).map((p) => p.name);
        if (names.length === 0) {
          return "nobody";
        }
        return names.join(", ");
      }
    '''),
    "hints": ['Sort a copy with `[...players].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))`.', 'Use `.slice(0, n)`, then `.map(p => p.name)`, then `.join(", ")`. Check for an empty result first.'],
    "quiz": [
      Q("What does this print?", ["[1,10,100,9]", "[1,9,10,100]", "[100,10,9,1]", "[9,10,100,1]"], 0,
        "With no comparator, `.sort()` compares the numbers as TEXT. \"1\" < \"10\" < \"100\" < \"9\", so the order is 1, 10, 100, 9.",
        code='''
        console.log(JSON.stringify([10, 9, 100, 1].sort()));
        '''),
      Q("What does this print?", ["true", "false", "undefined", "It throws an error"], 0,
        "`.sort()` sorts in place and returns the SAME array, not a new one. So `result` and `nums` are the same array and `===` is `true`.",
        code='''
        const nums = [3, 1, 2];
        const result = nums.sort();
        console.log(result === nums);
        '''),
      Q("What does this print?", ["3", "1", "2", "undefined"], 0,
        "`[...a]` is a copy, so sorting `b` never touches `a`. The original `a[0]` is still 3.",
        code='''
        const a = [3, 1, 2];
        const b = [...a].sort((x, y) => x - y);
        console.log(a[0]);
        '''),
      Q("What does this print?", ["[100,10,9,1]", "[1,9,10,100]", "[1,10,100,9]", "[9,10,100,1]"], 0,
        "`b - a` is positive when `b` is bigger, which puts the bigger number first. That is descending order: 100, 10, 9, 1.",
        code='''
        console.log(JSON.stringify([10, 9, 100, 1].sort((a, b) => b - a)));
        '''),
      Q("Which comparator sorts records by score from high to low, and by name from A to Z when scores tie?",
        ["(a, b) => b.score - a.score || a.name.localeCompare(b.name)", "(a, b) => a.score - b.score || a.name.localeCompare(b.name)", "(a, b) => b.score > a.score", "(a, b) => a.name - b.name"], 0,
        "`b.score - a.score` puts higher scores first, and `||` only reaches the name comparison when that is 0 (a tie). Option 2 sorts low to high, option 3 returns true/false instead of a number, and option 4 subtracts text."),
    ],
  },
}


def apply(chests):
    upsert(chests, [nested, tally, classes, recursion, sorting])
