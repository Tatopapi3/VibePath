import { readFileSync } from "node:fs";
import { runSnippet, verifyQuiz, verifyChallenge } from "./verify.mjs";
const { languages, units, lessons } = JSON.parse(readFileSync(new URL("./.cache/current.json", import.meta.url), "utf8"));
const langOf = (u) => languages.find((l) => l.id === u.language_id);
let cards = 0, ran = 0, skipped = 0; const bad = [];
let ungradable = 0, challenges = 0;
for (const les of lessons) {
  const u = units.find((x) => x.id === les.unit_id); const L = langOf(u)?.slug;
  if (!["python", "javascript"].includes(L)) continue;
  const where = `${L} u${u.display_order} "${u.title}" › ${les.title}`;
  if (les.type === "lesson") for (const c of les.content_json.cards || []) {
    cards++; if (!c.code) continue;
    const r = runSnippet(L, c.code); if (r.skipped) skipped++; else ran++;
    if (!r.ok) bad.push(`${where} › card "${c.title}": ${r.err}`);
  }
  if (les.type === "quiz") verifyQuiz(les.content_json).forEach((p) => bad.push(`${where}: ${p}`));
  if (les.type === "challenge") {
    challenges++;
    const gradable = (les.content_json.testCases || []).filter((t) => t.input).length;
    if (!gradable) ungradable++;
  }
}
console.log(`cards ${cards} (ran ${ran}, skipped ${skipped}); challenges ${challenges}, NOT auto-gradable ${ungradable}`);
console.log(bad.length ? "PROBLEMS:\n" + bad.join("\n") : "no problems in executable snippets / quizzes");
