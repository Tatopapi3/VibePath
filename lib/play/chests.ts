// Treasure chests: each one teaches a concept (lesson), makes you prove it in a graded coding
// workspace, then checks understanding with a short quiz. Content lives in chests.json
// (generated + execution-verified: every solution passes its tests and every quiz snippet's
// printed output matches the marked answer).
import raw from "./chests.json";
import type { ChallengeContent } from "@/lib/content/types";
import type { Lang } from "./quest";
import type { Difficulty } from "./difficulty";

export type ChestTier = "wood" | "silver" | "gold" | "crystal";

export interface ChestQuestion {
  q: string;
  /** Optional code snippet shown above the question. */
  code?: string;
  options: string[];
  answer: number;
  why: string;
}

export interface ChestTest {
  d: string;
  py: { i: string; o: string };
  js: { i: string; o: string };
}

export interface ChestLang {
  lesson: string;
  instructions: string;
  starter: string;
  solution: string;
  hints: string[];
  quiz: ChestQuestion[];
}

export interface Chest {
  id: number;
  title: string;
  concept: string;
  tier: ChestTier;
  /** Beginner, medium or hard: lessons, tests and quizzes get tougher with the level. */
  level: Difficulty;
  /** Chests that must be opened first. */
  needs: number[];
  /** Position on the learning path. */
  order: number;
  teaser: string;
  tests: ChestTest[];
  python: ChestLang;
  javascript: ChestLang;
}

export const CHESTS = (raw as Chest[]).slice().sort((a, b) => a.order - b.order);

export const chestById = (id: number) => CHESTS.find((c) => c.id === id);

export const TIER_LABEL: Record<ChestTier, string> = { wood: "Wooden", silver: "Silver", gold: "Golden", crystal: "Crystal" };

/** You may miss one question: 3 of 3, 3 of 4 or 4 of 5 passes. A perfect quiz is 3 stars, a pass is 2. */
export const chestPassScore = (questions: number) => Math.max(1, questions - 1);
export const chestStarsFor = (correct: number, questions: number) => (correct >= questions ? 3 : correct >= chestPassScore(questions) ? 2 : 0);
export const XP_PER_CHEST_STAR = 15;

/** Builds the ChallengeContent the shared CodePlayground/grader understands. */
export function chestChallenge(chest: Chest, lang: Lang): ChallengeContent {
  const L = chest[lang];
  const key = lang === "python" ? "py" : "js";
  return {
    description: chest.teaser,
    instructions: L.instructions.replace(/`/g, ""), // the workspace shows plain text
    starterCode: L.starter,
    language: lang,
    testCases: chest.tests.map((t, i) => ({ id: `t${i + 1}`, description: t.d, input: t[key].i, expected: t[key].o })),
    hints: L.hints,
  };
}
