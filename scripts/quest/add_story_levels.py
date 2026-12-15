#!/usr/bin/env python3
"""Adds story dialogue + "try it" prompts to Duel Arena levels 1-7 and appends levels 8-20 (Acts 2 and 3)
to lib/play/quest.json. Idempotent: re-running replaces everything above level 7.

Every reference solution is verified by tests/quest.test.ts (it plays them through the real engine in
JavaScript and in Python and checks the 3-star rule, that starters lose, and that "always attack" fails).
Run:  python3 scripts/quest/add_story_levels.py
"""
import json, os, textwrap

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PATH = os.path.join(ROOT, "lib", "play", "quest.json")
S = lambda t: textwrap.dedent(t).strip("\n")
SEP = "\n\n---\n\n"


def E(name, sprite, hp, atk, **kw):
    d = {"name": name, "sprite": sprite, "hp": hp, "atk": atk}
    d.update(kw)
    return d


def D(who, text, name=None):
    d = {"who": who, "text": text}
    if name:
        d["name"] = name
    return d


def steps(*parts):
    return SEP.join(S(p) for p in parts)


# ───────────────────────────────────────────── patches for levels 1-7
OLD = {
    1: dict(
        dialogue=[D("sensei", "Every ninja needs a brain, Kai. Today you write yours."),
                  D("kai", "You mean I tell the game what to do each turn?"),
                  D("sensei", "Exactly. Your function answers one question: what should Kai do right now? Return the move as a word.")],
        tryIt='Change "attack" to "wait" and press Fight. What does Kai do when he is told a move he does not know?'),
    2: dict(
        dialogue=[D("sensei", "A wolf bites harder than a slime. Keep an eye on Kai's health."),
                  D("kai", "So I should heal before it is too late?"),
                  D("sensei", "A good ninja decides with if and else.")],
        tryIt="Change the health number in your if (14) to 5, then to 25. Which one leaves Kai with more HP at the end? The battle log tells you."),
    3: dict(
        dialogue=[D("sensei", "The Ice Golem raises its fist before every third swing. Watch the log."),
                  D("kai", "I can step aside, right?"),
                  D("golem", "GRRRRR...", name="Ice Golem")],
        tryIt="Delete the dodge rule and run the fight. Which turn hurts the most in the battle log?"),
    4: dict(
        dialogue=[D("sensei", "Shurikens hit hard but cost energy. Spend wisely."),
                  D("kai", "How do I know when I have enough?"),
                  D("sensei", "Ask: hero energy. Compare it with the cost.")],
        tryIt="Change the energy check from 2 to 4. How often does Kai throw now? Count the shurikens in the log."),
    5: dict(
        dialogue=[D("sensei", "Only one potion in the bag. Healing with an empty bag wastes the whole turn."),
                  D("kai", "So I need two conditions at once.")],
        tryIt="Remove the potion check and keep only the health check. Does the log show a wasted turn?"),
    6: dict(
        dialogue=[D("sensei", "Three slimes at once! They all strike every turn."),
                  D("kai", "Which one do I hit first?"),
                  D("sensei", "Search the whole list, keep the best so far, return its position.")],
        tryIt="Flip the < in your loop to > and run it. Which enemy does Kai chase now?"),
    7: dict(
        dialogue=[D("sensei", "The Shadow Oni guards the dojo gate. Everything you learned, in the right order."),
                  D("oni", "You dare enter my gate, little ninja?", name="Shadow Oni"),
                  D("kai", "Rule one: dodge the wind-up. I'm ready.")],
        tryIt="Swap the order of your first two rules. Does the fight still go the same way? Order matters."),
}

# ───────────────────────────────────────────── new levels
NEW = []


def level(n, title, concept, story, goal, cfg, par, lesson_py, lesson_js, st_py, st_js, so_py, so_js,
          hint_py, hint_js, dialogue, tryIt, entry=None, hpStar=None):
    d = {
        "id": f"duel-{n}", "track": "duel", "n": n, "act": 2 if n <= 15 else 3, "title": title, "concept": concept,
        "story": story, "goal": goal, "cfg": cfg, "par": par,
        "entry": entry or {"python": "choose_action", "javascript": "chooseAction"},
        "lesson": {"python": lesson_py, "javascript": lesson_js},
        "starter": {"python": S(st_py), "javascript": S(st_js)},
        "solution": {"python": S(so_py), "javascript": S(so_js)},
        "hint": {"python": hint_py, "javascript": hint_js},
        "dialogue": dialogue, "tryIt": tryIt,
    }
    if hpStar is not None:
        d["hpStar"] = hpStar
    NEW.append(d)


F = "forest"
C = "cave"

