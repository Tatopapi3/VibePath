// Import payload for the non-runnable tracks. Uses the pre-import snapshot so Python/JS rows are never touched.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { verifyQuiz } from "./verify.mjs";

const { languages, units, lessons } = JSON.parse(readFileSync(new URL("./.cache/current.json", import.meta.url), "utf8"));
const dir = new URL("./.cache/gen-lite/", import.meta.url);
const REWARD = { lesson: [15, 5], quiz: [20, 8] };
const updates = [], inserts = [];
let problems = 0;
for (const f of readdirSync(dir).filter((x) => x.endsWith(".json"))) {
  const [slug, uo] = f.replace(".json", "").split("-u");
  const L = languages.find((l) => l.slug === slug);
  const u = units.find((x) => x.language_id === L.id && x.display_order === Number(uo));
  const gen = JSON.parse(readFileSync(new URL(f, dir), "utf8"));
  gen.newQuizzes.forEach((q) => verifyQuiz(q).forEach((p) => { problems++; console.log("BAD QUIZ", slug, p); }));
  const existing = lessons.filter((x) => x.unit_id === u.id).sort((a, b) => a.display_order - b.display_order);
  const lang = slug === "product" ? "markdown" : slug;
  const les = gen.newLessons.map((l) => ({ title: l.title, data: { cards: l.cards.map((c) => ({ title: c.title, body: c.body, code: c.code, language: lang })) } }));
  const seq = [
    ...existing.filter((x) => x.type === "lesson").map((x) => ({ existing: x })),
    { fresh: "lesson", ...les[0] },
    ...existing.filter((x) => x.type === "challenge").map((x) => ({ existing: x })),
    ...existing.filter((x) => x.type === "quiz").map((x) => ({ existing: x })),
    ...les.slice(1).map((l) => ({ fresh: "lesson", ...l })),
    ...gen.newQuizzes.map((q) => ({ fresh: "quiz", title: q.title, data: { questions: q.questions } })),
  ];
  seq.forEach((n, i) => {
    if (n.existing) updates.push({ id: n.existing.id, display_order: i + 1 });
    else { const [xp, coin] = REWARD[n.fresh]; inserts.push({ id: randomUUID(), unit_id: u.id, title: n.title, type: n.fresh, content_json: n.data, display_order: i + 1, xp_reward: xp, coin_reward: coin }); }
  });
}
writeFileSync(new URL("./.cache/import-lite.json", import.meta.url), JSON.stringify({ updates, inserts, unit_orders: [] }));
console.log(`updates ${updates.length}, inserts ${inserts.length}, problems ${problems}`);
