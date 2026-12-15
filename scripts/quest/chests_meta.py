"""Difficulty level, prerequisites, display order and answer balancing for every chest. Runs LAST in build_chests.py."""
import random

# display order = the learning path (beginner -> medium -> hard)
ORDER = [11, 1, 2, 3, 12, 13, 4, 5, 14, 6,   # beginner
         7, 8, 9, 15, 16,                      # medium
         17, 18, 19, 10]                       # hard
LEVEL = {**{i: "beginner" for i in (11, 1, 2, 3, 12, 13, 4, 5, 14, 6)},
         **{i: "medium" for i in (7, 8, 9, 15, 16)},
         **{i: "hard" for i in (17, 18, 19, 10)}}
# chests that must be opened first
NEEDS = {11: [], 1: [11], 2: [1], 3: [1], 12: [2, 3], 13: [2], 4: [3], 5: [4], 14: [4], 6: [4],
         7: [4], 8: [7], 9: [7], 15: [9], 16: [8, 9], 17: [6, 9], 18: [6, 8], 19: [6, 7], 10: [17, 18, 19]}


def balance_answers(chests):
    """Stops 'always pick the first/second option' from working: moves each correct answer to a seeded random slot
    (swap with the option there). Deterministic and idempotent, so re-running the build never reshuffles."""
    for c in chests:
        for lang in ("python", "javascript"):
            base = random.Random(f"{c['id']}:{lang}").randrange(12)  # seeded start, then rotate: consecutive questions differ
            for qi, q in enumerate(c[lang]["quiz"]):
                target = (base + qi) % len(q["options"])
                a = q["answer"]
                if a != target:
                    q["options"][a], q["options"][target] = q["options"][target], q["options"][a]
                    q["answer"] = target


def apply(chests):
    ids = {c["id"] for c in chests}
    missing = set(ORDER) - ids
    assert not missing, f"chests missing for ids {sorted(missing)}"
    assert ids == set(ORDER), f"unexpected chest ids {sorted(ids - set(ORDER))}"
    for c in chests:
        c["level"] = LEVEL[c["id"]]
        c["needs"] = NEEDS[c["id"]]
        c["order"] = ORDER.index(c["id"]) + 1
    chests.sort(key=lambda c: c["order"])
    balance_answers(chests)