# 8 ─ constants
level(8, "Name Your Numbers", "Variables & constants",
      "The Frozen Forest. Timber wolves hunt in these woods, and they do not tire.",
      "Tune LOW_HP so Kai heals at the right moment, then win.",
      {"mode": "action", "biome": F, "hero": {"hp": 30, "potions": 2}, "enemies": [E("Timber Wolf", "wolf", 56, 5)], "maxTurns": 16}, 7,
      steps('''
        A number with no name is a mystery. If `14` appears in three places, nobody knows what it means. Give it a **name** and store it in a **variable**. By convention, a value that never changes is written in CAPITALS:

        ```python
        LOW_HP = 14
        ```

        Define it at the top of the file, outside any function, and every function can use it.
        ''', '''
        Now your rules read like sentences, and tuning one number changes it everywhere at once:

        ```python
        LOW_HP = 14

        def choose_action(hero, enemy):
            if hero["hp"] <= LOW_HP and hero["potions"] > 0:
                return "heal"
            return "attack"
        ```

        The starter code never heals because `LOW_HP` is 0. Find a better number.
        '''),
      steps('''
        A number with no name is a mystery. If `14` appears in three places, nobody knows what it means. Give it a **name** and store it in a **variable**. By convention, a value that never changes is written in CAPITALS and declared with `const`:

        ```javascript
        const LOW_HP = 14;
        ```

        Define it at the top of the file, outside any function, and every function can use it.
        ''', '''
        Now your rules read like sentences, and tuning one number changes it everywhere at once:

        ```javascript
        const LOW_HP = 14;

        function chooseAction(hero, enemy) {
          if (hero.hp <= LOW_HP && hero.potions > 0) {
            return "heal";
          }
          return "attack";
        }
        ```

        The starter code never heals because `LOW_HP` is 0. Find a better number.
        '''),
      '''
      LOW_HP = 0   # tune me: heal when hp is at or below this number

      def choose_action(hero, enemy):
          if hero["hp"] <= LOW_HP and hero["potions"] > 0:
              return "heal"
          if hero["energy"] >= 2:
              return "shuriken"
          return "attack"
      ''', '''
      const LOW_HP = 0; // tune me: heal when hp is at or below this number

      function chooseAction(hero, enemy) {
        if (hero.hp <= LOW_HP && hero.potions > 0) {
          return "heal";
        }
        if (hero.energy >= 2) {
          return "shuriken";
        }
        return "attack";
      }
      ''', '''
      LOW_HP = 14

      def choose_action(hero, enemy):
          if hero["hp"] <= LOW_HP and hero["potions"] > 0:
              return "heal"
          if hero["energy"] >= 2:
              return "shuriken"
          return "attack"
      ''', '''
      const LOW_HP = 14;

      function chooseAction(hero, enemy) {
        if (hero.hp <= LOW_HP && hero.potions > 0) {
          return "heal";
        }
        if (hero.energy >= 2) {
          return "shuriken";
        }
        return "attack";
      }
      ''',
      "Try a number between 8 and 20.", "Try a number between 8 and 20.",
      [D("sensei", "The forest ahead is thick with wolves. No more guessing numbers."),
       D("kai", "How do I know when to heal?"),
       D("sensei", "Name the number, then tune it until the fight feels right.")],
      "Try LOW_HP = 5, then 14, then 25. Which one finishes the fight with the most HP left?")

# 9 ─ block
level(9, "Block and Breathe", "Choosing between moves",
      "The Dire Wolf never runs out of strength. But you can use its rhythm.",
      "Throw shurikens when you can. Block to recharge when you can't.",
      {"mode": "action", "biome": F, "hero": {"hp": 30}, "enemies": [E("Dire Wolf", "wolf", 56, 5)], "maxTurns": 14}, 7,
      steps('''
        New move: **block**. Kai raises his guard, so the next hit does **half damage**, and he recharges **2 energy** instead of 1. A shuriken costs 2 energy, so blocking sets up the next throw.
        ''', '''
        Good programs spend a resource when they have it and recover it when they don't. That is an `if` with an `else`:

        ```python
        if hero["energy"] >= 2:
            return "shuriken"
        else:
            return "block"
        ```
        '''),
      steps('''
        New move: **block**. Kai raises his guard, so the next hit does **half damage**, and he recharges **2 energy** instead of 1. A shuriken costs 2 energy, so blocking sets up the next throw.
        ''', '''
        Good programs spend a resource when they have it and recover it when they don't. That is an `if` with an `else`:

        ```javascript
        if (hero.energy >= 2) {
          return "shuriken";
        } else {
          return "block";
        }
        ```
        '''),
      '''
      def choose_action(hero, enemy):
          # Throw a shuriken when Kai has the energy.
          # Otherwise block to recharge.
          return "attack"
      ''', '''
      function chooseAction(hero, enemy) {
        // Throw a shuriken when Kai has the energy.
        // Otherwise block to recharge.
        return "attack";
      }
      ''', '''
      def choose_action(hero, enemy):
          if hero["energy"] >= 2:
              return "shuriken"
          else:
              return "block"
      ''', '''
      function chooseAction(hero, enemy) {
        if (hero.energy >= 2) {
          return "shuriken";
        } else {
          return "block";
        }
      }
      ''',
      'Block gives +2 energy, so you can throw a shuriken every other turn.', 'Block gives +2 energy, so you can throw a shuriken every other turn.',
      [D("sensei", "Your sword alone will not beat the Dire Wolf. Use your guard."),
       D("kai", "Blocking is not attacking, though."),
       D("sensei", "A block is an investment: half the damage now, a shuriken next turn.")],
      'Replace "block" with "attack" in the else branch. Does Kai still win? Compare the HP left at the end.', hpStar=0.3)

# 10 ─ poison
level(10, "Poison Dart", "Checking state with ==",
      "Toadstool Brutes wear spore armor. Blades glance off, but poison goes straight through.",
      "Poison the Brute, but only when it is not already poisoned.",
      {"mode": "action", "biome": F, "hero": {"hp": 40, "potions": 1}, "enemies": [E("Toadstool Brute", "mushroom", 64, 4, armor="both")], "maxTurns": 16}, 11,
      steps('''
        New move: **poison**. It costs 2 energy, then deals **5 damage every turn for 3 turns**, and it ignores armor. The Toadstool Brute halves slashes and shurikens, so poison is your best weapon here.
        ''', '''
        The enemy tells you how many poison turns it has left in `enemy["poisoned"]`. `0` means clean. Check state with `==` ("is equal to") so you never waste a dart:

        ```python
        if enemy["poisoned"] == 0 and hero["energy"] >= 2:
            return "poison"
        ```

        `!=` means "is not equal to". `==` compares, a single `=` stores.
        '''),
      steps('''
        New move: **poison**. It costs 2 energy, then deals **5 damage every turn for 3 turns**, and it ignores armor. The Toadstool Brute halves slashes and shurikens, so poison is your best weapon here.
        ''', '''
        The enemy tells you how many poison turns it has left in `enemy.poisoned`. `0` means clean. Check state with `===` ("is strictly equal to") so you never waste a dart:

        ```javascript
        if (enemy.poisoned === 0 && hero.energy >= 2) {
          return "poison";
        }
        ```

        `!==` means "is not equal to". `===` compares, a single `=` stores.
        '''),
      '''
      def choose_action(hero, enemy):
          if hero["hp"] <= 12 and hero["potions"] > 0:
              return "heal"
          # Poison the enemy when it is NOT poisoned and Kai has 2+ energy
          return "attack"
      ''', '''
      function chooseAction(hero, enemy) {
        if (hero.hp <= 12 && hero.potions > 0) {
          return "heal";
        }
        // Poison the enemy when it is NOT poisoned and Kai has 2+ energy
        return "attack";
      }
      ''', '''
      def choose_action(hero, enemy):
          if hero["hp"] <= 12 and hero["potions"] > 0:
              return "heal"
          if enemy["poisoned"] == 0 and hero["energy"] >= 2:
              return "poison"
          return "attack"
      ''', '''
      function chooseAction(hero, enemy) {
        if (hero.hp <= 12 && hero.potions > 0) {
          return "heal";
        }
        if (enemy.poisoned === 0 && hero.energy >= 2) {
          return "poison";
        }
        return "attack";
      }
      ''',
      'enemy["poisoned"] == 0 means it is clean right now.', "enemy.poisoned === 0 means it is clean right now.",
      [D("sensei", "Spore armor turns blades aside. But poison does not care about armor."),
       D("kai", "I just keep throwing darts?"),
       D("sensei", "No. Ask the enemy whether it is already poisoned, then decide.")],
      "Remove the poisoned == 0 check so Kai poisons every time he can. What happens to the fight?", hpStar=0.25)

