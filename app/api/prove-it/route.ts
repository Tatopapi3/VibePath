import Anthropic from "@anthropic-ai/sdk";
import { clientIp, rateLimit, readJsonObject, tooManyRequests } from "@/lib/apiGuard";
import { MAX_LESSON_TEXT, proveSystem, proveTool, proveUser } from "@/lib/proveit/prompt";
import { isProveRunnable } from "@/lib/proveit/types";
import { normalizeAiSet } from "@/lib/proveit/validate";

export const maxDuration = 60;

// Same default as the other generators (the model writing code has to get the reference solutions right).
const MODEL = process.env.ANTHROPIC_PROVEIT_MODEL || "claude-sonnet-4-6";
const LANGS = new Set(["python", "javascript", "typescript", "html", "css", "sql", "react", "git", "product"]);

let client: Anthropic | null = null;

// Warm-instance cache so the same lesson is generated once, not once per learner.
const cache = new Map<string, { at: number; body: unknown }>();
const TTL = 6 * 60 * 60_000;
const CAP = 300;

const clean = (v: unknown, max: number): string => (typeof v === "string" ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").slice(0, max) : "");

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json({ error: "Generated checks aren't configured on this deployment." }, { status: 503 });
  }
  const limited = rateLimit(`prove-it:${clientIp(req)}`, 14, 10 * 60_000);
  if (!limited.ok) return tooManyRequests(limited.retryAfterSec);

  const body = await readJsonObject(req);
  const lessonId = clean(body?.lessonId, 64);
  const hash = clean(body?.hash, 24);
  const title = clean(body?.title, 140);
  const unitTitle = clean(body?.unitTitle, 120);
  const language = clean(body?.language, 20);
  const text = clean(body?.content, MAX_LESSON_TEXT + 200);
  const attempt = body?.attempt === 2 ? 2 : 1;
  if (!lessonId || !hash || !title || text.length < 40) return Response.json({ error: "Missing lesson details" }, { status: 400 });
  if (!LANGS.has(language)) return Response.json({ error: "Unknown language" }, { status: 400 });
  const runnable = isProveRunnable(language);

  const key = `${lessonId}:${hash}:${attempt}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) return Response.json(hit.body);

  let input: unknown = null;
  try {
    client ??= new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    const message = await client.messages.create({
      model: MODEL,
      max_tokens: 4500,
      temperature: attempt === 2 ? 0.9 : 0.4,
      system: proveSystem(language, title, unitTitle),
      tools: [proveTool(language)],
      tool_choice: { type: "tool", name: "submit_prove_it" },
      messages: [{ role: "user", content: proveUser(title, text) }],
    });
    input = message.content.find((b) => b.type === "tool_use")?.input ?? null;
  } catch (err) {
    console.error("Prove-it generation failed:", err instanceof Error ? err.message : err);
    return Response.json({ error: "Couldn't write your check right now." }, { status: 502 });
  }

  const result = normalizeAiSet(input, language, runnable);
  if (!result.ok) return Response.json({ error: "The generated check wasn't usable." }, { status: 502 });
  const payload = { mc: result.set.mc, code: result.set.code, dropped: result.set.dropped };
  if (cache.size >= CAP) cache.delete(cache.keys().next().value as string);
  cache.set(key, { at: Date.now(), body: payload });
  return Response.json(payload);
}
