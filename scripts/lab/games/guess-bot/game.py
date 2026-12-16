import random

random.seed(7)            # same "random" numbers every run, so results are comparable

# ---------- TRY CHANGING THESE ----------
low, high = 1, 100        # try 1 and 1000: how many more guesses does the bot need?
# ----------------------------------------

secret = random.randint(low, high)
print(f"I'm thinking of a number between {low} and {high}...")

guesses = 0
while True:
    guess = (low + high) // 2        # the bot always guesses the middle
    guesses += 1
    if guess == secret:
        print(f"Guess #{guesses}: {guess} -> 🎉 Got it!")
        break
    elif guess < secret:
        print(f"Guess #{guesses}: {guess} -> too low")
        low = guess + 1
    else:
        print(f"Guess #{guesses}: {guess} -> too high")
        high = guess - 1

print(f"The bot needed {guesses} guesses.")
