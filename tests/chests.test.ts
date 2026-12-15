import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { CHESTS, chestChallenge, chestPassScore, chestStarsFor } from "@/lib/play/chests";
import { QUIZ_LENGTH } from "@/lib/play/difficulty";
import { canAutoGrade, detectEntry, gradableCases } from "@/lib/practice/grade";

const jsFmt = (v: unknown) => (typeof v === "string" ? v : typeof v === "number" ? String(v) : JSON.stringify(v));

describe("treasure chests", () => {
  it("has nineteen chests with unique ids, a clear learning order and valid prerequisites", () => {
    expect(CHESTS).toHaveLength(19);
    expect(new Set(CHESTS.map((c) => c.id)).size).toBe(19);
    expect(CHESTS.map((c) => c.order)).toEqual(CHESTS.map((_, i) => i + 1));
    const seen = new Set<number>();
    for (const c of CHESTS) {
      for (const n of c.needs) expect(seen.has(n), `${c.title} needs chest ${n} earlier on the path`).toBe(true);
      seen.add(c.id);
    }
    expect(CHESTS[0].needs).toEqual([]);
  });

  it("gets harder as you go: beginner, then medium, then hard, with longer quizzes", () => {
    const rank = { beginner: 0, medium: 1, hard: 2 } as const;
    const ranks = CHESTS.map((c) => rank[c.level]);
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
    expect(new Set(ranks).size).toBe(3);
    for (const c of CHESTS)
      for (const lang of ["python", "javascript"] as const) expect(c[lang].quiz, `${c.title} ${lang}`).toHaveLength(QUIZ_LENGTH[c.level]);
    expect(CHESTS[0].level).toBe("beginner");
    expect(CHESTS[0].concept).toBe("Your first function");
  });

  it("the right answer is not always in the same slot", () => {
    for (const c of CHESTS)
      for (const lang of ["python", "javascript"] as const) {
        const slots = new Set(c[lang].quiz.map((q) => q.answer));
        expect(slots.size, `${c.title} ${lang}`).toBeGreaterThan(1);
      }
    const all = CHESTS.flatMap((c) => c.python.quiz.concat(c.javascript.quiz)).map((q) => q.answer);
    for (const slot of [0, 1, 2]) expect(all.filter((a) => a === slot).length / all.length, `slot ${slot}`).toBeGreaterThan(0.15);
  });

  it("you may miss one quiz question", () => {
    expect([3, 4, 5].map(chestPassScore)).toEqual([2, 3, 4]);
    expect(chestStarsFor(3, 3)).toBe(3);
    expect(chestStarsFor(2, 3)).toBe(2);
    expect(chestStarsFor(1, 3)).toBe(0);
    expect(chestStarsFor(4, 5)).toBe(2);
    expect(chestStarsFor(3, 5)).toBe(0);
  });

  for (const lang of ["python", "javascript"] as const) {
    describe(lang, () => {
      for (const c of CHESTS) {
        const L = c[lang];
        it(`${c.id} ${c.title}: lesson, graded workspace and quiz are complete`, () => {
          expect(L.lesson.length).toBeGreaterThan(200);
          expect(L.hints.length).toBeGreaterThan(0);
          expect(L.quiz).toHaveLength(QUIZ_LENGTH[c.level]);
          for (const q of L.quiz) {
            expect(q.options.length).toBeGreaterThanOrEqual(3);
            expect(q.answer).toBeLessThan(q.options.length);
            expect(new Set(q.options).size).toBe(q.options.length);
            expect(q.why.length).toBeGreaterThan(10);
          }
          const content = chestChallenge(c, lang);
          expect(canAutoGrade(content)).toBe(true);
          expect(gradableCases(content).length).toBeGreaterThanOrEqual(3);
          expect(detectEntry(L.starter)).toBe(detectEntry(L.solution));
        });
      }
    });
  }

  it("every JavaScript solution passes its tests and every starter fails at least one", () => {
    for (const c of CHESTS) {
      const L = c.javascript;
      const entry = detectEntry(L.solution)!;
      const run = (src: string, input: string) => {
        const fn = new Function(`${src}\nreturn ${entry};`)() as (...a: unknown[]) => unknown;
        return jsFmt(fn(...(0, eval)(`[${input}]`)));
      };
      for (const t of c.tests) expect(run(L.solution, t.js.i), `${c.title}: ${t.d}`).toBe(t.js.o);
      const starterRun = (i: string) => { try { return run(L.starter, i); } catch { return "ERROR"; } }; // a broken starter (the debugging chest) may throw
      expect(c.tests.some((t) => starterRun(t.js.i) !== t.js.o), `${c.title} starter`).toBe(true);
    }
  });

  it("every JavaScript quiz snippet prints the marked answer", () => {
    for (const c of CHESTS)
      for (const q of c.javascript.quiz) {
        if (!q.code) continue;
        const out: string[] = [];
        new Function("console", q.code)({ log: (...a: unknown[]) => out.push(a.map((x) => (x === undefined ? "undefined" : jsFmt(x))).join(" ")) });
        expect(out.join("\n"), `${c.title}: ${q.q}`).toBe(q.options[q.answer]);
      }
  });

  it("every Python solution and quiz snippet is correct (needs python3)", () => {
    let py = "";
    try { py = execFileSync("python3", ["--version"]).toString(); } catch { /* no python available */ }
    if (!py) return;
    const run = (src: string) => execFileSync("python3", ["-I", "-c", src], { timeout: 15000 }).toString().trim();
    for (const c of CHESTS) {
      const L = c.python;
      const entry = detectEntry(L.solution)!;
      for (const t of c.tests) expect(run(`${L.solution}\nprint(str(${entry}(${t.py.i})))`), `${c.title}: ${t.d}`).toBe(t.py.o);
      for (const q of L.quiz) if (q.code) expect(run(q.code), `${c.title}: ${q.q}`).toBe(q.options[q.answer]);
    }
  }, 120000);
});
