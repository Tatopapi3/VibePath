// Merge .cache/current.json (live DB snapshot) with .cache/gen/*.json into one import payload.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { verifyChallenge, verifyQuiz, runSnippet } from "./verify.mjs";

const { languages, units, lessons } = JSON.parse(readFileSync(new URL("./.cache/current.json", import.meta.url), "utf8"));
const REWARD = { lesson: [15, 5], quiz: [20, 8], challenge: [30, 12] };

// Python reads better in this order (Flow Control before Functions; Projects last).
const PY_ORDER = ["Basics & Getting Started", "Variables & Type Conversions", "Data Types & Structures", "Flow Control", "Functions & Logic", "Strings & List Operations", "Tuples, Dictionaries, & Sets", "Object-Oriented Programming", "Modules & APIs", "Working With Private APIs", "Projects & Real-World Use"];

const updates = [], inserts = [], unitOrders = [];
let problems = 0;

const lessonNode = (l, lang) => ({ cards: l.cards.map((c) => ({ title: c.title, body: c.body, code: c.code, language: lang })) });
const challengeNode = (c, lang) => ({
  description: c.description, instructions: c.instructions, starterCode: c.starterCode, language: lang,
  hints: c.hints, testCases: c.testCases.map((t, i) => ({ id: String(i + 1), description: t.description, input: t.input, expected: t.expected })),
});

for (const lang of ["python", "javascript"]) {
  const L = languages.find((l) => l.slug === lang);
  const lus = units.filter((u) => u.language_id === L.id);
  if (lang === "python") PY_ORDER.forEach((t, i) => { const u = lus.find((x) => x.title === t); if (!u) throw new Error("missing unit " + t); unitOrders.push({ id: u.id, display_order: i + 1 }); });
  for (const u of lus) {
    const file = `./.cache/gen/${lang}-u${u.display_order}.json`;
    const gen = JSON.parse(readFileSync(new URL(file, import.meta.url), "utf8"));
    const existing = lessons.filter((x) => x.unit_id === u.id).sort((a, b) => a.display_order - b.display_order);
    const rewriteMap = new Map((gen.__rewriteTitles || []).map((r, i) => [r.id, gen.rewrittenChallenges[i]]));

    // final verification gate: everything we ship has been executed
    for (const les of gen.newLessons) for (const c of les.cards) { const r = runSnippet(lang, c.code); if (!r.ok) { problems++; console.log("BAD CARD", lang, u.title, c.title, r.err); } }
    gen.newQuizzes.forEach((q) => verifyQuiz(q).forEach((p) => { problems++; console.log("BAD QUIZ", lang, u.title, p); }));
    [...gen.newChallenges, ...(gen.rewrittenChallenges || [])].forEach((c) => verifyChallenge({ ...c, language: lang }).forEach((p) => { problems++; console.log("BAD CHALLENGE", lang, u.title, c.title, p); }));

    const exLessons = existing.filter((x) => x.type === "lesson");
    const exQuizzes = existing.filter((x) => x.type === "quiz");
    const exChal = existing.filter((x) => x.type === "challenge");
    const seq = [];
    exLessons.forEach((x) => seq.push({ existing: x }));
    seq.push({ fresh: "lesson", data: lessonNode(gen.newLessons[0], lang), title: gen.newLessons[0].title });
    exChal.forEach((x) => seq.push({ existing: x }));
    exQuizzes.forEach((x) => seq.push({ existing: x }));
    gen.newLessons.slice(1).forEach((l) => seq.push({ fresh: "lesson", data: lessonNode(l, lang), title: l.title }));
    gen.newChallenges.forEach((c) => seq.push({ fresh: "challenge", data: challengeNode(c, lang), title: c.title }));
    gen.newQuizzes.forEach((q) => seq.push({ fresh: "quiz", data: { questions: q.questions }, title: q.title }));

    seq.forEach((n, i) => {
      const display_order = i + 1;
      if (n.existing) {
        const rw = rewriteMap.get(n.existing.id);
        updates.push({ id: n.existing.id, display_order, ...(rw ? { content_json: challengeNode(rw, lang) } : {}) });
      } else {
        const [xp, coin] = REWARD[n.fresh];
        inserts.push({ id: randomUUID(), unit_id: u.id, title: n.title, type: n.fresh, content_json: n.data, display_order, xp_reward: xp, coin_reward: coin });
      }
    });
  }
}
const payload = { updates, inserts, unit_orders: unitOrders };
writeFileSync(new URL("./.cache/import.json", import.meta.url), JSON.stringify(payload));
console.log(`updates ${updates.length} (rewritten ${updates.filter((u) => u.content_json).length}), inserts ${inserts.length}, unit orders ${unitOrders.length}, problems ${problems}`);
