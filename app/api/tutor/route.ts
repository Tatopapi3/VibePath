import Anthropic from "@anthropic-ai/sdk";
import { clientIp, rateLimit, tooManyRequests } from "@/lib/apiGuard";
import { getCurriculumIndex, groundingBlock, search } from "@/lib/tutor/retrieval";

export const maxDuration = 30;

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// Haiku keeps the tutor snappy and cheap for a back-and-forth chat, and
// well inside this route's 30s cap. Matches app/api/explain/route.ts.
const MODEL = "claude-haiku-4-5-20251001";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface PageContext {
  kind: "build" | "lesson" | "learn" | "practice" | "play" | "journey" | "roadmap" | "cheatsheet" | "philosophy" | "sandbox" | "generic";
  title?: string;
  detail?: string;
  /** The app section the learner is in right now (for example "AI Roadmap"): the tutor must stay in it. */
  section?: string;
}

const BASE_SYSTEM = `You are the VibePath tutor — a warm, encouraging coding teacher for people learning to build apps.

Style:
- Explain like you're pairing with a beginner. Short paragraphs, concrete examples.
- Prefer showing a tiny code snippet over a wall of prose.
- When they're stuck, ask one clarifying question or give the next single step — don't dump everything.
- If they paste an error, explain what it means in plain language, then the fix.
- Never be condescending. It's fine to say "great question".
- Keep answers focused; a few sentences to a few short paragraphs unless they ask for depth.`;