# 11 ─ global state
level(11, "Count the Turns", "State that lasts",
      "The Old Treant hides its wind-up. Your eyes can't see it, but a counter can.",
      "Count turns and dodge on every 4th one.",
      {"mode": "action", "biome": F, "hero": {"hp": 40, "potions": 1}, "enemies": [E("Old Treant", "treant", 60, 4, period=4, hideCharging=True)], "maxTurns": 18}, 7,
      steps('''
        The Treant never shows you `charging`. But watch the battle log: its big hit lands on **every 4th turn**. Your function runs fresh every turn, so a normal variable inside it forgets. A variable defined **outside** the function remembers.

        ```python
        turn = 0

        def choose_action(hero, enemy):
            global turn
            turn += 1
        ```

        In Python, `global turn` tells the function you mean the outside variable.
        ''', '''
        "Every 4th" is a job for the **remainder** operator. `turn % 4 == 0` is true on turns 4, 8, 12...

        ```python
        if turn % 4 == 0:
            return "dodge"
        ```

        This idea, a variable that survives between calls, is called **state**.
        '''),
      steps('''
        The Treant never shows you `charging`. But watch the battle log: its big hit lands on **every 4th turn**. Your function runs fresh every turn, so a variable declared inside it forgets. A variable declared **outside** the function remembers.

        ```javascript
        let turn = 0;

        function chooseAction(hero, enemy) {
          turn += 1;
        }
        ```

        Note `let`, not `const`: a constant can't change.
        ''', '''
        "Every 4th" is a job for the **remainder** operator. `turn % 4 === 0` is true on turns 4, 8, 12...

        ```javascript
        if (turn % 4 === 0) {
          return "dodge";
        }
        ```

        This idea, a variable that survives between calls, is called **state**.
        '''),
      '''
      turn = 0

      def choose_action(hero, enemy):
          # Count the turns, then dodge on every 4th one.
          return "attack"
      ''', '''
      let turn = 0;

      function chooseAction(hero, enemy) {
        // Count the turns, then dodge on every 4th one.
        return "attack";
      }
      ''', '''
      turn = 0

      def choose_action(hero, enemy):
          global turn
          turn += 1
          if turn % 4 == 0:
              return "dodge"
          if hero["energy"] >= 2:
              return "shuriken"
          return "attack"
      ''', '''
      let turn = 0;

      function chooseAction(hero, enemy) {
        turn += 1;
        if (turn % 4 === 0) {
          return "dodge";
        }
        if (hero.energy >= 2) {
          return "shuriken";
        }
        return "attack";
      }
      ''',
      'In Python write "global turn" before changing turn. Then check turn % 4 == 0.', "Add 1 to turn each call, then check turn % 4 === 0.",
      [D("sensei", "The Old Treant is clever. It hides its wind-up."),
       D("kai", "Then how do I know when to dodge?"),
       D("sensei", "A variable outside the function remembers for you. Count the turns.")],
      "Change 4 to 3 and watch which turns hurt. The pattern you read in the log is the rule you write in code.")

# 12 ─ focus fire (target mode)
level(12, "Focus Fire", "Loops with a best-so-far",
      "A wolf pack closes in. Each member bites differently. Who must fall first?",
      "Return the position of the enemy that deals the MOST damage (atk).",
      {"mode": "target", "biome": F, "hero": {"hp": 34}, "enemies": [E("Pup", "wolf", 16, 2), E("Fang", "wolf", 16, 8), E("Slimeling", "slime", 8, 3)], "maxTurns": 14}, 5,
      steps('''
        Last time you chased the **lowest hp**. Now each enemy also has `atk`: the damage it deals **every turn**. Stopping the biggest hitter first saves the most HP.
        ''', '''
        It is the same "best so far" loop. Only two things change: the field you read and the comparison:

        ```python
        def pick_target(enemies):
            best = 0
            for i in range(len(enemies)):
                if enemies[i]["atk"] > enemies[best]["atk"]:
                    best = i
            return best
        ```

        Searching for the **biggest** uses `>`. Searching for the smallest uses `<`.
        '''),
      steps('''
        Last time you chased the **lowest hp**. Now each enemy also has `atk`: the damage it deals **every turn**. Stopping the biggest hitter first saves the most HP.
        ''', '''
        It is the same "best so far" loop. Only two things change: the field you read and the comparison:

        ```javascript
        function pickTarget(enemies) {
          let best = 0;
          for (let i = 0; i < enemies.length; i++) {
            if (enemies[i].atk > enemies[best].atk) {
              best = i;
            }
          }
          return best;
        }
        ```

        Searching for the **biggest** uses `>`. Searching for the smallest uses `<`.
        '''),
      '''
      def pick_target(enemies):
          # Return the index of the enemy with the highest atk
          return 0
      ''', '''
      function pickTarget(enemies) {
        // Return the index of the enemy with the highest atk
        return 0;
      }
      ''', '''
      def pick_target(enemies):
          best = 0
          for i in range(len(enemies)):
              if enemies[i]["atk"] > enemies[best]["atk"]:
                  best = i
          return best
      ''', '''
      function pickTarget(enemies) {
        let best = 0;
        for (let i = 0; i < enemies.length; i++) {
          if (enemies[i].atk > enemies[best].atk) {
            best = i;
          }
        }
        return best;
      }
      ''',
      'Start best = 0 and compare enemies[i]["atk"] with enemies[best]["atk"].', "Start best = 0 and compare enemies[i].atk with enemies[best].atk.",
      [D("sensei", "Not every pack member is equal. Kill the one that hurts most."),
       D("kai", "Even if it has more HP than the others?"),
       D("sensei", "Even then. The damage you stop is the damage you do not take.")],
      "Run it with hp instead of atk, like in the last pack fight. Does Kai still win? Why or why not?",
      entry={"python": "pick_target", "javascript": "pickTarget"}, hpStar=0.35)

