import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { CHESTS, chestChallenge, chestNeeds } from "@/lib/play/chests";
import { ALL_LEVELS } from "@/lib/play/quest";
import { canAutoGrade, detectEntry, gradableCases } from "@/lib/practice/grade";

const jsFmt = (v: unknown) => (typeof v === "string" ? v : JSON.stringify(v));

describe("treasure chests", () => {
  it("has ten chests with unique ids that can all be unlocked by clearing quest levels", () => {
    expect(CHESTS).toHaveLength(10);
    expect(new Set(CHESTS.map((c) => c.id)).size).toBe(10);
    expect(chestNeeds(CHESTS[0])).toBe(0);
    for (const c of CHESTS) expect(chestNeeds(c), c.title).toBeLessThanOrEqual(ALL_LEVELS.length);
  });

  for (const lang of ["python", "javascript"] as const) {
    describe(lang, () => {
      for (const c of CHESTS) {
        const L = c[lang];
        it(`${c.id} ${c.title}: lesson, graded workspace and quiz are complete`, () => {
          expect(L.lesson.length).toBeGreaterThan(200);
          expect(L.hints.length).toBeGreaterThan(0);
          expect(L.quiz).toHaveLength(3);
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
      expect(c.tests.some((t) => run(L.starter, t.js.i) !== t.js.o), `${c.title} starter`).toBe(true);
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
  });
});
