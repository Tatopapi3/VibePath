// Turns whatever the model returned into a safe curriculum made only of plain text and code, or rejects it.
import type { AppCurriculum, AppLang, AppLesson, AppQuizQuestion } from "./types";

export const MAX_LESSONS = 7;
export const MIN_LESSONS = 3;
export const MAX_SNIPPET_LINES = 12;

const LIMITS = { title: 90, concept: 160, explanation: 900, why: 500, task: 300, hint: 300, question: 300, option: 160, quizExplanation: 400, summary: 400, concept2: 60 };

// The UI only ever renders these as text. Still, never keep markup that could execute if it were ever rendered as HTML.
const DANGEROUS = /<\s*\/?\s*(script|iframe|object|embed|link|meta|style)\b[^>]*>?|javascript\s*:|on\w+\s*=\s*["'][^"']*["']/gi;

export function plain(v: unknown, max: number): string {
  if (typeof v !== "string") return "";
  // eslint-disable-next-line no-control-regex
  const cleaned = v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").replace(DANGEROUS, "[removed]").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  return cleaned.length > max ? cleaned.slice(0, max - 1).trimEnd() + "…" : cleaned;
}

const squash = (s: string) => s.replace(/\s+/g, " ").trim();

/** True when the snippet really is part of the app (ignoring differences in whitespace). */
export function snippetInCode(snippet: string, code: string): boolean {
  const s = squash(snippet);
  return s.length >= 6 && squash(code).includes(s);
}

function guessLang(snippet: string): AppLang {
  if (/^\s*</.test(snippet)) return "html";
  if (/[.#]?[\w-]+\s*\{[^}]*:[^}]*;?/.test(snippet) && !/\b(function|const|let|var|=>)\b/.test(snippet)) return "css";
  return "javascript";
}

function cleanSnippet(v: unknown): string {
  if (typeof v !== "string") return "";
  const lines = v.replace(/\r\n/g, "\n").replace(/\t/g, "  ").split("\n");
  while (lines.length && !lines[0].trim()) lines.shift();
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
  return lines.slice(0, MAX_SNIPPET_LINES).join("\n");
}

function quizQuestion(raw: unknown): AppQuizQuestion | null {
  if (!raw || typeof raw !== "object") return null;
  const q = raw as Record<string, unknown>;
  const question = plain(q.question, LIMITS.question);
  const explanation = plain(q.explanation, LIMITS.quizExplanation);
  if (!question || !explanation || !Array.isArray(q.options) || q.options.length !== 4) return null;
  const options = q.options.map((o) => plain(o, LIMITS.option));
  if (options.some((o) => !o) || new Set(options.map((o) => o.toLowerCase())).size !== 4) return null;
  if (typeof q.correct !== "number" || !Number.isInteger(q.correct) || q.correct < 0 || q.correct > 3) return null;
  return { question, options, correct: q.correct, explanation };
}

function lesson(raw: unknown, code: string, index: number): AppLesson | null {
  if (!raw || typeof raw !== "object") return null;
  const l = raw as Record<string, unknown>;
  const snippet = cleanSnippet(l.snippet);
  if (!snippet || !snippetInCode(snippet, code)) return null;
  const title = plain(l.title, LIMITS.title);
  const explanation = plain(l.explanation, LIMITS.explanation);
  const tryIt = l.tryIt && typeof l.tryIt === "object" ? (l.tryIt as Record<string, unknown>) : {};
  const task = plain(tryIt.task, LIMITS.task);
  if (!title || explanation.length < 20 || task.length < 10) return null;
  const quiz = (Array.isArray(l.quiz) ? l.quiz : []).map(quizQuestion).filter((x): x is AppQuizQuestion => !!x).slice(0, 3);
  if (quiz.length === 0) return null;
  const lang = l.language === "html" || l.language === "css" || l.language === "javascript" ? l.language : guessLang(snippet);
  return {
    id: `l${index + 1}`,
    title,
    concept: plain(l.concept, LIMITS.concept) || title,
    language: lang,
    snippet,
    explanation,
    whyItMatters: plain(l.whyItMatters, LIMITS.why),
    tryIt: { task, hint: plain(tryIt.hint, LIMITS.hint) },
    quiz,
  };
}

export type NormalizeResult = { ok: true; curriculum: AppCurriculum; dropped: number } | { ok: false; error: string };

export function normalizeCurriculum(raw: unknown, code: string): NormalizeResult {
  if (!raw || typeof raw !== "object") return { ok: false, error: "The curriculum was not in the expected format." };
  const r = raw as Record<string, unknown>;
  if (!Array.isArray(r.lessons)) return { ok: false, error: "The curriculum had no lessons." };
  const candidates = r.lessons.slice(0, MAX_LESSONS + 3);
  const lessons: AppLesson[] = [];
  let dropped = 0;
  for (const c of candidates) {
    if (lessons.length >= MAX_LESSONS) break;
    const l = lesson(c, code, lessons.length);
    if (l) lessons.push(l); else dropped++;
  }
  if (lessons.length < MIN_LESSONS) return { ok: false, error: "Couldn't build enough lessons from this app. Try again, or build something with a little more in it." };
  const concepts = (Array.isArray(r.concepts) ? r.concepts : []).map((c) => plain(c, LIMITS.concept2)).filter(Boolean).slice(0, 8);
  return {
    ok: true,
    dropped,
    curriculum: {
      title: plain(r.title, LIMITS.title) || "Learn from your app",
      summary: plain(r.summary, LIMITS.summary),
      concepts: concepts.length ? concepts : [...new Set(lessons.map((x) => x.concept))].slice(0, 8),
      lessons,
    },
  };
}
