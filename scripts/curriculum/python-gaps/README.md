# Python curriculum gaps

Eight new Python units (82 new lessons, quizzes and challenges) that close the gaps found by comparing VibePath with W3Schools, Codecademy "Learn Python 3" and Mimo "Learn Python in 14 steps".

**Nothing here has been applied to the database.** The files are ready to review and run.

## What was added

| Order | Unit | Lessons | Quizzes | Challenges | Tests |
| --- | --- | --- | --- | --- | --- |
| 5 | User Input & Output | 3 | 2 | 3 | 17 |
| 9 | Functions, Level 2 | 6 | 2 | 5 | 28 |
| 10 | Iterators & Generators | 4 | 2 | 3 | 16 |
| 12 | Errors & Exceptions | 4 | 2 | 4 | 26 |
| 14 | Practical Standard Library | 5 | 2 | 3 | 18 |
| 16 | Clean Code & Testing | 4 | 2 | 3 | 25 |
| 18 | Guided Mini Projects | 9 | 1 | 9 | 50 |
| 19 | Python for Data and AI | 3 | 1 | 0 | 0 |
| | **Total** | **38** | **14** | **30** | **180** |

Notes on the content:

- Challenges grade a function called `solution(...)`, the same as the existing ones. Anything that would be random, current or interactive (`input()`, `random`, today's date) is passed in as a parameter, so the answers are exact.
- Shell commands (`pip`, `python -m venv`, `pytest`) and the NumPy, pandas and Matplotlib examples are shown as cards but never executed or graded.
- Python for Data and AI is a preview: cards and a quiz, with pointers to the sections of `/cheatsheet/python`.
- Challenge solutions are **not** shipped in the lesson JSON. They are in `solutions.json`, keyed by lesson id, for review.

## Migration plan

Existing lesson ids are untouched, so `user_progress` stays valid. Only the `display_order` of seven existing units changes (set to absolute values, so re-running does nothing more).

| Order | Unit |
| --- | --- |
| 1 to 4 | Basics, Variables & Type Conversions, Data Types & Structures, Flow Control (unchanged) |
| 5 | **User Input & Output** (new) |
| 6 | Functions & Logic (was 5) |
| 7 | Strings & List Operations (was 6) |
| 8 | Tuples, Dictionaries, & Sets (was 7) |
| 9 | **Functions, Level 2** (new) |
| 10 | **Iterators & Generators** (new) |
| 11 | Object-Oriented Programming (was 8) |
| 12 | **Errors & Exceptions** (new) |
| 13 | Modules & APIs (was 9) |
| 14 | **Practical Standard Library** (new) |
| 15 | Working With Private APIs (was 10) |
| 16 | **Clean Code & Testing** (new) |
| 17 | Projects & Real-World Use (was 11) |
| 18 | **Guided Mini Projects** (new) |
| 19 | **Python for Data and AI** (new) |

New ids: units `00000000-0000-0002-0001-0000000000{12..19}`, lessons `00000000-0000-0007-00UU-0000000000LL` (UU = unit number, LL = position in the unit).

## Verify

```
node build.mjs
```

This runs every lesson snippet, quiz claim, challenge solution and starter under `python3` (3.9) and `/opt/homebrew/bin/python3.11` (override with `PYTHON_BINS=a,b`). A challenge passes only if the solution matches every expected output, and the starter fails at least one test. Any problem stops the build before files are written. On success it regenerates `content.json`, `solutions.json`, `import.sql` and `rollback.sql`.

`node audit.mjs <unit file>` prints each runnable card's `# comment` lines next to the real output, to check comments by eye.

## Apply

1. Take a Supabase backup or snapshot first. The project auto-pauses when idle, so restore it if needed.
2. Run `import.sql` (SQL editor, or `psql -f import.sql`). It is one transaction with checks at the end (8 new units, 82 new lessons, no two Python units with the same `display_order`), so it applies fully or not at all. It is idempotent.
3. Open `/learn` and `/roadmap` and check the new order.

## Roll back

Run `rollback.sql`. It deletes exactly the 8 units and 82 lessons that were added and restores the old `display_order` values. Progress that learners made on the **new** lessons is deleted with them (`ON DELETE CASCADE`); progress on existing lessons is untouched.

## Files

`lib.mjs` (node constructors), `verifyUnits.mjs` (the checks), `audit.mjs`, `units/*.mjs` (the content), `build.mjs`, `content.json`, `solutions.json`, `import.sql`, `rollback.sql`.
