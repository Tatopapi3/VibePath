import type { Tool } from "@anthropic-ai/sdk/resources/messages";
import { isProveRunnable } from "./types";

export const MAX_LESSON_TEXT = 6000;

const mcSchema = {
  type: "object",
  properties: {
    question: { type: "string" },
    options: { type: "array", items: { type: "string" }, minItems: 4, maxItems: 4 },
    correct: { type: "integer", minimum: 0, maximum: 3, description: "index of the right option" },
    explanation: { type: "string", description: "why the right answer is right, and what the common wrong idea is" },
    code: { type: "string", description: "optional short snippet the question is about" },
  },
  required: ["question", "options", "correct", "explanation"],
};

const codeSchema = {
  type: "object",
  properties: {
    description: { type: "string", description: "one-line title of the task" },
    instructions: { type: "string", description: "what the function must do, with one worked example" },
    starterCode: { type: "string", description: "ONE function stub with a descriptive name and a TODO body" },
    reference: { type: "string", description: "a correct, complete solution with the same function name" },
    inputs: { type: "array", items: { type: "string" }, minItems: 3, maxItems: 5, description: "argument lists exactly as typed in a call, e.g. \"Ada\", 3" },
    hints: { type: "array", items: { type: "string" }, minItems: 2, maxItems: 3 },
  },
  required: ["description", "instructions", "starterCode", "reference", "inputs", "hints"],
};

export function proveTool(language: string): Tool {
  const runnable = isProveRunnable(language);
  return {
    name: "submit_prove_it",
    description: "Submit the Prove it check for this lesson.",
    input_schema: {
      type: "object",
      properties: {
        mc: { type: "array", items: mcSchema, minItems: runnable ? 3 : 4, maxItems: runnable ? 4 : 5 },
        ...(runnable ? { code: { type: "array", items: codeSchema, minItems: 2, maxItems: 2 } } : {}),
      },
      required: runnable ? ["mc", "code"] : ["mc"],
    },
  };
}

export function proveSystem(language: string, title: string, unitTitle: string): string {
  const runnable = isProveRunnable(language);
  return `You write the "Prove it" check that a learner takes right after finishing one lesson of a beginner ${language} course. Lesson: "${title}"${unitTitle ? ` (unit: ${unitTitle})` : ""}.

Rules:
- Test ONLY what this lesson taught (and, at most, ideas from earlier lessons in the unit). Never introduce a concept the lesson text does not cover.
- Beginner level, plain words, one idea per question. Wrong options must be plausible mistakes a beginner really makes, not silly. Exactly one option is correct; options are different from each other; vary the position of the correct one.
- Every explanation says why the right answer is right and names the likely misconception.
${runnable
  ? `- Write 3 or 4 multiple-choice questions (at least one that shows a short code snippet and asks what it does or prints).
- Write exactly 2 coding questions. Each is ONE function the learner completes. Use ONE function per question, with a descriptive name (not "solution"). The function takes simple arguments and RETURNS a value (a number, string, boolean, list${language === "python" ? ", tuple or dict" : " or object"}); it does not print, read input, import anything, use randomness, time, files or the network.
- Second coding question is a little harder than the first but still only uses what the lesson taught.
- starterCode is the function stub with a TODO and no solution. reference is a correct full solution with the SAME function name. inputs are 3 to 5 argument lists exactly as they would be typed inside the call parentheses (for example: ${language === "python" ? '"Ada", 3' : '"Ada", 3'}); include an edge case. The expected outputs are computed by running your reference, so make sure the reference is correct and deterministic.
- hints: 2 or 3 nudges from gentle to specific, none giving the full answer.`
  : `- Write 4 or 5 multiple-choice questions. This language has no code sandbox here, so make at least two of them "read the code" questions with a short snippet in the code field.`}
Return the result by calling submit_prove_it.`;
}

export function proveUser(title: string, text: string): string {
  return `Lesson text:\n\n${text.slice(0, MAX_LESSON_TEXT)}\n\nWrite the Prove it check for "${title}".`;
}
