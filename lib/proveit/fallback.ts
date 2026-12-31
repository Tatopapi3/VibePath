// The offline fallback: when the generator is unavailable (no key, rate limit, network), build the check from the
// quiz and exercise nodes that already exist in the learner's unit, so Prove it always works.
import type { ChallengeContent, QuizContent } from "@/lib/content/types";
import { canAutoGrade, detectEntry } from "@/lib/practice/grade";
import { hashString, seededShuffle } from "./score";
import type { ProveCode, ProveMC, ProveSet } from "./types";

export interface SiblingNode { id: string; type: string; title: string; content_json: unknown; unit_id?: string }

export function buildFallbackSet(lesson: { id: string; unit_id?: string }, hash: string, nodes: SiblingNode[], runnable: boolean): ProveSet {
  const pool = nodes.filter((n) => n.id !== lesson.id);
  // questions from this unit come first, then the rest of the language
  const rank = (n: SiblingNode) => (n.unit_id && n.unit_id === lesson.unit_id ? 0 : 1);
  const questions: ProveMC[] = [];
  for (const n of [...pool].sort((a, b) => rank(a) - rank(b))) {
    if (n.type !== "quiz") continue;
    const qs = (n.content_json as QuizContent)?.questions;
    if (!Array.isArray(qs)) continue;
    for (const q of qs) {
      if (q && typeof q.question === "string" && Array.isArray(q.options) && q.options.length >= 2 && Number.isInteger(q.correct) && q.correct >= 0 && q.correct < q.options.length) {
        questions.push({ question: q.question, options: q.options.map(String), correct: q.correct, explanation: String(q.explanation ?? "") || "Have another look at the lesson." });
      }
    }
    if (questions.length >= 12) break;
  }
  const code: ProveCode[] = [];
  if (runnable) {
    const cands = pool.filter((n) => n.type === "challenge").sort((a, b) => rank(a) - rank(b));
    for (const n of cands) {
      const ch = n.content_json as ChallengeContent;
      if (!ch || !canAutoGrade(ch)) continue;
      const entry = detectEntry(ch.starterCode);
      if (!entry) continue;
      code.push({
        id: `u-${n.id.slice(-6)}`,
        description: ch.description,
        instructions: ch.instructions,
        starterCode: ch.starterCode,
        language: ch.language as "python" | "javascript",
        inputs: ch.testCases.map((t) => t.input ?? ""),
        testCases: ch.testCases.filter((t) => typeof t.input === "string" && t.input.trim() !== ""),
        hints: ch.hints ?? [],
      });
      if (code.length >= 6) break;
    }
  }
  const seed = `${lesson.id}:${hashString(hash)}`;
  return {
    lessonId: lesson.id,
    hash,
    source: "unit",
    mc: seededShuffle(questions, seed).slice(0, 4),
    code: seededShuffle(code, seed + "c").slice(0, 2),
    validated: true,
  };
}
