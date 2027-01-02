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
5. **Code Quest** (`/play`): pick Python, play level 3 (for loop). Toggle to JavaScript: same level, other syntax. Show the 3-star rule. Open **Game Lab**: pick Gem Jumper, drag the gravity slider, then switch to Python and play the same game drawn by Python.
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
- 19 chests per language form the lesson ladder: Beginner (10), Medium (5), Hard (4). Each chest has `level`, `needs` (chests to open first) and `order`; every quest level also has a `level` and `needs`, so a newcomer meets variables before functions and loops before the loop boss (`lib/play/path.ts`). The "next" button always recommends the easiest unfinished level or the lesson chest in its way. "Already coding? Unlock everything" ignores the gate (`skipBasics`), and a level you already cleared never locks again.
- Flow: open the pixel chest -> short lesson -> graded coding workspace (same runner/grader as Practice: JS in a worker, Python in Pyodide) -> quiz (3 questions beginner, 4 medium, 5 hard; you may miss one; perfect = 3 stars, pass = 2) -> loot (XP, progress saved in `vp-play-v1`.chests). Correct answers are spread across slots on purpose.
- Content: `lib/play/chests.json`, generated by `python3 scripts/quest/build_chests.py` (modules: chests_beginner, chests_medium_hard, chests_quizzes, chests_meta; it executes every solution and quiz snippet before writing). Quest tiers/prerequisites: `scripts/quest/add_tiers.py`. Every solution passes its tests, every starter fails, and every quiz snippet's printed output equals the marked answer (checked in `tests/chests.test.ts`).


## Code Quest v2: three realms (replaces the walk-to-the-flag levels)
- **Duel Arena** (20 levels, 3 acts: Snow Trail, Frozen Forest, Crystal Caves): the student writes `choose_action(hero, enemy)`, `pick_target(enemies)` or a whole `battle_plan()`; a deterministic engine runs the turn-based fight and replays it on a pixel canvas. Concepts: return values, if/else, booleans, loops, constants, state across turns, helper functions, lists, dictionaries, classes. New moves: block, poison; enemy tricks: weak spots, armor, parry. Each level has Sensei/Kai story dialogue, stepped lesson and a Try-it card; the page is a resizable split (lesson/story left, game+code right, tabs on mobile).
- **Game Forge** (8 levels): Gem Dash is a real game loop (`lib/play/gemdash.ts`) whose rules are hooks. Each level is a graded function (scoring, collision, speed, lives, spawner, column picker); once it passes, the live game runs on the student's own code (JS directly, Python through Pyodide proxies). Unfinished pieces use built-in rules, and a crashing function falls back to the built-in.
- **Workshop** (6 levels): real-world functions (tip, email cleaning, validation, expense report, dedupe, low-stock) with a "where this is used in real life" note.
- **Treasure chests** are the lesson shelf; chest N unlocks after N-1 quest levels are cleared.
- Verification: `tests/quest.test.ts` plays every reference solution through the real engine in JavaScript and in Python (a persistent `python3` process), checks that starters lose and "always attack" fails, and grades every Forge/Workshop test; `tests/gemdash.test.ts` runs the game headlessly.

## Game Lab 2.0 (one engine, two languages)
- `lib/play/labengine.ts` is ONE self-contained function (game loop, drawing helpers, sprites, keys/mouse, collisions, score/lives, HUD, game-over overlay). It is unit-tested directly with a fake canvas and embedded in the worker via `Function.toString()`.
- Games run in a Web Worker drawing to an OffscreenCanvas (`lib/play/labworker.ts`), so a shared link can never touch the page, cookies or storage. JavaScript runs in the worker; Python runs through Pyodide in the same worker with a snake_case shim (`lib/play/labpy.ts`) over the same engine API, so Python games are fully graphical.
- Safety: Python has a per-frame line budget (a `while True:` in `update()` is cut off with a friendly error); JavaScript has a heartbeat watchdog that replaces a frozen worker.
- API spec: `lib/play/labapi.ts` drives both the in-app Docs tab and the tests (every documented function must exist in the engine and the shim).
- Games live as plain files in `scripts/lab/games/<id>/{game.js,game.py,meta.json}`; `python3 scripts/lab/build_games.py` builds `lib/play/labgames.json`. Each is run headlessly by `tests/lab.test.ts` (JS in the real engine, Python in the real shim under python3) with scripted key presses: no errors over 900 frames, it animates, it reacts to input, JS and Python expose the same sliders.
- Tweak sliders come from `// @slider min max [step]` comments next to a number. Missions have beginner/medium/hard levels and can self-check (score, survive, win, lives).
- Share links carry the whole program in the URL hash (deflate + base64url); a shared game opens as a copy under "My games" with a warning to read it first.

