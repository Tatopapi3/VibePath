import type { TestCase } from "@/lib/content/types";

/** One multiple-choice question (or a "read this code" question when `code` is set). */
export interface ProveMC {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
  code?: string;
}

/** One coding question, graded by running the learner's function against test cases in the sandbox. */
export interface ProveCode {
  id: string;
  description: string;
  instructions: string;
  starterCode: string;
  language: "python" | "javascript";
  /** Argument lists, written exactly as they would be typed in a call: `"Ada", 3`. */
  inputs: string[];
  /** Filled in by running `reference` in the sandbox (never trusted from the model). Fallback items arrive with it already set. */
  testCases: TestCase[];
  hints: string[];
  /** A known-good solution. Used to compute the expected outputs and for "peek at a solution". */
  reference?: string;
}

export interface ProveSet {
  lessonId: string;
  /** Hash of the lesson content this set was made from; a changed lesson invalidates the cache. */
  hash: string;
  /** "ai" = generated from the lesson; "unit" = built from the unit's own quiz and exercise nodes (offline fallback). */
  source: "ai" | "unit";
  mc: ProveMC[];
  code: ProveCode[];
  /** True once every coding item has had its reference solution run and its starter code checked. */
  validated: boolean;
}

export interface ProveRecord { stars: 1 | 2 | 3; at: number; source: ProveSet["source"] }
export type ProveRecords = Record<string, ProveRecord>;

export type ProveLang = "python" | "javascript";
export const PROVE_RUNNABLE: readonly string[] = ["python", "javascript"];
export const isProveRunnable = (slug: string | null | undefined): slug is ProveLang => !!slug && PROVE_RUNNABLE.includes(slug);
