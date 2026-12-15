"""Harder quiz questions appended to the existing chests (medium: +1 each for 7-9, hard: +2 for 10)."""
from chests_lib import Q, extend_quiz

WHAT = "What does this print?"


def apply(chests):
    # ---- 7: lists (medium) -------------------------------------------------
    extend_quiz(chests, 7, [Q(WHAT, ["99", "102", "5", "Error"], 2,
        "`a[1:4]` makes a NEW list `[2, 3, 4]`, so changing `b[0]` does not touch `a`. `a[1]` is still 2 and `len(b)` is 3, so the sum is 5.",
        code='''
        a = [1, 2, 3, 4, 5]
        b = a[1:4]
        b[0] = 99
        print(a[1] + len(b))
        ''')],
        [Q(WHAT, ["102", "4", "5", "Error"], 2,
        "`a.slice(1, 4)` makes a NEW array `[2, 3, 4]`, so changing `b[0]` does not touch `a`. `a[1]` is still 2 and `b.length` is 3, so the sum is 5.",
        code='''
        const a = [1, 2, 3, 4, 5];
        const b = a.slice(1, 4);
        b[0] = 99;
        console.log(a[1] + b.length);
        ''')])
    # ---- 8: loops (medium) -------------------------------------------------
    extend_quiz(chests, 8, [Q(WHAT, ["6", "4", "5", "3"], 3,
        "`range(1, 6)` gives 1..5. Odd i subtracts 1, even i adds i: 1 -> -1, 2 -> 1, 3 -> 0, 4 -> 4, 5 -> 3.",
        code='''
        total = 0
        for i in range(1, 6):
            if i % 2 == 0:
                total += i
            else:
                total -= 1
        print(total)
        ''')],
        [Q(WHAT, ["6", "4", "5", "3"], 3,
        "The loop runs for i = 1..5. Odd i subtracts 1, even i adds i: 1 -> -1, 2 -> 1, 3 -> 0, 4 -> 4, 5 -> 3.",
        code='''
        let total = 0;
        for (let i = 1; i <= 5; i++) {
          if (i % 2 === 0) {
            total += i;
          } else {
            total -= 1;
          }
        }
        console.log(total);
        ''')])
    # ---- 9: dictionaries / objects (medium) --------------------------------
    extend_quiz(chests, 9, [Q(WHAT, ["2 4", "3 3", "3 4", "Error"], 2,
        "`get(item, 0)` gives 0 for a missing key. gem goes 2 -> 3 -> 4, and `key` is added with 1, so there are 3 keys and gem is 4.",
        code='''
        inv = {"gem": 2, "map": 1}
        for item in ["gem", "key", "gem"]:
            inv[item] = inv.get(item, 0) + 1
        print(len(inv), inv["gem"])
        ''')],
        [Q(WHAT, ["2 4", "3 3", "3 4", "Error"], 2,
        "`inv[item] || 0` gives 0 for a missing key. gem goes 2 -> 3 -> 4, and `key` is added with 1, so there are 3 keys and gem is 4.",
        code='''
        const inv = { gem: 2, map: 1 };
        for (const item of ["gem", "key", "gem"]) {
          inv[item] = (inv[item] || 0) + 1;
        }
        console.log(Object.keys(inv).length + " " + inv.gem);
        ''')])
    # ---- 10: the final vault (hard) ----------------------------------------
    extend_quiz(chests, 10, [
        Q(WHAT, ["7", "11", "8", "-1"], 0,
          "For `[3, 8, 12]` the loop returns at the FIRST number above 5, which is 8 (it never looks at 12). For `[]` the loop body never runs, so it returns -1. 8 + -1 = 7.",
          code='''
          def first_big(nums, limit):
              for n in nums:
                  if n > limit:
                      return n
              return -1

          print(first_big([3, 8, 12], 5) + first_big([], 5))
          '''),
        Q(WHAT, ["3", "1", "2", "Error"], 2,
          "`add_bonus(squad, ...)` appends to the very same list, so `squad` grows to 2. `squad[:]` is a copy, so the second call only grows the copy. `squad` stays at 2.",
          code='''
          def add_bonus(team, bonus):
              team.append(bonus)
              return len(team)

          squad = ["Kai"]
          add_bonus(squad, "Mia")
          add_bonus(squad[:], "Rex")
          print(len(squad))
          ''')],
        [
        Q(WHAT, ["7", "11", "8", "-1"], 0,
          "For `[3, 8, 12]` the loop returns at the FIRST number above 5, which is 8 (it never looks at 12). For `[]` the loop body never runs, so it returns -1. 8 + -1 = 7.",
          code='''
          function firstBig(nums, limit) {
            for (const n of nums) {
              if (n > limit) {
                return n;
              }
            }
            return -1;
          }

          console.log(firstBig([3, 8, 12], 5) + firstBig([], 5));
          '''),
        Q(WHAT, ["3", "1", "2", "Error"], 2,
          "`addBonus(squad, ...)` pushes onto the very same array, so `squad` grows to 2. `squad.slice()` is a copy, so the second call only grows the copy. `squad` stays at 2.",
          code='''
          function addBonus(team, bonus) {
            team.push(bonus);
            return team.length;
          }

          const squad = ["Kai"];
          addBonus(squad, "Mia");
          addBonus(squad.slice(), "Rex");
          console.log(squad.length);
          ''')])