# 13 ─ helper functions
level(13, "Helper Functions", "Functions calling functions",
      "A Frost Giant. Your rules are getting long, so it is time to give each idea its own name.",
      "Finish the two helpers. choose_action already uses them.",
      {"mode": "action", "biome": F, "hero": {"hp": 36, "potions": 2}, "enemies": [E("Frost Giant", "golem", 72, 6)], "maxTurns": 16}, 9,
      steps('''
        A long function is hard to read. Split it into small **helper functions**, each answering one question with `True` or `False`:

        ```python
        def should_heal(hero):
            return hero["hp"] <= 14 and hero["potions"] > 0
        ```

        A comparison already produces `True` or `False`, so you can return it directly.
        ''', '''
        Now the main function reads like English. It calls the helpers by name:

        ```python
        def choose_action(hero, enemy):
            if should_heal(hero):
                return "heal"
            if can_throw(hero):
                return "shuriken"
            return "attack"
        ```

        Change a rule in one helper and every place that uses it gets the update.
        '''),
      steps('''
        A long function is hard to read. Split it into small **helper functions**, each answering one question with `true` or `false`:

        ```javascript
        function shouldHeal(hero) {
          return hero.hp <= 14 && hero.potions > 0;
        }
        ```

        A comparison already produces `true` or `false`, so you can return it directly.
        ''', '''
        Now the main function reads like English. It calls the helpers by name:

        ```javascript
        function chooseAction(hero, enemy) {
          if (shouldHeal(hero)) {
            return "heal";
          }
          if (canThrow(hero)) {
            return "shuriken";
          }
          return "attack";
        }
        ```

        Change a rule in one helper and every place that uses it gets the update.
        '''),
      '''
      def should_heal(hero):
          # True when hp is 14 or less AND a potion is left
          return False

      def can_throw(hero):
          # True when Kai has 2 or more energy
          return False

      def choose_action(hero, enemy):
          if should_heal(hero):
              return "heal"
          if can_throw(hero):
              return "shuriken"
          return "attack"
      ''', '''
      function shouldHeal(hero) {
        // true when hp is 14 or less AND a potion is left
        return false;
      }

      function canThrow(hero) {
        // true when Kai has 2 or more energy
        return false;
      }

      function chooseAction(hero, enemy) {
        if (shouldHeal(hero)) {
          return "heal";
        }
        if (canThrow(hero)) {
          return "shuriken";
        }
        return "attack";
      }
      ''', '''
      def should_heal(hero):
          return hero["hp"] <= 14 and hero["potions"] > 0

      def can_throw(hero):
          return hero["energy"] >= 2

      def choose_action(hero, enemy):
          if should_heal(hero):
              return "heal"
          if can_throw(hero):
              return "shuriken"
          return "attack"
      ''', '''
      function shouldHeal(hero) {
        return hero.hp <= 14 && hero.potions > 0;
      }

      function canThrow(hero) {
        return hero.energy >= 2;
      }

      function chooseAction(hero, enemy) {
        if (shouldHeal(hero)) {
          return "heal";
        }
        if (canThrow(hero)) {
          return "shuriken";
        }
        return "attack";
      }
      ''',
      'Return the comparison directly: return hero["energy"] >= 2', "Return the comparison directly: return hero.energy >= 2;",
      [D("sensei", "A long function is hard to read. Give each idea its own name."),
       D("kai", "Like should_heal?"),
       D("sensei", "Exactly. A small question with a True or False answer.")],
      "Change the 14 inside should_heal only. Notice you edit one place, even though choose_action uses it.")

