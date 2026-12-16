#!/usr/bin/env python3
"""Adds Game Forge levels 7 (Combos) and 8 (High Score Table) to lib/play/quest.json. Idempotent: keeps forge n<=6,
re-appends 7 and 8, then re-applies tiers/prerequisites (add_tiers.py).
Run: python3 scripts/quest/add_forge_levels.py"""
import json, os, runpy

HERE = os.path.dirname(os.path.abspath(__file__))
PATH = os.path.join(HERE, "..", "..", "lib", "play", "quest.json")


def lang(py, js):
    return {"python": py, "javascript": js}


COMBOS = {
    "id": "forge-7", "track": "forge", "n": 7, "title": "Combos", "concept": "Streaks & caps",
    "story": "Catching one gem is nice. Catching ten in a row should feel amazing. Give Gem Dash a combo: the longer your streak, the more each gem is worth, until it tops out.",
    "goal": "Write the combo multiplier for a streak of catches.",
    "entry": lang("combo_multiplier", "comboMultiplier"),
    "instructions": "Return the score multiplier for a streak of good catches in a row. It starts at 1 and goes up by 1 for every 3 catches, but never above 4.",
    "tests": [
        {"d": "no streak yet", "py": {"i": "0", "o": "1"}, "js": {"i": "0", "o": "1"}},
        {"d": "still under 3", "py": {"i": "2", "o": "1"}, "js": {"i": "2", "o": "1"}},
        {"d": "three in a row", "py": {"i": "3", "o": "2"}, "js": {"i": "3", "o": "2"}},
        {"d": "seven in a row", "py": {"i": "7", "o": "3"}, "js": {"i": "7", "o": "3"}},
        {"d": "nine in a row hits the cap", "py": {"i": "9", "o": "4"}, "js": {"i": "9", "o": "4"}},
        {"d": "a huge streak stays capped", "py": {"i": "30", "o": "4"}, "js": {"i": "30", "o": "4"}},
    ],
    "effect": "combo",
    "lesson": lang(
        "A **streak** counts good catches in a row. The game resets it to 0 when you hit a bomb or miss a gem, and asks *your* function what the streak is worth.\n\n"
        "Two tools do all the work. `//` is **whole-number division** (it throws away the remainder), so `streak // 3` goes up by 1 every 3 catches. `min(a, b)` picks the smaller number, which makes a perfect **cap**:\n\n"
        "```python\ndef combo_multiplier(streak):\n    return min(1 + streak // 3, 4)\n```\n\n"
        "Streak 7 gives `7 // 3 = 2`, so `1 + 2 = 3`. Streak 30 would give 11, but `min` holds it at 4.",
        "A **streak** counts good catches in a row. The game resets it to 0 when you hit a bomb or miss a gem, and asks *your* function what the streak is worth.\n\n"
        "Two tools do all the work. `Math.floor(streak / 3)` is **whole-number division** (it drops the decimals), so it goes up by 1 every 3 catches. `Math.min(a, b)` picks the smaller number, which makes a perfect **cap**:\n\n"
        "```javascript\nfunction comboMultiplier(streak) {\n  return Math.min(1 + Math.floor(streak / 3), 4);\n}\n```\n\n"
        "Streak 7 gives `Math.floor(7 / 3) = 2`, so `1 + 2 = 3`. Streak 30 would give 11, but `Math.min` holds it at 4."),
    "starter": lang(
        "def combo_multiplier(streak):\n    # Start at 1, add 1 for every 3 catches, never more than 4\n    return 1",
        "function comboMultiplier(streak) {\n  // Start at 1, add 1 for every 3 catches, never more than 4\n  return 1;\n}"),
    "solution": lang(
        "def combo_multiplier(streak):\n    return min(1 + streak // 3, 4)",
        "function comboMultiplier(streak) {\n  return Math.min(1 + Math.floor(streak / 3), 4);\n}"),
    "hint": [
        "streak // 3 (Python) or Math.floor(streak / 3) (JavaScript) counts how many full groups of 3 you have.",
        "Add 1 to that, then use min / Math.min to stop at 4.",
    ],
    "usedIn": "Streak bonuses in games, 'days in a row' multipliers in habit apps, loyalty tiers and volume discounts with a ceiling",
}

