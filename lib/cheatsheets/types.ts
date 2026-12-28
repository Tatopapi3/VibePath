// Cheat sheets: a short, scannable code reference per language, shown BEFORE the lessons, quizzes and coding
// exercises, and walked through by the tutor. Every example is checked by tests/cheatsheets.test.ts:
// runnable rows are executed and must print what they say, the rest must at least parse.
import type { Difficulty } from "@/lib/play/difficulty";

export interface CheatRun {
  /** Hidden code that runs first (define the variables the row uses). Not shown to the learner. */
  setup?: string;
  /** An expression whose value is printed after the row's code (so `code` can be a pure statement). */
  show?: string;
  /** The exact trimmed stdout (Python / JS), or the JSON of the returned rows (SQL). */
  out: string;
}

export interface CheatRow {
  /** The code as the learner sees it (can be 1 to ~4 lines). */
  code: string;
  /** What it does, in plain words. 3 to 9 words is ideal. */
  desc: string;
  /** If present, the test suite executes it and compares the output. */
  run?: CheatRun;
  /** Why this row is only parsed, not run (needs a library, a file, a browser, a server...). Required when `run` is absent. */
  noRun?: string;
}

export interface CheatTable {
  /** Optional sub-heading, e.g. "File handling" and "Error handling" inside one section. */
  title?: string;
  rows: CheatRow[];
}

export interface CheatSection {
  id: string;
  title: string;
  /** One sentence: what this section is for. */
  blurb: string;
  level: Difficulty;
  /**
   * What the tutor says while walking the learner through this section (2 to 4 short messages, plain words,
   * no markdown headings). Cover: what these are for, how to read the table, one common mistake, one thing to try.
   */
  tutor: string[];
  /** A tiny exercise the learner can do right here ("Change the 3 to 5 and run it"). */
  tryIt?: { code: string; task: string };
  tables: CheatTable[];
}

export interface CheatSheet {
  slug: string;
  title: string;
  /** Matches languages.slug in the curriculum database. */
  language: string;
  emoji: string;
  /** Two sentences for a total beginner: what this language is and what you will use it for. */
  intro: string;
  /** What the tutor says first, before section 1 (2 to 3 messages). */
  tutorIntro: string[];
  /** Which runner executes `run` rows in the browser. */
  runner: "python" | "javascript" | "sql" | "none";
  /** SQL sheets only: the schema + sample rows every SQL example runs against (SQLite dialect). */
  fixture?: string;
  sections: CheatSection[];
}
