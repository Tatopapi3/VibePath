// For every Python/JS quiz question, generate a short "prove it in code" starter snippet, run it for real, and write
// lib/content/tryit.json = { [lessonId]: { lang, code: [snippet per question] } }
import Anthropic from "@anthropic-ai/sdk";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync as wf } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { shouldSkip } from "./verify.mjs";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const { languages, units, lessons } = JSON.parse(readFileSync(new URL("./.cache/current.json", import.meta.url), "utf8"));
const PY = process.env.PYTHON_BIN || "/opt/homebrew/bin/python3.11";
const tmp = mkdtempSync(join(tmpdir(), "vp-tryit-"));
mkdirSync(new URL("./.cache/tryit/", import.meta.url), { recursive: true });

function runOut(lang, code) {
  if (shouldSkip(lang, code)) return { ok: false, err: "uses an API the in-app runner doesn't have (browser/network/files/input)" };
  const f = join(tmp, lang === "python" ? "t.py" : "t.mjs");
  wf(f, code);
  const r = lang === "python" ? spawnSync(PY, ["-I", f], { encoding: "utf8", timeout: 8000 }) : spawnSync("node", [f], { encoding: "utf8", timeout: 8000 });
  if (r.status !== 0) return { ok: false, err: ((r.stderr || r.error?.message) + "").trim().split("\n").slice(-2).join(" | ") };
  if (!r.stdout.trim()) return { ok: false, err: "prints nothing; the learner needs visible output" };
  return { ok: true, out: r.stdout };
}

const tool = { name: "submit", description: "Submit snippets", input_schema: { type: "object", properties: { snippets: { type: "array", items: { type: "string" } } }, required: ["snippets"] } };

async function ask(lang, quiz, feedback = "") {
  const qs = quiz.content_json.questions.map((q, i) => `${i + 1}. ${q.question}\n   options: ${q.options.map((o, j) => `[${j}] ${o}`).join(" | ")}`).join("\n");
  const prompt = `${lang} quiz "${quiz.title}". For EACH question write a short runnable ${lang} snippet (max 10 lines) that a learner can run in an in-browser workspace to test the answer for themselves.
- If the question shows code, reproduce that code (completed so it runs and prints its result).
- Otherwise write the smallest experiment that prints evidence for the concept being asked (e.g. print the type, the result, or the effect).
- The snippet must PRINT something (print / console.log), must not read input, use the network, files, timers, DOM or imports other than the standard basics.
- Do NOT put the answer or the correct option in a comment. A single short comment line at the top saying what to try is fine, e.g. "# Run it, then change the values and run again".
Return exactly ${quiz.content_json.questions.length} snippets, in question order.\n\n${qs}${feedback}`;
  const m = await client.messages.stream({ model: "claude-sonnet-5-5", max_tokens: 8000, tools: [tool], tool_choice: { type: "auto" }, messages: [{ role: "user", content: prompt + "\n\nRespond only by calling the submit tool." }] }).finalMessage();
  const use = m.content.find((b) => b.type === "tool_use");
  if (!use) throw new Error("no tool call");
  return use.input.snippets;
}

async function doQuiz(lang, quiz) {
  const file = new URL(`./.cache/tryit/${quiz.id}.json`, import.meta.url);
  if (existsSync(file)) return;
  const n = quiz.content_json.questions.length;
  let snippets = await ask(lang, quiz);
  for (let attempt = 0; attempt < 3; attempt++) {
    const issues = [];
    if (snippets.length !== n) issues.push(`expected ${n} snippets, got ${snippets.length}`);
    snippets.forEach((s, i) => { const r = runOut(lang, s); if (!r.ok) issues.push(`snippet ${i + 1}: ${r.err}`); });
    if (!issues.length) { writeFileSync(file, JSON.stringify({ lang, code: snippets })); console.log("done", lang, quiz.title); return; }
    console.log(`  retry ${quiz.title} (${issues.length}): ${issues[0]}`);
    snippets = await ask(lang, quiz, `\n\nYour previous attempt failed when executed: ${issues.join("; ")}. Resubmit all snippets, fixed.`);
  }
  // Second chance: simulate browser/network ideas with plain objects, then keep whatever runs ("" = no workspace for that question).
  snippets = await ask(lang, quiz, "\n\nIMPORTANT: the workspace has NO browser, DOM, network, file system or imports. For DOM/event/fetch/Node topics, SIMULATE the idea with plain objects, arrays and functions (e.g. a fake element object, a hand-written event dispatcher, a Promise that resolves with sample data) so the snippet still runs and prints evidence.");
  const kept = snippets.slice(0, n).map((sn) => (runOut(lang, sn).ok ? sn : ""));
  while (kept.length < n) kept.push("");
  writeFileSync(file, JSON.stringify({ lang, code: kept }));
  console.log(kept.every(Boolean) ? "done(simulated)" : `PARTIAL ${kept.filter(Boolean).length}/${n}`, lang, quiz.title);
}

const todo = [];
for (const lang of ["python", "javascript"]) {
  const L = languages.find((l) => l.slug === lang);
  for (const u of units.filter((x) => x.language_id === L.id)) for (const q of lessons.filter((x) => x.unit_id === u.id && x.type === "quiz")) todo.push([lang, q]);
}
await Promise.all(Array.from({ length: 5 }, async () => { while (todo.length) { const [lang, q] = todo.shift(); try { await doQuiz(lang, q); } catch (e) { console.log("FAILED", q.title, String(e).slice(0, 150)); } } }));

// merge all per-quiz files
const out = {};
for (const lang of ["python", "javascript"]) {
  const L = languages.find((l) => l.slug === lang);
  for (const u of units.filter((x) => x.language_id === L.id)) for (const q of lessons.filter((x) => x.unit_id === u.id && x.type === "quiz")) {
    const f = new URL(`./.cache/tryit/${q.id}.json`, import.meta.url);
    if (existsSync(f)) out[q.id] = JSON.parse(readFileSync(f, "utf8"));
  }
}
writeFileSync(new URL("../../lib/content/tryit.json", import.meta.url), JSON.stringify(out));
console.log("finished tryit:", Object.keys(out).length, "quizzes");
