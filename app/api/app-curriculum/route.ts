import Anthropic from "@anthropic-ai/sdk";
import { MAX_PROMPT_CHARS, clientIp, rateLimit, readJsonObject, tooManyRequests } from "@/lib/apiGuard";
import { MAX_CODE_FOR_CURRICULUM, buildCurriculumPrompt, extractJsonObject } from "@/lib/appcurriculum/prompt";
import { normalizeCurriculum } from "@/lib/appcurriculum/validate";

export const maxDuration = 60;

// Same model the app builder uses, so quality matches the app it is teaching; override with an env var.
const MODEL = process.env.ANTHROPIC_CURRICULUM_MODEL || "claude-sonnet-4-6";

let client: Anthropic | null = null;

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json({ error: "Personal curricula aren't configured on this deployment." }, { status: 503 });
  }
  const limited = rateLimit(`app-curriculum:${clientIp(req)}`, 5, 10 * 60_000);
  if (!limited.ok) return tooManyRequests(limited.retryAfterSec);

  const body = await readJsonObject(req);
  const code = body?.code;
  const prompt = typeof body?.prompt === "string" ? body.prompt.slice(0, MAX_PROMPT_CHARS) : "";
  if (typeof code !== "string" || !code.trim()) return Response.json({ error: "Missing app code" }, { status: 400 });
  if (code.length > MAX_CODE_FOR_CURRICULUM) return Response.json({ error: "That app is too large to turn into lessons." }, { status: 413 });

  let text = "";
  try {
    client ??= new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    const message = await client.messages.create({
      model: MODEL,
      max_tokens: 7000,
      messages: [{ role: "user", content: buildCurriculumPrompt(code, prompt || "an app") }],
    });
    text = message.content.map((b) => (b.type === "text" ? b.text : "")).join("");
  } catch (err) {
    console.error("App curriculum failed:", err instanceof Error ? err.message : err);
    return Response.json({ error: "Couldn't build your lessons right now. Please try again in a moment." }, { status: 502 });
  }

  const result = normalizeCurriculum(extractJsonObject(text), code);
  if (!result.ok) return Response.json({ error: result.error }, { status: 502 });
  return Response.json({ curriculum: result.curriculum, dropped: result.dropped });
}
