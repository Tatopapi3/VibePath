import Anthropic from "@anthropic-ai/sdk";
import { MAX_PROMPT_CHARS, clientIp, rateLimit, readJsonObject, tooManyRequests } from "@/lib/apiGuard";

export const maxDuration = 30;

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: Request) {
  const limited = rateLimit(`explain:${clientIp(req)}`, 20, 10 * 60_000);
  if (!limited.ok) return tooManyRequests(limited.retryAfterSec);

  const body = await readJsonObject(req);
  if (!body || typeof body.code !== "string" || !body.code.trim()) {
    return Response.json({ error: "Missing code" }, { status: 400 });
  }
  const prompt = typeof body.prompt === "string" ? body.prompt.slice(0, MAX_PROMPT_CHARS) : "";
  const truncated = body.code.slice(0, 5000);

  let message;
  try {
    message = await anthropic.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 2000,
      messages: [
        {
          role: "user",
          content: `You are a coding teacher. The user just built this app: "${prompt}".

  Here is the code that was generated:
  \`\`\`
  ${truncated}
  \`\`\`

  Create a lesson with 4-5 sections teaching the key concepts used in this code.
  Each section should be engaging and educational for a beginner.

  Return ONLY valid JSON in this exact format:
  {
    "sections": [
      {
        "title": "Section title",
        "emoji": "relevant emoji",
        "concept": "One sentence explaining the core concept",
        "explanation": "2-3 sentences explaining it clearly for a beginner",
        "codeHint": "a short relevant code snippet (1-3 lines)",
        "takeaway": "The key thing to remember"
      }
    ]
  }`,
        },
      ],
    });
  } catch (err) {
    console.error("Explain failed:", err);
    return Response.json({ sections: [], error: "Couldn't build the lesson. Try again." }, { status: 502 });
  }

  const text = message.content[0].type === "text" ? message.content[0].text : "";
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) return Response.json({ sections: [] }, { status: 200 });

  try {
    const data = JSON.parse(match[0]);
    return Response.json(data);
  } catch {
    return Response.json({ sections: [] }, { status: 200 });
  }
}
