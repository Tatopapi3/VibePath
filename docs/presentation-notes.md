# VibePath: presentation notes

## One-line pitch
AI builds your app, a lesson explains every line it wrote, and a pixel-art game plus graded practice make the concepts stick, all in one product with no login.

## The problem
AI app builders (Lovable, Bolt, v0, Replit Agent) ship working code that beginners can't read. Learning apps (Mimo, Sololearn, Codecademy, CodeCombat) teach code that never turns into something you built. People bounce between the two.

## Where VibePath sits (competitor snapshot, Dec 2026 research)
| Product | What it does well | Gap VibePath fills |
| --- | --- | --- |
| Lovable / Bolt / v0 | Prompt to working app | No teaching mode; you can't learn from what it wrote |
| Replit | Closest: you can see and edit generated code | Not a structured curriculum or game |
| Codecademy ("AI Builder", https://www.codecademy.com/ai-builder) | Build apps with AI and learn how the code works | Paid, course-shaped; no game, no free-form builder |
| Mimo / Sololearn | Bite-size daily lessons, broad language paths | No app building |
| CodeCombat / CodenQuest | Game-based Python/JS | Aimed at younger learners; no AI builder |

Syllabus order (variables, conditionals, loops, functions, lists/dicts, classes) follows the standard intro sequence used by CS50-style Python courses; Python units were reordered to match.

## Demo script (about 5 minutes)
1. **Home** (`/`): the loop is visible: build, learn, play. Point at the live lesson count (pulled from the database).
2. **Builder** (`/build`): "a habit tracker with streaks". While it streams, say what is happening (Claude generating a single-file app).
3. **Explain**: click the lesson on the generated code. This is the differentiator.
4. **Curriculum** (`/learn`): open Python, show the unit structure: lessons, checkpoint quizzes, challenges. Open a challenge, press Run: tests are auto-graded in the browser (Pyodide for Python, a Web Worker for JavaScript).
5. **Code Quest** (`/play`): pick Python, play level 3 (for loop). Toggle to JavaScript: same level, other syntax. Show the 3-star rule. Open **Game Lab**: edit Flappy Ninja's gravity, press Run.
5b. **Quizzes with a workspace**: open any Python/JS quiz, expand "Prove it in code" under a question, run the starter, edit it, re-run. Then answer. Challenge lessons now have a graded workspace and the Complete button unlocks only when all tests pass.
6. **Tutor**: open the chat bubble inside a level, ask for a hint. It is grounded in the lesson text (BM25 retrieval over the curriculum), not a generic chatbot.

## What is technically interesting
- One game engine written as plain JS source, shared by a Web Worker (JavaScript levels), Pyodide (Python levels) and vitest. Every shipped level solution is simulated in CI.
- Every code snippet and every challenge in the curriculum was executed before it was imported (node for JS, Python 3.11 for Python). Challenge reference solutions must pass all their test cases and the starter code must fail them.
- Infinite-loop protection: Worker timeout for JS, `sys.settrace` line budget for Python, action budget inside the engine.
- No auth: progress is keyed to a device UUID in localStorage; Code Quest progress is local.

## Numbers (live curriculum)
See the home page. At last count: Python 11 units, JavaScript 16 units, every unit with 4+ lessons, 2+ quizzes and 3 auto-graded challenges (325 lessons, quizzes and challenges in total across all tracks); the other tracks (HTML, CSS, SQL, React, Git, TypeScript, Product) each have 5-6 lessons and 3 quizzes, with run-only challenges.

## Honest limits (good to say out loud)
- Code Quest progress is per-browser, not synced.
- Non-Python/JS tracks have lessons and quizzes but run-only challenges.
- Python needs a ~5-10s one-time runtime download on first run.
- The quiz workspace has a pre-filled, executed starter for 264 of 277 Python/JS questions; 13 DOM/network-heavy ones open a blank scratch editor. HTML/CSS/SQL/React/Git/TypeScript/Product quizzes are multiple choice only (no in-browser runtime for them).


## Treasure chests (added after the first polish pass)
- 10 chests per language sit on the Code Quest map and unlock as levels are cleared (chest N is tied to a level via `after`).
- Flow: open the pixel chest -> short lesson -> graded coding workspace (same runner/grader as Practice: JS in a worker, Python in Pyodide) -> 3-question quiz -> loot (2-3 stars, XP, progress saved in `vp-play-v1`.chests).
- Content: `lib/play/chests.json`. Every solution passes its tests, every starter fails, and every quiz snippet's printed output equals the marked answer (checked in `tests/chests.test.ts`).


## Code Quest v2: three realms (replaces the walk-to-the-flag levels)
- **Duel Arena** (7 levels): the student writes `choose_action(hero, enemy)` (or `pick_target(enemies)`); a deterministic engine runs the turn-based fight and replays it on a pixel canvas. Concepts: return values, if/else, booleans, elif chains, and/or, loops over lists, combining rules.
- **Game Forge** (6 levels): Gem Dash is a real game loop (`lib/play/gemdash.ts`) whose rules are hooks. Each level is a graded function (scoring, collision, speed, lives, spawner, column picker); once it passes, the live game runs on the student's own code (JS directly, Python through Pyodide proxies). Unfinished pieces use built-in rules, and a crashing function falls back to the built-in.
- **Workshop** (6 levels): real-world functions (tip, email cleaning, validation, expense report, dedupe, low-stock) with a "where this is used in real life" note.
- **Treasure chests** are the lesson shelf; chest N unlocks after N-1 quest levels are cleared.
- Verification: `tests/quest.test.ts` plays every reference solution through the real engine in JavaScript and in Python (a persistent `python3` process), checks that starters lose and "always attack" fails, and grades every Forge/Workshop test; `tests/gemdash.test.ts` runs the game headlessly.
