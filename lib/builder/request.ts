// Validation for POST /api/generate, kept pure so it can be unit-tested without a server.
export const MAX_PREVIOUS_CODE_CHARS = 60_000;

export type GenerateRequest =
  | { ok: true; prompt: string; previousCode?: string }
  | { ok: false; status: number; error: string };

/** `prompt` is the idea (or, when `previousCode` is given, the change the user wants). */
export function validateGenerateRequest(body: Record<string, unknown> | null, maxPromptChars: number): GenerateRequest {
  const prompt = body?.prompt;
  if (!prompt || typeof prompt !== "string" || !prompt.trim()) return { ok: false, status: 400, error: "Missing prompt" };
  if (prompt.length > maxPromptChars) return { ok: false, status: 413, error: `Prompt is too long (max ${maxPromptChars} characters)` };

  const prev = body?.previousCode;
  if (prev === undefined || prev === null) return { ok: true, prompt };
  if (typeof prev !== "string" || !prev.trim()) return { ok: false, status: 400, error: "previousCode must be the app's HTML" };
  if (prev.length > MAX_PREVIOUS_CODE_CHARS) return { ok: false, status: 413, error: `That app is too large to change (max ${MAX_PREVIOUS_CODE_CHARS.toLocaleString("en-US")} characters)` };
  if (!/<html[\s>]|<!doctype/i.test(prev)) return { ok: false, status: 400, error: "previousCode doesn't look like an HTML app" };
  return { ok: true, prompt, previousCode: prev };
}

/** What the model is told when it is editing an existing app instead of starting from scratch. */
export function buildEditPrompt(previousCode: string, change: string): string {
  return `Here is the app as it is right now:\n\n${previousCode}\n\n---\nThe user asked for this change:\n${change}\n\nReturn the COMPLETE updated HTML file with the change applied. Keep everything that already works, keep the same libraries and structure unless the change needs otherwise, and follow all the earlier requirements (single file, inline CSS and JavaScript, under the size budget, ends with </html>). Return ONLY the HTML, starting with <!DOCTYPE html>.`;
}
