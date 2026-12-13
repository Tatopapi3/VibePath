// Generate curriculum expansion per unit with Claude, then verify by execution and retry failures.
// usage: node gen.mjs <python|javascript> [unitOrder ...]
import Anthropic from "@anthropic-ai/sdk";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { runSnippet, verifyChallenge, verifyQuiz } from "./verify.mjs";

const env = Object.fromEntries(readFileSync(new URL("../../.env.local", import.meta.url), "utf8").split("\n").filter((l) => l.includes("=")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).replace(/^"|"$/g, "")]));
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY || env.ANTHROPIC_API_KEY });
const MODEL = "claude-sonnet-5-5";
const { languages, units, lessons } = JSON.parse(readFileSync(new URL("./.cache/current.json", import.meta.url), "utf8"));
const lang = process.argv[2];
const only = process.argv.slice(3).map(Number);
const L = languages.find((l) => l.slug === lang);
const outDir = new URL("./.cache/gen/", import.meta.url);
mkdirSync(outDir, { recursive: true });

const cardSchema = { type: "object", properties: { title: { type: "string" }, body: { type: "string", description: "2-4 sentences, plain language for a beginner, explains the why" }, code: { type: "string", description: "complete runnable snippet (<=12 lines) that prints its result; comment shows the output" } }, required: ["title", "body", "code"] };
const challengeSchema = { type: "object", properties: {
  title: { type: "string" }, description: { type: "string", description: "one line" },
  instructions: { type: "string", description: "exact spec: function name `solution`, parameters, return value, with one worked example" },
  starterCode: { type: "string", description: "defines `solution(...)` with a TODO comment and a placeholder body that FAILS the tests (e.g. pass / return null)" },
  solutionCode: { type: "string", description: "correct reference implementation of `solution`" },
  hints: { type: "array", items: { type: "string" }, minItems: 2, maxItems: 3 },
  testCases: { type: "array", minItems: 5, maxItems: 6, items: { type: "object", properties: { input: { type: "string", description: "the arguments exactly as they'd be written in a call, e.g. `[1, 2, 3], 2` (JS syntax for JS, Python syntax for Python)" }, expected: { type: "string", description: lang === "python" ? "exactly what Python's str() of the return value prints, e.g. `True`, `[1, 2]`, `{'a': 1}`, `hello`" : "string results as the bare text; everything else as JSON.stringify output, e.g. `true`, `[1,2]`, `{\"a\":1}`, `null`" }, description: { type: "string", description: "what this case checks, include edge cases" } }, required: ["input", "expected", "description"] } },
}, required: ["title", "description", "instructions", "starterCode", "solutionCode", "hints", "testCases"] };
const quizSchema = { type: "object", properties: { title: { type: "string" }, questions: { type: "array", minItems: 6, maxItems: 6, items: { type: "object", properties: { question: { type: "string" }, options: { type: "array", items: { type: "string" }, minItems: 4, maxItems: 4 }, correct: { type: "integer", minimum: 0, maximum: 3 }, explanation: { type: "string", description: "why the right answer is right and the most tempting wrong one is wrong" } }, required: ["question", "options", "correct", "explanation"] } } }, required: ["title", "questions"] };

const tool = (nQuiz, nChal, nRewrite) => ({
  name: "submit_unit", description: "Submit the new curriculum content for this unit",
  input_schema: { type: "object", properties: {
    newLessons: { type: "array", minItems: 2, maxItems: 3, items: { type: "object", properties: { title: { type: "string" }, cards: { type: "array", minItems: 3, maxItems: 4, items: cardSchema } }, required: ["title", "cards"] } },
    newQuizzes: { type: "array", minItems: nQuiz, maxItems: nQuiz, items: quizSchema },
    newChallenges: { type: "array", minItems: nChal, maxItems: nChal, items: challengeSchema },
    ...(nRewrite ? { rewrittenChallenges: { type: "array", minItems: nRewrite, maxItems: nRewrite, items: challengeSchema } } : {}),
  }, required: ["newLessons", "newQuizzes", "newChallenges", ...(nRewrite ? ["rewrittenChallenges"] : [])] },
});

const SYSTEM = `You are a veteran bootcamp curriculum author writing for VibePath, an app where beginners (career changers, no prior coding) learn ${L.name}. Tone: warm, concrete, never condescending. Each lesson card teaches ONE idea with a runnable example.
Hard rules:
- Every code snippet must run as-is with no input(), no network, no files, no browser APIs (no document/window/fetch), and must print or console.log its result.
- Challenges are graded automatically by calling a function named \`solution\` with each test input and comparing the returned value. Use pure functions only. Cover typical cases AND edge cases (empty, zero, negative, ties, duplicates). 5-6 test cases each. The starterCode must NOT pass the tests.
- Quiz questions test understanding, not trivia: include "what does this code print" items, spot-the-bug items and why-questions. Four distinct options each, only one correct, spread the correct index across 0-3.
- Progress from easy to harder across the unit, build on what the existing lessons already covered, do not repeat their cards.
- ${lang === "python" ? "Python 3.11 syntax; f-strings are fine. Use snake_case." : "Modern JavaScript (ES2022), const/let, arrow functions fine. Use camelCase."}
- Always respond by calling the submit_unit tool.`;

