# VibePath — Cycle 1

**Live: [vibepath-olive.vercel.app](https://vibepath-olive.vercel.app)**

![VibePath home page](docs/screenshot.png)

## Problem

AI app builders (v0, bolt.new, Lovable, etc.) can generate a working app from a
prompt in seconds — but they create a learning gap. You get code that works
without understanding *why* it works, which is exactly backwards for anyone
trying to actually get better at building software. There wasn't a tool that
let you use AI generation *and* close that gap in the same sitting.

## What I built

VibePath is a two-sided platform: an instant AI app builder, and a structured
coding curriculum — connected by a feature that turns whatever you just
generated into a lesson on the real concepts behind it.

## Key features

- **Instant AI app generation** — describe an app in plain language; Claude
  (`claude-sonnet-4-6`) streams back a complete, runnable HTML file (React +
  Tailwind, no build step) live in the browser.
- **Builder home and projects** — `/projects` is the front door of the builder: say what you want to build (build it now, or plan it first with three PRD questions), or pick a template, or reopen a saved project. My projects, Recently viewed and Templates sit under the prompt box, with live previews, search and a usage meter. The free plan keeps up to 3 projects; at the limit the app on screen is never lost (replace a project or download the code). The demo keeps projects in the browser; the full build keeps them in the account.
- **Concept-linked lessons** — an "Explain" flow takes the app that was just
  generated and produces a lesson on the specific concepts it used, so the
  builder and the curriculum aren't two disconnected products.
- **Structured curriculum independent of the builder** — 16 JavaScript
  modules and 11 Python units, each with 4+ lessons, 2+ quizzes, and 3
  auto-graded coding challenges (all content executed and verified before import), for anyone who wants to learn fundamentals without generating
  anything first.
- **Code Quest, a coding game** (`/play`) — three realms in Python or JavaScript: the **Duel Arena** (a 20-level story in three acts: write the code Kai fights with, from if/else to loops, state, dictionaries, classes and a whole battle plan, with the lesson and story beside the game in a resizable split view), the **Game Forge** (build the rules of a playable game, Gem Dash, one function at a time across 8 levels, from scoring and collisions to combo streaks and a top-5 high-score table, and play it on your own code) and the **Workshop** (graded real-world functions: totals, forms, data cleaning, inventory). Nineteen **treasure chests** open a lesson, a graded coding workspace and a quiz. The whole game is a learning ladder: 🌱 **Beginner** (first function, variables, strings, numbers, types, slicing, if/else, booleans, debugging, functions), 🔥 **Medium** (lists, loops, dictionaries, nested data, counting) and 💀 **Hard** (classes, recursion, sorting). Each level needs the lesson chests that teach what it uses, quizzes grow from 3 to 5 questions and get trickier, and an "Already coding? Unlock everything" switch skips the lesson gate. The **Game Lab** is a small game engine with the same API in Python and JavaScript: seven real games (Star Catcher, Snake, Flappy Ninja, Pong, Breakout, Gem Jumper, Slime Blaster) plus a Sandbox, graphics, sprites, sound, keyboard and mouse. Edit in a roomy editor with autosave and live reload (on-screen touch controls on phones), drag tweak sliders, finish beginner/medium/hard missions (some check themselves), save your own copies and share a remix as a link.
- **Cheat sheets** (`/cheatsheet`) — a reference for each language the curriculum teaches (Python, JavaScript, TypeScript, HTML, CSS, SQL, React, Git): about 2,300 examples in a two-column code / what-it-does layout with syntax highlighting, search, instant results for runnable examples and a live "Try it" editor for Python and JavaScript. Every example is verified by the tests: runnable ones are executed and must print what the sheet says, the rest must parse (Python `ast`, acorn, the TypeScript compiler, PostCSS, SQLite, the real list of git subcommands). Learners meet one **before** the first lesson, quiz or coding exercise in a language: a "Before you start" screen offers a tutor walkthrough, and a "📋 cheat sheet" drawer stays open beside lessons.
- **Prove it** — every reading lesson ends with a short check: multiple-choice questions, then coding questions graded in the browser sandbox; the lesson counts once it passes. Questions are generated from the lesson (validated against a reference solution) with an offline fallback built from the unit's own quizzes.
- **Game Lab Break it** — a scratch sandbox beside each game with guided break-it experiments, plain-English error help, and recommendations.
- **Tutor walkthroughs** — the tutor can walk a learner through any page ("🧭 Guide" in the nav, and automatically the first visit or two): it docks beside the page, speaks short steps, highlights what it is explaining, and answers follow-ups with the section on screen as context. Pages: builder, learn, lessons (cards, quizzes, exercises), practice, journey, Code Quest and its levels, treasure chests, Game Lab, roadmaps, cheat sheets.
- **AI Roadmap** (`/roadmap`) — the 14-week, 9-phase **AI Engineer** roadmap (70 lessons, 10 checkpoints, 90 verified resource links, interview tips) with a page per day, saved progress, and the VibePath tutor acting as a coach grounded in each lesson. Built as tracks, so an AI Product Engineer path can be added as another file in `lib/roadmap/`. Folded in from the standalone `ai-engineer-roadmap` app. The page opens with an illustrated poster (Prompting → RAG → Agents → MCP → Evaluation → Orchestration) and a 20-step **journey staircase** set in a Times Square–42 St subway station: a student climbs from Python Fundamentals to Production AI, every step links to the closest lesson, lab or cheat sheet, and ticks off from your saved progress (a vertical ladder on phones).
- **Neural networks, up close** (`/roadmap/neural-networks`) — six interactive labs that really run in the browser, hand-written with no ML library: a feedforward network you train live on a 2D dataset, convolution with editable kernels, a character-level recurrent network with a visible memory, an autoencoder with a decoder playground, a 1D GAN, and scaled dot-product attention with a causal mask. Each lab has plain-English glossary terms, "what to try", the key idea in numpy (every snippet is run by the tests), a three-question check saved in this browser, and honest notes on what is simplified. See `docs/NEURAL_NETWORKS.md`.
- **Juan's Philosophy** (`/philosophy`) — a path for people with no technical background who want to switch into technology: vibe code first and watch the code appear (so you learn the parts of an app: front end, API, back end, database, hosting), then small projects in HTML, CSS and JavaScript, then Python and SQL, then your own projects. Illustrated, with an interactive diagram of the parts of an app. The words live in one file, `content/philosophy.ts`, and anything personal that Juan has not written yet is an empty field in `PERSONAL` (the page only shows a note once it has text).
- **Sandbox** (`/sandbox`) — a free beginner workspace with three tabs: a web page (HTML, CSS and JavaScript with a live preview and console), Python (Pyodide) and SQL (SQLite, through the same Python runtime). Tiny starter projects with "what to try" and guided "break it on purpose" mistakes (tested to really fail), plain-English error help with the learner's own line number, "See how it's built" (replays the code being added line by line), named scratchpads (up to 20, in this browser, separate from My Projects), automatic drafts, and share links that carry the code in the URL hash.
- **Auto-graded challenges** — challenges run in the browser (Pyodide for
  Python, a Web Worker for JavaScript) against test cases, including edge cases.
- **Prove it in code** — every Python/JavaScript quiz question has a runnable
  workspace with a pre-checked starter snippet, and challenge lessons grade your
  code against tests before you can complete them.
- **Progress and rewards** — XP and coin rewards per completed lesson, with
  per-user progress persisted in Supabase.
- **Three entry points, one journey** — Build + Learn (the full loop), Build
  only, or Learn only, depending on what the user actually came to do.

## Tech stack

- [Next.js 16](https://nextjs.org/) (App Router) + React 19 + TypeScript
- [Tailwind CSS 4](https://tailwindcss.com/)
- [Anthropic Claude API](https://www.npmjs.com/package/@anthropic-ai/sdk) (streaming)
- [Supabase](https://supabase.com/) (`@supabase/ssr`) — auth, lesson content, progress
- [Zustand](https://zustand.docs.pmnd.rs/) for client state
- [lucide-react](https://lucide.dev/) for icons

## Getting started

Install dependencies and set the required environment variables:

```bash
npm install
```

Create a `.env.local` with:

```bash
ANTHROPIC_API_KEY=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

Then run the dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project structure

```
app/
  page.tsx              # Landing page
  build/page.tsx         # AI app builder
  projects/page.tsx      # Builder home: prompt box, My projects, Recently viewed, Templates, free-plan limit
  learn/page.tsx         # Curriculum overview
  lesson/[id]/page.tsx    # Individual lesson/quiz/challenge
  practice/page.tsx       # Quiz drill + code playground (runs JS/Python in-browser)
  journey/page.tsx        # Ordered roadmap through the whole curriculum
  api/generate/route.ts   # Streams a generated app from Claude
  api/explain/route.ts    # Turns a generated app into a lesson
  api/tutor/route.ts      # Streams the page-aware tutoring chatbot
components/
  learning/               # Lesson/quiz/challenge UI
  practice/               # QuizDrill + CodePlayground
  tutor/                  # Floating tutor widget (mounted in layout on Build/Learn/…)
  tour/                   # First-visit coach-mark tour (Build + Learn)
  ui/                     # Shared UI (theme toggle, etc.)
lib/
  prompts.ts              # System prompt + example prompts for the builder
  content/types.ts        # Lesson/quiz/challenge/review content types
  practice/               # Code runners (Web Worker for JS, Pyodide for Python) + grading
  tutor/                  # Zustand store + useTutorContext (pages publish page context)
  supabase/client.ts       # Supabase browser client
  supabase/*.sql           # Schema + seed scripts (run schema.sql first)
```

> Note: `AGENTS.md` in this repo documents that this project pins a
> pre-release Next.js version with breaking API changes from what's in most
> training data — check `node_modules/next/dist/docs/` before assuming
> familiar Next.js conventions apply.

## Demo and full build

This repo builds two products from one codebase. The **demo** (what is live now) needs no account and keeps progress in the browser.
The **full build** (`NEXT_PUBLIC_VP_MODE=full`) adds Supabase accounts (Google, GitHub, email link), progress that follows you across devices,
and a projects library (free plan: 3 projects) and is the base for leagues, classrooms and a paid plan. See [docs/REAL_BUILD_PLAN.md](docs/REAL_BUILD_PLAN.md) for the milestones,
schema and the owner checklist (providers, redirect URLs, SMTP, migration, env vars).

![Sign in](docs/screenshots/full-login.png)
![Import guest progress](docs/screenshots/full-import.png)