## Later improvements (Forge, touch controls, landing)
- **Forge 7 Combos** (`combo_multiplier(streak)`: x1 up by 1 every 3 catches, capped at x4) and **Forge 8 High Score Table** (`add_score(scores, new_score)`: add, sort highest first, keep 5). Both are generated by `scripts/quest/add_forge_levels.py` (idempotent; it re-runs `add_tiers.py`, so tiers and chest prerequisites survive). Level 8 needs the Lists and Sorting chests.
- In Gem Dash the engine owns the streak (a bomb or a missed gem resets it) and asks the student's function what it is worth; the result is clamped so a typo can't break the game. A visible streak counter and a "Combo lost" popup show it. The top-5 table is saved in the browser (`vp-gemdash-scores`) and is kept by the student's own `add_score` once passed; if it crashes or returns the wrong shape the built-in rule takes over and the learner is told why. Python lists are converted to real Python lists on the way in and back to JS arrays on the way out (`toPy` / `toJs`).
- **Touch controls** (`components/play/lab/LabTouchPad.tsx`, logic in `lib/play/labpad.ts`): shown only for `(pointer: coarse)`. A d-pad (slide the thumb for diagonals) plus A = Space and B = Enter, multi-touch safe (a key is released only when the last finger lets go), `touch-action: none` so nothing scrolls or zooms, and keys are released on cancel, blur and hide. The game and pad stay pinned to the top of a phone screen while the console, missions and docs scroll under them. Unit tests cover the key mapping and multi-finger rules; a Playwright run with real touch events checks it on a 390 x 844 phone.
- The landing page's Code Quest section now describes the 20-level story arena, the lesson-chest ladder and the Forge, and has a Game Lab showcase.