# 14 ─ plan mode
level(14, "Battle Plan", "Lists and loops",
      "A Cave Troll fights by a fixed pattern. This time there is no reacting: you plan every move ahead.",
      "Return a plan: dodge on every 3rd turn and attack on all the others.",
      {"mode": "plan", "biome": F, "hero": {"hp": 28}, "enemies": [E("Cave Troll", "golem", 36, 4, period=3)], "maxTurns": 16}, 7,
      steps('''
        This time your function runs **once** and returns a whole **list** of moves, one for each turn:

        ```python
        plan = ["attack", "attack", "dodge"]
        ```

        You can grow a list with `append`:

        ```python
        plan = []
        plan.append("attack")
        ```
        ''', '''
        Typing 12 moves by hand is tedious. Let a **loop** build the plan. `range(1, 13)` counts 1 to 12, and `%` spots every 3rd turn:

        ```python
        def battle_plan():
            plan = []
            for turn in range(1, 13):
                if turn % 3 == 0:
                    plan.append("dodge")
                else:
                    plan.append("attack")
            return plan
        ```
        '''),
      steps('''
        This time your function runs **once** and returns a whole **array** of moves, one for each turn:

        ```javascript
        const plan = ["attack", "attack", "dodge"];
        ```

        You can grow an array with `push`:

        ```javascript
        const plan = [];
        plan.push("attack");
        ```
        ''', '''
        Typing 12 moves by hand is tedious. Let a **loop** build the plan. The loop counts 1 to 12, and `%` spots every 3rd turn:

        ```javascript
        function battlePlan() {
          const plan = [];
          for (let turn = 1; turn <= 12; turn++) {
            if (turn % 3 === 0) {
              plan.push("dodge");
            } else {
              plan.push("attack");
            }
          }
          return plan;
        }
        ```
        '''),
      '''
      def battle_plan():
          plan = []
          # Build 12 moves: dodge on every 3rd turn, attack on the others
          return plan
      ''', '''
      function battlePlan() {
        const plan = [];
        // Build 12 moves: dodge on every 3rd turn, attack on the others
        return plan;
      }
      ''', '''
      def battle_plan():
          plan = []
          for turn in range(1, 13):
              if turn % 3 == 0:
                  plan.append("dodge")
              else:
                  plan.append("attack")
          return plan
      ''', '''
      function battlePlan() {
        const plan = [];
        for (let turn = 1; turn <= 12; turn++) {
          if (turn % 3 === 0) {
            plan.push("dodge");
          } else {
            plan.push("attack");
          }
        }
        return plan;
      }
      ''',
      "Loop turn from 1 to 12 and add to the plan each time.", "Loop turn from 1 to 12 and push to the plan each time.",
      [D("sensei", "The troll's pattern never changes. So do not react. Plan."),
       D("kai", "Like writing a script before the fight?"),
       D("sensei", "A list of moves, built by a loop. That is a plan.")],
      "Make the plan shorter (change 13 to 4 in Python, or 12 to 3 in JavaScript). What does the log say when the plan runs out?",
      entry={"python": "battle_plan", "javascript": "battlePlan"}, hpStar=0.4)

# 15 ─ act 2 boss
level(15, "Boss: Forest Warden", "Everything together",
      "The Forest Warden guards the way to the caves. Bark armor, heavy swings, and a mountain of HP.",
      "Dodge the wind-up, heal when low, poison, throw shurikens, attack the rest.",
      {"mode": "action", "biome": F, "hero": {"hp": 44, "potions": 2}, "enemies": [E("Forest Warden", "treant", 90, 5, period=4, armor="both")], "maxTurns": 24}, 15,
      steps('''
        The Warden halves both slashes and shurikens, so **poison** does the heavy lifting. Put the rules in priority order, most urgent first:

        1. Warden is charging: dodge.
        2. Kai is low and has a potion: heal.
        3. Warden is clean and Kai has energy: poison.
        4. Kai has energy: shuriken.
        5. Otherwise: attack.
        '''),
      steps('''
        The Warden halves both slashes and shurikens, so **poison** does the heavy lifting. Put the rules in priority order, most urgent first:

        1. Warden is charging: dodge.
        2. Kai is low and has a potion: heal.
        3. Warden is clean and Kai has energy: poison.
        4. Kai has energy: shuriken.
        5. Otherwise: attack.
        '''),
      '''
      def choose_action(hero, enemy):
          # 1. dodge when the Warden is charging
          # 2. heal when hp <= 15 and a potion is left
          # 3. poison when it is not poisoned and Kai has 2+ energy
          # 4. shuriken when energy >= 2
          # 5. otherwise attack
          return "attack"
      ''', '''
      function chooseAction(hero, enemy) {
        // 1. dodge when the Warden is charging
        // 2. heal when hp <= 15 and a potion is left
        // 3. poison when it is not poisoned and Kai has 2+ energy
        // 4. shuriken when energy >= 2
        // 5. otherwise attack
        return "attack";
      }
      ''', '''
      def choose_action(hero, enemy):
          if enemy["charging"]:
              return "dodge"
          if hero["hp"] <= 15 and hero["potions"] > 0:
              return "heal"
          if enemy["poisoned"] == 0 and hero["energy"] >= 2:
              return "poison"
          if hero["energy"] >= 2:
              return "shuriken"
          return "attack"
      ''', '''
      function chooseAction(hero, enemy) {
        if (enemy.charging) {
          return "dodge";
        }
        if (hero.hp <= 15 && hero.potions > 0) {
          return "heal";
        }
        if (enemy.poisoned === 0 && hero.energy >= 2) {
          return "poison";
        }
        if (hero.energy >= 2) {
          return "shuriken";
        }
        return "attack";
      }
      ''',
      "Five ifs, in the order of the list.", "Five ifs, in the order of the list.",
      [D("treant", "Turn back, little ninja. These woods are mine.", name="Forest Warden"),
       D("sensei", "Its bark armor halves blades. Poison ignores armor."),
       D("kai", "Rules in the right order. I've got this.")],
      "Move the poison rule below the shuriken rule. How does the fight change?", hpStar=0.3)

