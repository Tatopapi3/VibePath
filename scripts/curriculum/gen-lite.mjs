// Lessons + quizzes (no executable challenges) for the non-runnable tracks: html, css, sql, react, git, typescript, product.
import Anthropic from "@anthropic-ai/sdk";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { verifyQuiz } from "./verify.mjs";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const { languages, units, lessons } = JSON.parse(readFileSync(new URL("./.cache/current.json", import.meta.url), "utf8"));
const outDir = new URL("./.cache/gen-lite/", import.meta.url);
mkdirSync(outDir, { recursive: true });
const TARGET = ["typescript", "html", "css", "sql", "react", "git", "product"];

const card = { type: "object", properties: { title: { type: "string" }, body: { type: "string", description: "2-4 sentences, beginner-friendly, explains the why" }, code: { type: "string", description: "short correct snippet (<=12 lines); for product lessons use a short example document/outline instead of code" } }, required: ["title", "body", "code"] };
const quiz = { type: "object", properties: { title: { type: "string" }, questions: { type: "array", minItems: 6, maxItems: 6, items: { type: "object", properties: { question: { type: "string" }, options: { type: "array", items: { type: "string" }, minItems: 4, maxItems: 4 }, correct: { type: "integer", minimum: 0, maximum: 3 }, explanation: { type: "string" } }, required: ["question", "options", "correct", "explanation"] } } }, required: ["title", "questions"] };
const tool = { name: "submit_unit", description: "Submit new content", input_schema: { type: "object", properties: { newLessons: { type: "array", minItems: 4, maxItems: 4, items: { type: "object", properties: { title: { type: "string" }, cards: { type: "array", minItems: 3, maxItems: 4, items: card } }, required: ["title", "cards"] } }, newQuizzes: { type: "array", minItems: 2, maxItems: 2, items: quiz } }, required: ["newLessons", "newQuizzes"] } };

async function doUnit(L, u) {
  const file = new URL(`${L.slug}-u${u.display_order}.json`, outDir);
  if (existsSync(file)) return;
  const have = lessons.filter((x) => x.unit_id === u.id).map((x) => x.type === "lesson" ? `LESSON "${x.title}": ${(x.content_json.cards || []).map((c) => c.title).join("; ")}` : `${x.type.toUpperCase()} "${x.title}"`).join("\n");
  const prompt = `Track: ${L.name}. Unit ${u.display_order}: "${u.title}" (${u.description || ""}).\nAlready in the unit:\n${have}\n\nWrite 4 NEW lessons (3-4 cards each) that go well beyond the existing ones and form a coherent beginner-to-confident progression, plus 2 checkpoint quizzes (6 questions each). Quiz questions test understanding (what does this do / spot the mistake / why), four distinct options, correct index spread over 0-3, explanations that say why the best distractor is wrong. Code in cards must be correct, modern and idiomatic.`;
  const run = async (extra = "") => {
    const m = await client.messages.stream({ model: "claude-sonnet-5-5", max_tokens: 20000, system: "You are a veteran bootcamp curriculum author writing for VibePath, for beginners and career changers. Warm, concrete, accurate. Respond only by calling the submit_unit tool.", tools: [tool], tool_choice: { type: "auto" }, messages: [{ role: "user", content: prompt + extra + "\n\nRespond only by calling the submit_unit tool." }] }).finalMessage();
    const use = m.content.find((b) => b.type === "tool_use");
    if (!use) throw new Error("no tool call");
    return use.input;
  };
  let res = await run();
  for (let i = 0; i < 2; i++) {
    const issues = res.newQuizzes.flatMap(verifyQuiz);
    if (!issues.length) break;
    res = await run(`\nA previous attempt had these problems, avoid them: ${issues.join("; ")}`);
  }
  writeFileSync(file, JSON.stringify(res, null, 1));
  console.log("done", L.slug, u.display_order, u.title);
}

const queue = [];
for (const slug of TARGET) { const L = languages.find((l) => l.slug === slug); for (const u of units.filter((x) => x.language_id === L.id)) queue.push([L, u]); }
await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) { const [L, u] = queue.shift(); try { await doUnit(L, u); } catch (e) { console.log("FAILED", L.slug, u.title, String(e).slice(0, 200)); } } }));
console.log("finished lite");
