// The request sent to Claude for a personal curriculum, and a tolerant JSON extractor for its answer.
export const MAX_CODE_FOR_CURRICULUM = 60_000;

export function buildCurriculumPrompt(code: string, prompt: string): string {
  return `You are a patient coding teacher. A beginner just built this app by describing it: "${prompt.slice(0, 600)}".

Here is the app's complete code:
\`\`\`html
${code.slice(0, MAX_CODE_FOR_CURRICULUM)}
\`\`\`

Write a personal mini-curriculum that teaches the learner how THEIR app works, using real parts of this code. The app is a single HTML file and may use React with JSX, Tailwind classes and plain JavaScript; treat JSX and React code as "javascript".

Return ONLY valid JSON, no markdown fences, in exactly this shape:
{
  "title": "short title for the curriculum",
  "summary": "one or two sentences about what the learner will understand by the end",
  "concepts": ["3 to 6 short concept names"],
  "lessons": [
    {
      "title": "short lesson title",
      "concept": "one sentence: the idea this lesson teaches",
      "language": "html" | "css" | "javascript",
      "snippet": "2 to 12 lines COPIED EXACTLY from the app's code above, character for character, including indentation",
      "explanation": "3 to 6 plain sentences for a complete beginner, referring to what they SEE on screen when the app runs. Define every technical word the first time.",
      "whyItMatters": "one or two sentences on why this idea matters in real projects",
      "tryIt": { "task": "one concrete, small change to THEIR app (for example: change the button text, or make the title bigger)", "hint": "one sentence telling them where to look in the code" },
      "quiz": [
        { "question": "...", "options": ["...", "...", "...", "..."], "correct": 0, "explanation": "why that answer is right, in one or two sentences" }
      ]
    }
  ]
}

Rules:
- 5 to 7 lessons, ordered from the easiest idea to the hardest, each about a DIFFERENT part of the code.
- Every snippet must exist in the code above exactly as written. Do not invent code, do not fix or reformat it, and do not use ellipses inside a snippet.
- Each lesson has 2 or 3 quiz questions with exactly 4 different options and a zero-based "correct" index. Spread the correct answers across positions.
- Quiz questions should be answerable from the explanation and the snippet.
- Plain text only inside the strings: no HTML tags, no markdown headings.`;
}

/** Finds the first complete top-level JSON object in a model reply (it may be wrapped in fences or chatter). */
export function extractJsonObject(text: string): unknown | null {
  const start = text.indexOf("{");
  if (start < 0) return null;
  let depth = 0;
  let inStr = false;
  let esc = false;
  for (let i = start; i < text.length; i++) {
    const c = text[i];
    if (inStr) {
      if (esc) esc = false;
      else if (c === "\\") esc = true;
      else if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') inStr = true;
    else if (c === "{") depth++;
    else if (c === "}" && --depth === 0) {
      try { return JSON.parse(text.slice(start, i + 1)); } catch { return null; }
    }
  }
  return null;
}