# 16 ─ dictionaries
level(16, "Know Your Enemy", "Dictionaries",
      "The Crystal Caves. Every creature here has a weak spot, and a smart ninja knows them all.",
      "Fill in the BEST_MOVE table, then look up each enemy by name.",
      {"mode": "action", "biome": C, "hero": {"hp": 30, "energy": 3}, "enemies": [
          E("Crystal Bat", "bat", 20, 4, weak="shuriken"),
          E("Rock Golem", "golem", 42, 4, armor="shuriken", weak="attack"),
          E("Glow Slime", "slime", 28, 3, weak="shuriken")], "maxTurns": 20}, 6,
      steps('''
        Three enemies, three different answers. A **dictionary** stores pairs: a **key** you look up and the **value** you get back.

        ```python
        BEST_MOVE = {
            "Crystal Bat": "shuriken",
            "Rock Golem": "attack",
        }
        BEST_MOVE["Rock Golem"]            # "attack"
        BEST_MOVE.get("Mystery", "attack") # "attack" (a default when the key is missing)
        ```
        ''', '''
        **The bestiary.** Weak spots take **double** damage, armor takes **half**:

        - **Crystal Bat:** weak to shuriken.
        - **Rock Golem:** armored against shuriken, weak to slashes.
        - **Glow Slime:** weak to shuriken.

        A shuriken needs 2 energy, so fall back to `"attack"` when Kai has less.
        '''),
      steps('''
        Three enemies, three different answers. An **object** stores pairs: a **key** you look up and the **value** you get back.

        ```javascript
        const BEST_MOVE = {
          "Crystal Bat": "shuriken",
          "Rock Golem": "attack",
        };
        BEST_MOVE["Rock Golem"];        // "attack"
        BEST_MOVE["Mystery"] || "attack"; // "attack" (a default when the key is missing)
        ```
        ''', '''
        **The bestiary.** Weak spots take **double** damage, armor takes **half**:

        - **Crystal Bat:** weak to shuriken.
        - **Rock Golem:** armored against shuriken, weak to slashes.
        - **Glow Slime:** weak to shuriken.

        A shuriken needs 2 energy, so fall back to `"attack"` when Kai has less.
        '''),
      '''
      BEST_MOVE = {
          # "Enemy Name": "move",
      }

      def choose_action(hero, enemy):
          move = BEST_MOVE.get(enemy["name"], "attack")
          # A shuriken needs 2 energy: attack instead when Kai has less.
          return move
      ''', '''
      const BEST_MOVE = {
        // "Enemy Name": "move",
      };

      function chooseAction(hero, enemy) {
        const move = BEST_MOVE[enemy.name] || "attack";
        // A shuriken needs 2 energy: attack instead when Kai has less.
        return move;
      }
      ''', '''
      BEST_MOVE = {
          "Crystal Bat": "shuriken",
          "Rock Golem": "attack",
          "Glow Slime": "shuriken",
      }

      def choose_action(hero, enemy):
          move = BEST_MOVE.get(enemy["name"], "attack")
          if move == "shuriken" and hero["energy"] < 2:
              return "attack"
          return move
      ''', '''
      const BEST_MOVE = {
        "Crystal Bat": "shuriken",
        "Rock Golem": "attack",
        "Glow Slime": "shuriken",
      };

      function chooseAction(hero, enemy) {
        const move = BEST_MOVE[enemy.name] || "attack";
        if (move === "shuriken" && hero.energy < 2) {
          return "attack";
        }
        return move;
      }
      ''',
      "Bat: shuriken. Golem: attack. Slime: shuriken. Then check the energy.", "Bat: shuriken. Golem: attack. Slime: shuriken. Then check the energy.",
      [D("sensei", "The Crystal Caves. Creatures here have weak spots."),
       D("kai", "How do I remember them all?"),
       D("sensei", "You don't. You write them in a dictionary: a lookup table from name to answer.")],
      'Change the Rock Golem entry to "shuriken". Look for "(armored)" in the battle log.', hpStar=0.5)

# 17 ─ memory (parry)
level(17, "Remember Me", "Remembering the last move",
      "The Mirror Wraith copies every trick it sees twice. Repeat a move and it simply parries.",
      "Never repeat last turn's move.",
      {"mode": "action", "biome": C, "hero": {"hp": 40, "potions": 1}, "enemies": [E("Mirror Wraith", "crystal", 60, 4)], "maxTurns": 20, "parry": True}, 8,
      steps('''
        Look closely at the log: when Kai attacks twice in a row, the Wraith **parries** the second one, and nothing lands. To avoid repeating a move, your code has to **remember** the last one. That means state again:

        ```python
        last = ""

        def choose_action(hero, enemy):
            global last
            move = "attack"
            last = move      # remember for next turn
            return move
        ```
        ''', '''
        Pick a move that is different from `last`, in order of preference: shuriken (if Kai has the energy), then attack, then block as a safe filler:

        ```python
        if last != "shuriken" and hero["energy"] >= 2:
            move = "shuriken"
        elif last != "attack":
            move = "attack"
        else:
            move = "block"
        ```

        Blocking is never parried, so it is a useful filler.
        '''),
      steps('''
        Look closely at the log: when Kai attacks twice in a row, the Wraith **parries** the second one, and nothing lands. To avoid repeating a move, your code has to **remember** the last one. That means state again:

        ```javascript
        let last = "";

        function chooseAction(hero, enemy) {
          const move = "attack";
          last = move;      // remember for next turn
          return move;
        }
        ```
        ''', '''
        Pick a move that is different from `last`, in order of preference: shuriken (if Kai has the energy), then attack, then block as a safe filler:

        ```javascript
        if (last !== "shuriken" && hero.energy >= 2) {
          move = "shuriken";
        } else if (last !== "attack") {
          move = "attack";
        } else {
          move = "block";
        }
        ```

        Blocking is never parried, so it is a useful filler.
        '''),
      '''
      last = ""

      def choose_action(hero, enemy):
          global last
          # Never repeat last turn's move.
          # Prefer shuriken (if Kai has energy), then attack, then block.
          move = "attack"
          last = move
          return move
      ''', '''
      let last = "";

      function chooseAction(hero, enemy) {
        // Never repeat last turn's move.
        // Prefer shuriken (if Kai has energy), then attack, then block.
        const move = "attack";
        last = move;
        return move;
      }
      ''', '''
      last = ""

      def choose_action(hero, enemy):
          global last
          if last != "shuriken" and hero["energy"] >= 2:
              move = "shuriken"
          elif last != "attack":
              move = "attack"
          else:
              move = "block"
          last = move
          return move
      ''', '''
      let last = "";

      function chooseAction(hero, enemy) {
        let move;
        if (last !== "shuriken" && hero.energy >= 2) {
          move = "shuriken";
        } else if (last !== "attack") {
          move = "attack";
        } else {
          move = "block";
        }
        last = move;
        return move;
      }
      ''',
      'Compare last with each move before you choose it. Do not forget to update last.', 'Compare last with each move before you choose it. Do not forget to update last.',
      [D("crystal", "I copy every trick I see... twice.", name="Mirror Wraith"),
       D("sensei", "Repeat a move and it will parry. Never use the same move two turns in a row."),
       D("kai", "So I need to remember what I did last turn.")],
      "Delete the line that updates last and read the battle log. What does the Wraith do now?", hpStar=0.3)