function sectionLine(ctx?: PageContext): string {
  const label = typeof ctx?.section === "string" ? ctx.section.replace(/[^\w &'·-]/g, "").slice(0, 40).trim() : "";
  return label ? `\n\nThe learner is currently in the "${label}" section of VibePath. Answer for this section, and do not refer to other sections' pages as if they were on screen.` : "";
}

function contextBlock(ctx?: PageContext): string {
  if (!ctx || ctx.kind === "generic") return "";
  if (ctx.kind === "build") {
    return `\n\nThe learner is on the App Builder. They describe an app and Claude generates a single-file HTML/JS app.${
      ctx.detail ? `\n\nHere is the code currently in their preview (may be truncated):\n\`\`\`\n${ctx.detail.slice(0, 6000)}\n\`\`\`\nWhen they ask "how does this work" or "what is X", ground your answer in THIS code.` : ""
    }`;
  }
  if (ctx.kind === "lesson") {
    return `\n\nThe learner is working through the lesson "${ctx.title ?? "a lesson"}".${
      ctx.detail ? `\n\nLesson content:\n${ctx.detail.slice(0, 5000)}\n\nStay on this topic; connect answers back to what the lesson is teaching.` : ""
    }`;
  }
  if (ctx.kind === "play") {
    return `\n\nThe learner is playing Code Quest, a game where they write ${"Python or JavaScript"} to guide a ninja across a pixel map (commands like move_right()/moveRight(), look(), is_clear()).${
      ctx.detail ? `\n\nLevel and their current code:\n${ctx.detail.slice(0, 3000)}\n\nGive hints, not full solutions: point at the concept (loops, if/else, functions) and the specific line that is off.` : ""
    }`;
  }
  if (ctx.kind === "practice") {
    return `\n\nThe learner is in the Practice area (quiz drills and a code playground). Help them reason it out — nudge toward the answer rather than just handing it over.`;
  }
  if (ctx.kind === "roadmap") {
    return `\n\nThe learner is on the AI Roadmap, either a day of the AI Engineer track (a build-first path to shipping production AI) or one of the hands-on neural network labs (small networks that really run in their browser; be honest about what the lab simplifies). You are the coach for this page${
      ctx.title ? `: "${ctx.title}"` : ""
    }. Stay grounded in the lesson below. If they ask something outside it, answer briefly and point back to today's topic. Never invent links, libraries or version numbers; if you aren't sure, say so.
Be direct and concrete, like a good senior teammate: short paragraphs, a tiny code snippet when it helps, one next step rather than a list of ten. Keep replies under about 180 words unless they ask for depth.
If they ask to be quizzed, ask exactly ONE interview-style question about today's topic and wait for their answer. When they answer, say what was right, what was missing, and what a strong answer sounds like in two or three sentences.${
      ctx.detail ? `\n\n--- LESSON ---\n${ctx.detail.slice(0, 7000)}` : ""
    }`;
  }
  if (ctx.kind === "cheatsheet") {
    return `\n\nThe learner is reading a cheat sheet${ctx.title ? `: "${ctx.title}"` : ""}, a short code reference they read BEFORE the lessons and coding exercises. They may be a complete beginner: use plain words, define any term in one phrase, and never assume they remember an earlier row. When they ask about a row, say what it does, show what it prints for a tiny example, and give one common mistake. If they ask to be quizzed, ask exactly ONE short question about the section and wait. Keep replies under about 150 words and end by pointing at the next thing to try.${
      ctx.detail ? `\n\n--- WHAT IS ON THEIR SCREEN ---\n${ctx.detail.slice(0, 6000)}` : ""
    }`;
  }
  if (ctx.kind === "philosophy") {
    return `\n\nThe learner is reading "Juan's Philosophy", a short guide for people with no technical background who want to switch into technology and learn to code. Juan Fernandez is an AI Product Engineer and a Pursuit Fellow. His path has four steps: (1) vibe code, describing an app and watching the code appear as it is built so you see the parts an app is made of; (2) build small projects in HTML, CSS and JavaScript; (3) then Python and SQL; (4) make your own projects. The Sandbox is a free workspace for all of it. Be encouraging and plain-spoken. Answer questions about where to start or what the parts of an app are (front end, back end, database, API, hosting). Do not invent facts about Juan's life or about Pursuit; if asked something personal, say you don't know and suggest reading the page.`;
  }
  if (ctx.kind === "sandbox") {
    return `\n\nThe learner is in the Sandbox, a free beginner workspace with three tabs: Web page (HTML, CSS, JavaScript with a live preview), Python, and SQL (SQLite). They may be a complete beginner: use plain words and define any term in a phrase. When they paste or ask about an error, say what it means, which line it points at, and the smallest fix. Encourage them to break things on purpose and read the message.${
      ctx.detail ? `\n\n--- WHAT IS IN THEIR EDITOR ---\n${ctx.detail.slice(0, 5000)}` : ""
    }`;
  }
  if (ctx.kind === "journey") {
    return `\n\nThe learner is on the Journey page, which lists every lesson in order with their progress. Help them decide what to do next.`;
  }
  if (ctx.kind === "learn") {
    return `\n\nThe learner is browsing the curriculum (or their saved projects). Each language starts with its cheat sheet. Help them figure out what to study next and answer questions about concepts.`;
  }
  return "";
}

export async function POST(req: Request) {
  const limited = rateLimit(`tutor:${clientIp(req)}`, 40, 10 * 60_000);
  if (!limited.ok) return tooManyRequests(limited.retryAfterSec);

  let body: { messages?: ChatMessage[]; context?: PageContext };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const messages = (body.messages ?? [])
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-20)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 8000) }));

  if (messages.length === 0 || messages[messages.length - 1].role !== "user") {
    return Response.json({ error: "Last message must be from the user" }, { status: 400 });
  }

  // Ground the answer in the real curriculum: retrieve the lessons closest to
  // the question (plus the page the learner is on). If the curriculum can't
  // be loaded, the tutor simply answers without it.
  let grounding = "";
  try {
    const index = body.context?.kind === "roadmap" || body.context?.kind === "cheatsheet" || body.context?.kind === "philosophy" ? null : await getCurriculumIndex();
    if (index) {
      const query = `${messages[messages.length - 1].content} ${body.context?.title ?? ""}`;
      grounding = groundingBlock(search(index, query, 3));
    }
  } catch (err) {
    console.error("Tutor retrieval failed:", err);
  }

  let stream;
  try {
    stream = anthropic.messages.stream({
      model: MODEL,
      max_tokens: 1200,
      system: BASE_SYSTEM + sectionLine(body.context) + contextBlock(body.context) + grounding,
      messages,
    });
  } catch (err) {
    console.error("Tutor stream failed to start:", err);
    return Response.json({ error: "Couldn't reach the tutor. Try again." }, { status: 502 });
  }

  const iterator = stream[Symbol.asyncIterator]();
  let first;
  try {
    first = await iterator.next();
  } catch (err) {
    console.error("Tutor failed before streaming:", err);
    return Response.json({ error: "Couldn't reach the tutor. Try again." }, { status: 502 });
  }

  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      try {
        let result = first;
        while (!result.done) {
          const chunk = result.value;
          if (chunk.type === "content_block_delta" && chunk.delta.type === "text_delta") {
            controller.enqueue(encoder.encode(chunk.delta.text));
          }
          result = await iterator.next();
        }
      } catch (err) {
        console.error("Tutor stream error:", err);
      } finally {
        controller.close();
      }
    },
  });

  return new Response(readable, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}
