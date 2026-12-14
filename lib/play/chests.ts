// Treasure chests: each one teaches a concept (lesson), makes you prove it in a graded coding
// workspace, then checks understanding with a short quiz. Content lives in chests.json
// (generated + execution-verified: every solution passes its tests and every quiz snippet's
// printed output matches the marked answer).
import raw from "./chests.json";
import type { ChallengeContent } from "@/lib/content/types";
import type { Lang } from "./levels";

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
  /** Unlocks once this Code Quest level has a star in the same language. */
  after: number;
  teaser: string;
  tests: ChestTest[];
  python: ChestLang;
  javascript: ChestLang;
}

export const CHESTS = raw as Chest[];

export const chestById = (id: number) => CHESTS.find((c) => c.id === id);
export const chestsAfter = (levelId: number) => CHESTS.filter((c) => c.after === levelId);

export const TIER_LABEL: Record<ChestTier, string> = { wood: "Wooden", silver: "Silver", gold: "Golden", crystal: "Crystal" };

/** Stars: 3 right = 3, 2 right = 2, otherwise the chest stays locked. */
export const CHEST_PASS_SCORE = 2;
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