# 18 ─ classes
level(18, "Kai the Class", "Classes and objects",
      "A Crystal Golem fights in a pattern you can't see. Time to give Kai a real memory.",
      "Finish the Brain class: count turns, dodge on every 3rd, heal when low, shuriken, then attack.",
      {"mode": "action", "biome": C, "hero": {"hp": 40, "potions": 2}, "enemies": [E("Crystal Golem", "crystal", 56, 4, period=3, hideCharging=True)], "maxTurns": 20}, 7,
      steps('''
        A **class** bundles **data** and the **functions** that use it into one thing. `Brain` will hold the turn counter and a method that decides:

        ```python
        class Brain:
            def __init__(self):
                self.turn = 0          # data this brain remembers

            def choose(self, hero, enemy):
                self.turn += 1         # a method that uses and updates it
                return "attack"
        ```

        `__init__` runs when you create one. `self` means "this particular brain".
        ''', '''
        Create **one** brain outside the function, then let `choose_action` hand over the decision:

        ```python
        brain = Brain()

        def choose_action(hero, enemy):
            return brain.choose(hero, enemy)
        ```

        This is how real game characters are built: one object per character, each with its own memory.
        '''),
      steps('''
        A **class** bundles **data** and the **functions** that use it into one thing. `Brain` will hold the turn counter and a method that decides:

        ```javascript
        class Brain {
          constructor() {
            this.turn = 0;           // data this brain remembers
          }

          choose(hero, enemy) {
            this.turn += 1;          // a method that uses and updates it
            return "attack";
          }
        }
        ```

        `constructor` runs when you create one. `this` means "this particular brain".
        ''', '''
        Create **one** brain outside the function, then let `chooseAction` hand over the decision:

        ```javascript
        const brain = new Brain();

        function chooseAction(hero, enemy) {
          return brain.choose(hero, enemy);
        }
        ```

        This is how real game characters are built: one object per character, each with its own memory.
        '''),
      '''
      class Brain:
          def __init__(self):
              self.turn = 0

          def choose(self, hero, enemy):
              self.turn += 1
              # dodge on every 3rd turn
              # heal when hp <= 15 and a potion is left
              # shuriken when energy >= 2
              # otherwise attack
              return "attack"

      brain = Brain()

      def choose_action(hero, enemy):
          return brain.choose(hero, enemy)
      ''', '''
      class Brain {
        constructor() {
          this.turn = 0;
        }

        choose(hero, enemy) {
          this.turn += 1;
          // dodge on every 3rd turn
          // heal when hp <= 15 and a potion is left
          // shuriken when energy >= 2
          // otherwise attack
          return "attack";
        }
      }

      const brain = new Brain();

      function chooseAction(hero, enemy) {
        return brain.choose(hero, enemy);
      }
      ''', '''
      class Brain:
          def __init__(self):
              self.turn = 0

          def choose(self, hero, enemy):
              self.turn += 1
              if self.turn % 3 == 0:
                  return "dodge"
              if hero["hp"] <= 15 and hero["potions"] > 0:
                  return "heal"
              if hero["energy"] >= 2:
                  return "shuriken"
              return "attack"

      brain = Brain()

      def choose_action(hero, enemy):
          return brain.choose(hero, enemy)
      ''', '''
      class Brain {
        constructor() {
          this.turn = 0;
        }

        choose(hero, enemy) {
          this.turn += 1;
          if (this.turn % 3 === 0) {
            return "dodge";
          }
          if (hero.hp <= 15 && hero.potions > 0) {
            return "heal";
          }
          if (hero.energy >= 2) {
            return "shuriken";
          }
          return "attack";
        }
      }

      const brain = new Brain();

      function chooseAction(hero, enemy) {
        return brain.choose(hero, enemy);
      }
      ''',
      "Write the rules inside choose, and use self.turn for the counter.", "Write the rules inside choose, and use this.turn for the counter.",
      [D("golem", "Your ninja forgets everything between turns. Mine does not.", name="Crystal Golem"),
       D("sensei", "Then give Kai a memory he cannot lose."),
       D("kai", "A class that holds my state and my rules together.")],
      'Add a second fact to the Brain: remember Kai\'s last move in self.last (this.last in JavaScript). Objects can hold as many facts as you need.')

