#!/usr/bin/env python3
"""Adds `level` (beginner|medium|hard) and `needs` (chest ids that must be opened first) to every quest level.
Run AFTER add_story_levels.py:  python3 scripts/quest/add_tiers.py"""
import json, os
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "lib", "play", "quest.json")
d = json.load(open(P))

def duel_level(n): return "beginner" if n <= 7 else "medium" if n <= 15 else "hard"
LEVEL = {
  "duel": duel_level,
  "forge": lambda n: "medium" if n <= 3 else "hard",
  "shop": lambda n: "beginner" if n <= 2 else "medium" if n <= 5 else "hard",
}
# A level is never rated easier than the lessons it needs.
RANK = {"beginner": 0, "medium": 1, "hard": 2}
CHESTS = {c["id"]: c for c in json.load(open(os.path.join(os.path.dirname(P), "chests.json")))}
# chest ids: 11 First Spell, 1 Variables, 2 Strings, 3 Numbers, 4 if/else, 5 Booleans, 6 Functions,
#            7 Lists, 8 Loops, 9 Dictionaries, 10 Final Vault, 17 Classes
NEEDS = {
  "duel": {1: [11, 1, 2], 2: [4], 3: [5], 4: [4, 14], 5: [5, 6], 6: [7, 8], 7: [8], 8: [3], 11: [6], 12: [8], 13: [6],
           14: [7, 8], 16: [9], 17: [6], 18: [17], 19: [15, 16], 20: [10]},
  "forge": {1: [4], 2: [5], 3: [3], 4: [6], 5: [3], 6: [6], 7: [3], 8: [7, 19]},  # 19 = Sorting chest (needed for the high-score table)
  "shop": {1: [3, 12], 2: [2, 13], 3: [5], 4: [8], 5: [7], 6: [9, 15]},
}
for track, levels in d.items():
    for l in levels:
        l["needs"] = NEEDS[track].get(l["n"], [])
        l["level"] = max([LEVEL[track](l["n"])] + [CHESTS[n]["level"] for n in l["needs"]], key=RANK.get)
json.dump(d, open(P, "w"), indent=1, ensure_ascii=False)
open(P, "a").write("\n")
print({t: [(l["n"], l["level"][0], l["needs"]) for l in v][:3] for t, v in d.items()})