SCORES = {
    "id": "forge-8", "track": "forge", "n": 8, "title": "High Score Table", "concept": "Sorting & trimming lists",
    "story": "A game needs something to beat. Keep a top-5 table of your best runs: when a game ends, your function decides who makes the board.",
    "goal": "Write the function that adds a score to the top-5 list.",
    "entry": lang("add_score", "addScore"),
    "instructions": "Return the new top-5 list: add the new score, sort it highest first, and keep only the best 5. Return a new list and leave the old one alone.",
    "tests": [
        {"d": "fits in the middle", "py": {"i": "[50, 30], 40", "o": "[50, 40, 30]"}, "js": {"i": "[50, 30], 40", "o": "[50,40,30]"}},
        {"d": "empty table", "py": {"i": "[], 10", "o": "[10]"}, "js": {"i": "[], 10", "o": "[10]"}},
        {"d": "bumps the last place off", "py": {"i": "[90, 80, 70, 60, 50], 65", "o": "[90, 80, 70, 65, 60]"}, "js": {"i": "[90, 80, 70, 60, 50], 65", "o": "[90,80,70,65,60]"}},
        {"d": "too low to make a full table", "py": {"i": "[90, 80, 70, 60, 50], 10", "o": "[90, 80, 70, 60, 50]"}, "js": {"i": "[90, 80, 70, 60, 50], 10", "o": "[90,80,70,60,50]"}},
        {"d": "a new number one", "py": {"i": "[90, 80, 70, 60, 50], 100", "o": "[100, 90, 80, 70, 60]"}, "js": {"i": "[90, 80, 70, 60, 50], 100", "o": "[100,90,80,70,60]"}},
        {"d": "ties are allowed", "py": {"i": "[40, 40], 40", "o": "[40, 40, 40]"}, "js": {"i": "[40, 40], 40", "o": "[40,40,40]"}},
        {"d": "numbers sort as numbers, not text", "py": {"i": "[100, 9], 25", "o": "[100, 25, 9]"}, "js": {"i": "[100, 9], 25", "o": "[100,25,9]"}},
    ],
    "effect": "scores",
    "lesson": lang(
        "A leaderboard is just three list moves: **add**, **sort**, **trim**.\n\n"
        "`scores + [new_score]` builds a *new* list with the score added (the old list is untouched). `sorted(x, reverse=True)` puts the biggest first. A **slice** `[:5]` keeps the first five items and quietly does nothing if there are fewer:\n\n"
        "```python\ndef add_score(scores, new_score):\n    return sorted(scores + [new_score], reverse=True)[:5]\n```\n\n"
        "When this passes, finish a game of Gem Dash and your own table appears, saved in this browser.",
        "A leaderboard is just three list moves: **add**, **sort**, **trim**.\n\n"
        "`[...scores, newScore]` builds a *new* array with the score added (the old one is untouched). `.sort((a, b) => b - a)` puts the biggest first. **Careful:** plain `.sort()` sorts numbers as *text*, so 100 lands before 9 for the wrong reason. A **slice** `.slice(0, 5)` keeps the first five items and quietly does nothing if there are fewer:\n\n"
        "```javascript\nfunction addScore(scores, newScore) {\n  return [...scores, newScore].sort((a, b) => b - a).slice(0, 5);\n}\n```\n\n"
        "When this passes, finish a game of Gem Dash and your own table appears, saved in this browser."),
    "starter": lang(
        "def add_score(scores, new_score):\n    # Add the score, sort highest first, keep only the best 5\n    return scores",
        "function addScore(scores, newScore) {\n  // Add the score, sort highest first, keep only the best 5\n  return scores;\n}"),
    "solution": lang(
        "def add_score(scores, new_score):\n    return sorted(scores + [new_score], reverse=True)[:5]",
        "function addScore(scores, newScore) {\n  return [...scores, newScore].sort((a, b) => b - a).slice(0, 5);\n}"),
    "hint": [
        "Build a new list that includes the new score first: scores + [new_score] (Python) or [...scores, newScore] (JavaScript).",
        "Sort it biggest-first: sorted(..., reverse=True) or .sort((a, b) => b - a), then keep five with a slice.",
    ],
    "usedIn": "Leaderboards and 'top 5' widgets: game scoreboards, best-selling products on a dashboard, a recently-played list",
}


def main():
    with open(PATH) as f:
        data = json.load(f)
    forge = [l for l in data["forge"] if l["n"] <= 6]
    six = forge[5]
    six["story"] = six["story"].replace("Last piece. ", "The core of the game is nearly done. ")
    tail = " Combos and the high-score table come next."
    for k in ("python", "javascript"):
        if tail not in six["lesson"][k]:
            six["lesson"][k] += tail
    data["forge"] = forge + [COMBOS, SCORES]
    with open(PATH, "w") as f:
        json.dump(data, f, indent=1, ensure_ascii=False)
        f.write("\n")
    print("forge levels:", len(data["forge"]))
    runpy.run_path(os.path.join(HERE, "add_tiers.py"))


if __name__ == "__main__":
    main()