# 19 ─ gauntlet
level(19, "The Gauntlet", "Combining dictionaries and rules",
      "Three creatures in a row, no rest between fights. Use everything you know.",
      "Dodge the golem's wind-ups, heal when low, and use the best move for each enemy.",
      {"mode": "action", "biome": C, "hero": {"hp": 44, "potions": 2, "energy": 2}, "enemies": [
          E("Crystal Bat", "bat", 20, 4, weak="shuriken"),
          E("Rock Golem", "golem", 42, 4, armor="shuriken", weak="attack", period=3),
          E("Glow Slime", "slime", 24, 5, weak="shuriken")], "maxTurns": 24}, 7,
      steps('''
        You now have every tool. A gauntlet is just a fight where the enemy **changes**, so a function that reads `enemy["name"]` still works for all three. The table is ready for you:

        ```python
        BEST_MOVE = {
            "Crystal Bat": "shuriken",
            "Rock Golem": "attack",
            "Glow Slime": "shuriken",
        }
        ```
        ''', '''
        Order the rules by urgency:

        1. The enemy is charging: dodge.
        2. Kai is low and has a potion: heal.
        3. Otherwise use the table. If the table says "shuriken" but Kai has less than 2 energy, attack.
        '''),
      steps('''
        You now have every tool. A gauntlet is just a fight where the enemy **changes**, so a function that reads `enemy.name` still works for all three. The table is ready for you:

        ```javascript
        const BEST_MOVE = {
          "Crystal Bat": "shuriken",
          "Rock Golem": "attack",
          "Glow Slime": "shuriken",
        };
        ```
        ''', '''
        Order the rules by urgency:

        1. The enemy is charging: dodge.
        2. Kai is low and has a potion: heal.
        3. Otherwise use the table. If the table says "shuriken" but Kai has less than 2 energy, attack.
        '''),
      '''
      BEST_MOVE = {
          "Crystal Bat": "shuriken",
          "Rock Golem": "attack",
          "Glow Slime": "shuriken",
      }

      def choose_action(hero, enemy):
          # 1. dodge when charging
          # 2. heal when hp <= 15 and potions are left
          # 3. use BEST_MOVE for this enemy (attack when a shuriken has no energy)
          return "attack"
      ''', '''
      const BEST_MOVE = {
        "Crystal Bat": "shuriken",
        "Rock Golem": "attack",
        "Glow Slime": "shuriken",
      };

      function chooseAction(hero, enemy) {
        // 1. dodge when charging
        // 2. heal when hp <= 15 and potions are left
        // 3. use BEST_MOVE for this enemy (attack when a shuriken has no energy)
        return "attack";
      }
      ''', '''
      BEST_MOVE = {
          "Crystal Bat": "shuriken",
          "Rock Golem": "attack",
          "Glow Slime": "shuriken",
      }

      def choose_action(hero, enemy):
          if enemy["charging"]:
              return "dodge"
          if hero["hp"] <= 15 and hero["potions"] > 0:
              return "heal"
          move = BEST_MOVE.get(enemy["name"], "attack")
          if move == "shuriken" and hero["energy"] < 2:
              return "attack"
          return move
      ''', '''
      const BEST_MOVE = {
        "Crystal Bat": "shuriken",
        "Rock Golem": "attack",
        "Glow Slime": "shuriken",
      };

      function chooseAction(hero, enemy) {
        if (enemy.charging) {
          return "dodge";
        }
        if (hero.hp <= 15 && hero.potions > 0) {
          return "heal";
        }
        const move = BEST_MOVE[enemy.name] || "attack";
        if (move === "shuriken" && hero.energy < 2) {
          return "attack";
        }
        return move;
      }
      ''',
      "Dodge first, heal second, then look up the move.", "Dodge first, heal second, then look up the move.",
      [D("sensei", "Three in a row. No rest between fights."),
       D("kai", "And a different weak spot every time."),
       D("sensei", "Your dictionary remembers them. Your ifs keep you alive.")],
      "Take the dodge rule out. Which enemy punishes it?")

# 20 ─ final boss
level(20, "Final Boss: Crystal Dragon", "Everything together",
      "The Crystal Dragon sleeps at the heart of the caves. Its scales shrug off blades. Shurikens are its weakness.",
      "Win with everything you know.",
      {"mode": "action", "biome": C, "hero": {"hp": 50, "potions": 3, "energy": 2}, "enemies": [E("Crystal Dragon", "dragon", 120, 5, period=4, armor="attack", weak="shuriken")], "maxTurns": 28}, 9,
      steps('''
        The Dragon takes **half** from slashes but **double** from shurikens, so Kai's best loop is: block to charge up (+2 energy), then throw a shuriken, again and again. Wrap it with the rules you already trust:

        1. The Dragon is charging: dodge.
        2. Kai is low and has a potion: heal.
        3. Kai has energy: shuriken.
        4. Otherwise: block to recharge.
        '''),
      steps('''
        The Dragon takes **half** from slashes but **double** from shurikens, so Kai's best loop is: block to charge up (+2 energy), then throw a shuriken, again and again. Wrap it with the rules you already trust:

        1. The Dragon is charging: dodge.
        2. Kai is low and has a potion: heal.
        3. Kai has energy: shuriken.
        4. Otherwise: block to recharge.
        '''),
      '''
      def choose_action(hero, enemy):
          # 1. dodge when charging
          # 2. heal when hp <= 16 and a potion is left
          # 3. shuriken when energy >= 2
          # 4. otherwise block
          return "attack"
      ''', '''
      function chooseAction(hero, enemy) {
        // 1. dodge when charging
        // 2. heal when hp <= 16 and a potion is left
        // 3. shuriken when energy >= 2
        // 4. otherwise block
        return "attack";
      }
      ''', '''
      def choose_action(hero, enemy):
          if enemy["charging"]:
              return "dodge"
          if hero["hp"] <= 16 and hero["potions"] > 0:
              return "heal"
          if hero["energy"] >= 2:
              return "shuriken"
          return "block"
      ''', '''
      function chooseAction(hero, enemy) {
        if (enemy.charging) {
          return "dodge";
        }
        if (hero.hp <= 16 && hero.potions > 0) {
          return "heal";
        }
        if (hero.energy >= 2) {
          return "shuriken";
        }
        return "block";
      }
      ''',
      "Four ifs in order. The last move should be block.", "Four ifs in order. The last move should be block.",
      [D("dragon", "None have passed my caves. None ever will.", name="Crystal Dragon"),
       D("sensei", "You are not the ninja who entered the snow, Kai. You write the rules now."),
       D("kai", "Then let's write the last one.")],
      "Swap block for attack in the final rule. How much slower does the fight get?")


def main():
    with open(PATH) as f:
        data = json.load(f)
    duel = [l for l in data["duel"] if l["n"] <= 7]
    for l in duel:
        patch = OLD[l["n"]]
        l["act"] = 1
        l["cfg"]["biome"] = "snow"
        l["dialogue"] = patch["dialogue"]
        l["tryIt"] = patch["tryIt"]
    # the enemy view gained `atk` and `poisoned`: tell the first lesson about the full moves list
    data["duel"] = duel + NEW
    with open(PATH, "w") as f:
        json.dump(data, f, indent=1, ensure_ascii=False)
        f.write("\n")
    print("duel levels:", len(data["duel"]))
    # difficulty tiers + lesson-chest prerequisites live in add_tiers.py; re-apply them so a re-run never drops them
    import runpy
    runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)), "add_tiers.py"))


if __name__ == "__main__":
    main()
