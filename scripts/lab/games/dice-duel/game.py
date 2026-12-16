import random

random.seed(3)

# ---------- TRY CHANGING THESE ----------
rounds = 5
sides = 6                 # try a 20-sided die
# ----------------------------------------

scores = {"Kai": 0, "Rusty": 0}

for round_number in range(1, rounds + 1):
    for player in scores:
        roll = random.randint(1, sides)
        scores[player] += roll
        note = " 🔥 max roll!" if roll == sides else ""
        print(f"Round {round_number}: {player} rolls {roll}{note}")
    print("   totals:", scores)

winner = max(scores, key=scores.get)
print()
if scores["Kai"] == scores["Rusty"]:
    print("It's a tie!")
else:
    print(f"🏆 {winner} wins with {scores[winner]} points")