function summarize(unit) {
  const ls = lessons.filter((x) => x.unit_id === unit.id).sort((a, b) => a.display_order - b.display_order);
  return ls.map((x) => {
    if (x.type === "lesson") return `LESSON "${x.title}": cards = ${(x.content_json.cards || []).map((c) => c.title).join("; ")}`;
    if (x.type === "quiz") return `QUIZ "${x.title}"`;
    if (x.type === "challenge") return `CHALLENGE "${x.title}"`;
    return `${x.type} "${x.title}"`;
  }).join("\n");
}

async function ask(prompt, nQuiz, nChal, nRewrite) {
  const t = tool(nQuiz, nChal, nRewrite);
  const stream = client.messages.stream({ model: MODEL, max_tokens: 20000, system: SYSTEM, tools: [t], tool_choice: { type: "auto" }, messages: [{ role: "user", content: prompt + "\n\nRespond only by calling the submit_unit tool." }] });
  const msg = await stream.finalMessage();
  const use = msg.content.find((b) => b.type === "tool_use");
  if (!use) throw new Error("no tool call: " + JSON.stringify(msg.content).slice(0, 300));
  return use.input;
}

function check(res) {
  const issues = [];
  (res.newLessons || []).forEach((les, i) => les.cards.forEach((c, j) => { const r = runSnippet(lang, c.code); if (!r.ok) issues.push(`newLessons[${i}].cards[${j}] "${c.title}" crashed: ${r.err}`); }));
  (res.newQuizzes || []).forEach((q, i) => verifyQuiz(q).forEach((p) => issues.push(`newQuizzes[${i}]: ${p}`)));
  for (const key of ["newChallenges", "rewrittenChallenges"]) (res[key] || []).forEach((ch, i) => verifyChallenge({ ...ch, language: lang }).forEach((p) => issues.push(`${key}[${i}] "${ch.title}": ${p}`)));
  return issues;
}

async function doUnit(unit) {
  const file = new URL(`${lang}-u${unit.display_order}.json`, outDir);
  if (existsSync(file) && !process.env.FORCE) { console.log("skip (cached)", lang, unit.display_order); return; }
  const ls = lessons.filter((x) => x.unit_id === unit.id);
  const hasQuiz = ls.some((x) => x.type === "quiz");
  const oldChal = ls.filter((x) => x.type === "challenge" && !(x.content_json.testCases || []).some((t) => t.input));
  const nQuiz = hasQuiz ? 1 : 2, nChal = ls.some((x) => x.type === "challenge") ? 2 : 3;
  const rewriteBlock = oldChal.length ? `\n\nExisting challenge(s) that are NOT auto-gradable and must be rewritten into gradable \`solution()\` challenges that keep the same title and teaching goal (adapt browser/DOM/async ideas into pure functions on strings/arrays/objects):\n${oldChal.map((c) => JSON.stringify({ title: c.title, description: c.content_json.description, instructions: c.content_json.instructions })).join("\n")}` : "";
  const prompt = `Unit ${unit.display_order} of the ${L.name} path: "${unit.title}" (${unit.description || ""}).\nWhat the unit already has:\n${summarize(unit)}${rewriteBlock}\n\nWrite: ${lang === "python" ? "" : ""}2-3 NEW lessons (3-4 cards each) that deepen this unit beyond the existing cards, ${nQuiz} new quiz${nQuiz > 1 ? "zes" : ""} (6 questions each, titled like a checkpoint), ${nChal} new auto-gradable challenges${oldChal.length ? `, and ${oldChal.length} rewritten challenge(s)` : ""}.`;
  let res = await ask(prompt, nQuiz, nChal, oldChal.length);
  for (let attempt = 0; attempt < 3; attempt++) {
    const issues = check(res);
    if (!issues.length) break;
    console.log(`  [${lang} u${unit.display_order}] attempt ${attempt + 1}: ${issues.length} issue(s):\n   - ${issues.slice(0, 6).join("\n   - ")}`);
    if (attempt === 2) { res.__issues = issues; break; }
    const fixed = await ask(`${prompt}\n\nYour previous submission failed automated verification (all code was executed; challenges were run against their own test cases):\n${issues.map((i) => "- " + i).join("\n")}\n\nHere is the previous submission; resubmit the FULL corrected content (keep what was fine):\n${JSON.stringify(res)}`, nQuiz, nChal, oldChal.length);
    res = fixed;
  }
  res.__rewriteTitles = oldChal.map((c) => ({ id: c.id, title: c.title }));
  writeFileSync(file, JSON.stringify(res, null, 1));
  console.log(`done ${lang} u${unit.display_order} ${unit.title}${res.__issues ? "  !! UNRESOLVED " + res.__issues.length : ""}`);
}

const todo = units.filter((u) => u.language_id === L.id && (!only.length || only.includes(u.display_order))).sort((a, b) => a.display_order - b.display_order);
const queue = [...todo];
await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) { const u = queue.shift(); try { await doUnit(u); } catch (e) { console.log("FAILED", lang, u.display_order, String(e).slice(0, 300)); } } }));
console.log("finished", lang);