## AI Roadmap (AI Engineer track, folded in from ai-engineer-roadmap)
- `/roadmap` opens with a doodle poster and the Times Square journey staircase (`lib/roadmap/journey.ts`, `components/roadmap/{PosterHero,JourneyStairs}.tsx`), then lists tracks; `/roadmap/ai-engineer` is the overview (phases, weeks, progress, "continue"); `/roadmap/ai-engineer/<week>/<day>` is one lesson (markdown, resources, interview tip, mark done, prev/next). All 70 lesson pages are statically generated; lesson bodies are rendered on the server so the overview and the browser bundle stay small.
- Data: `lib/roadmap/ai-engineer.ts`. Tracks: `lib/roadmap/tracks.ts` (add the AI Product Engineer weeks as a new file and a `live` entry). Progress is localStorage (`vp-roadmap-v1`), same no-login model as Code Quest.
- The old standalone coach API was dropped: the existing VibePath tutor takes a new `roadmap` context (the day's lesson) with the original coach prompt (quiz with exactly one question, under ~180 words, never invent links).
- Content fixes while migrating: retired model IDs updated, a hard-coded price formula now says "example rates", 7 dead links replaced. `node scripts/roadmap/check-links.mjs` re-checks every link (network; run it occasionally).

## Cheat sheets and tutor walkthroughs
- Data: `lib/cheatsheets/<language>.ts` (type in `types.ts`, light list in `registry.ts`). Each section has a level, tutor messages for the walkthrough and a "try it" exercise; each row is `{ code, desc, run? | noRun }`. `tests/cheatsheets.test.ts` is the quality gate: runnable rows must print the recorded output (Python via real python3, JavaScript via node, SQL via SQLite against a fixture), other rows must parse, descriptions stay short, sections never get easier, and every language meets a minimum size.
- Gap check: each sheet was compared against well-known public cheat sheets (MDN, MIMO, freeCodeCamp, Codecademy, DataCamp, LearnSQL, git-scm) and extended where topics were missing (closures and `this`, generators, `infer` and overloads, routing and Suspense in React, container queries, window functions, hooks and submodules in Git...).
- Guide engine: `lib/tutor/store.ts` (guide, step index, page guide), `components/tutor/GuidePanel.tsx` + `GuideSpotlight.tsx`, `lib/tutor/useGuide.ts` (offer + auto-start the first two visits, turn off with `vp-guides-off`), page scripts in `lib/tutor/pageGuides.ts`. A test checks that every highlight selector exists in the page code.
- Flow: Learn page "Start here" card (cheat sheet -> units -> practise), `/learn?lang=`, `useSheetGate` (offer the sheet until it was walked through or skipped), the lesson page's drawer (an iframe of `/cheatsheet/<slug>?embed=1`).

## Demo polish: tutor per section, cheat sheet first, Prove it, Break it, Back
- **Tutor follows the section.** The tutor widget lives in the root layout, so it used to carry the last page's walkthrough and header across client-side navigation (a Journey walkthrough showed up in the App Builder). `lib/tutor/sections.ts` maps every URL to a section (label, opener, suggestions, context kind); `TutorMount` calls `enterRoute` on each navigation, which ends a walkthrough that belongs to another page (it records the pathname it started on) and starts a fresh chat whenever the section changes. The model also receives the section name. Header never repeats itself ("App Builder", not "App Builder · App Builder"). Tests: `tests/tutor_sections.test.ts`.
- **One top bar.** `components/ui/SectionNav.tsx` (Back, brand, section, Builder / Journey / AI Roadmap / Play / Practice / Go to Learning, Guide, theme; a Menu on small screens) replaced twelve hand-written navs. "Roadmap" is "AI Roadmap" everywhere; URLs stay `/roadmap`. Back buttons use a small in-app history (`lib/nav/history.ts`) and fall back to the parent page when a page was opened directly.
- **Cheat sheet first.** Each language in Learn starts with a "Unit 0 · cheat sheet · Start here" card (`components/learn/StartHere.tsx`), the Journey lists it first per language, Play has a banner, and every treasure chest has a "Cheat sheet" step before the lesson that opens the sheet at the section it needs (`lib/cheatsheets/chestMap.ts`, tested against the real sheets; `/cheatsheet/python#loops` scrolls to it).
- **Prove it after every reading lesson** (`components/lesson/*`, `lib/proveit/*`, `app/api/prove-it/route.ts`). 3 to 4 multiple-choice questions, then 2 coding questions in the same sandbox as Practice. The lesson only counts once it passes (retry, hints and a solution peek are always there; "Skip for now" leaves it unproven). Questions are written from the lesson text by Claude through a forced tool call with a strict schema; the server validates shape and refuses code that could leave the sandbox. Coding items are never trusted: the client runs the reference solution to compute the expected outputs and checks the starter code fails, so nothing unverified is shown. Results are cached per lesson+content hash (localStorage here, a warm in-memory cache on the server). With no key, a rate limit or no network, the check is built from the unit's own quiz and exercise nodes. Languages with no runner (HTML, CSS, SQL, Git, React, TypeScript, Product) get multiple choice only, with read-the-code questions. Env: `ANTHROPIC_API_KEY`, optional `ANTHROPIC_PROVEIT_MODEL`.
- **Game Lab "Break it"** (`components/play/lab/LabBreakIt.tsx`, `lib/play/labbreak.ts`). A scratch copy of the game with its own stage, Reset to working version, Restore last working (a run counts as working after it has run 1.5 s without an error), guided experiments (misspelled name, missing bracket, endless loop...) that are tested to really fail in the engine, a plain-English explanation of each error, "Ask the tutor about this" (the store can now send a message on the learner's behalf), and recommendations from the game and from what the code does not use yet.

## Neural networks section
- `/roadmap/neural-networks` (six panels) and `/roadmap/neural-networks/<type>` (a lab each). Math in `lib/nn/*` (plain TypeScript, seeded, unit tested in `tests/nn.test.ts`), words and code in `lib/nn/content.ts` (snippets verified by `tests/nn_snippets.test.ts`), labs in `components/nn/labs/*` (lazy-loaded). Progress `vp-nn-v1`. Full notes: `docs/NEURAL_NETWORKS.md`.

## Juan's Philosophy and the Sandbox
- **Story page** (`/philosophy`, `components/philosophy/*`, words in `content/philosophy.ts`). Written only from what Juan said about how he started; personal details he has not given are empty `PERSONAL` fields that the page hides until filled in (`PLACEHOLDERS` lists them; a test checks the page invents no dates or numbers and names no third-party tools). Original art: code being typed next to the app it builds, and a picture of a request travelling through front end, API, back end and database inside hosting. Every link on the page is checked against real routes.
- **Sandbox** (`/sandbox`, `components/sandbox/*`, `lib/sandbox/*`). Web tab: the three files become one sandboxed iframe (`allow-scripts` only) with a console shim that reports `console.log` and errors to the parent, and error lines are mapped back to the learner's own script. Python uses the lesson runner (Pyodide). SQL runs on SQLite via Pyodide's `sqlite3` package: `SQL_PY_SRC` splits statements safely (semicolons in text and trigger bodies), stops at the first error and keeps what ran before it; `tests/sandbox.test.ts` runs that exact Python with a real `python3`. Every "break it" starter change is run for real in the tests, so it breaks the way its text says (an error, or a silent wrong answer).
- **Scratchpads and sharing**: `vp-sandbox-v1` (20 named pads) and per-tab drafts in localStorage; share links reuse Game Lab's compress-and-base64 helpers (`#s=...`, 60,000 characters max).
