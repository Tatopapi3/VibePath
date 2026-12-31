import { beforeEach, describe, expect, it, vi } from "vitest";
import { hashString, mcPassMark, mcPassed, seededShuffle, shuffleOptions, starsFor } from "@/lib/proveit/score";
import { functionNames, isUsableCode, normalizeAiSet, normalizeCode, normalizeMC } from "@/lib/proveit/validate";
import { buildFallbackSet } from "@/lib/proveit/fallback";
import { isProveRunnable, type ProveCode } from "@/lib/proveit/types";

const mc = (over: Record<string, unknown> = {}) => ({ question: "What does print(2 + 3) show?", options: ["5", "23", "2 + 3", "Error"], correct: 0, explanation: "2 + 3 is added first.", ...over });
const code = (over: Record<string, unknown> = {}) => ({
  description: "Greeting", instructions: "Return Hello, name!", starterCode: "def greet(name):\n    # TODO\n    pass", reference: "def greet(name):\n    return f'Hello, {name}!'",
  inputs: ['"Ada"', '"Bo"', '""'], hints: ["Use an f-string"], ...over,
});

describe("scoring", () => {
  it("lets a learner miss one question", () => {
    expect([3, 4, 5].map(mcPassMark)).toEqual([2, 3, 4]);
    expect(mcPassed(2, 3)).toBe(true);
    expect(mcPassed(1, 3)).toBe(false);
    expect(mcPassed(0, 0)).toBe(false);
  });
  it("gives stars for a perfect set, fewer for a pass or a solution peek", () => {
    expect(starsFor(4, 4, false)).toBe(3);
    expect(starsFor(3, 4, false)).toBe(2);
    expect(starsFor(4, 4, true)).toBe(1);
  });
  it("shuffles options without losing which one is right", () => {
    const q = mc();
    for (let i = 0; i < 20; i++) {
      const s = shuffleOptions(q, `seed-${i}`);
      expect(s.options[s.correct]).toBe("5");
      expect([...s.options].sort()).toEqual([...q.options].sort());
    }
    expect(shuffleOptions(q, "a").options).toEqual(shuffleOptions(q, "a").options);
  });
  it("hashes stably and shuffles deterministically", () => {
    expect(hashString("abc")).toBe(hashString("abc"));
    expect(hashString("abc")).not.toBe(hashString("abd"));
    expect(seededShuffle([1, 2, 3, 4, 5], "x")).toEqual(seededShuffle([1, 2, 3, 4, 5], "x"));
  });
});

describe("validating generated questions", () => {
  it("accepts a well formed multiple-choice question", () => expect(normalizeMC(mc())).toMatchObject({ correct: 0 }));
  it("rejects the broken shapes a model can produce", () => {
    expect(normalizeMC(mc({ options: ["5", "5", "x", "y"] }))).toBeNull(); // duplicate options
    expect(normalizeMC(mc({ options: ["a", "b", "c"] }))).toBeNull(); // not four
    expect(normalizeMC(mc({ correct: 4 }))).toBeNull();
    expect(normalizeMC(mc({ correct: 1.5 }))).toBeNull();
    expect(normalizeMC(mc({ question: "" }))).toBeNull();
    expect(normalizeMC(mc({ explanation: undefined }))).toBeNull();
    expect(normalizeMC(null)).toBeNull();
    expect(normalizeMC(mc({ question: "x".repeat(500) }))).toBeNull();
  });
  it("accepts a coding question with one entry function and a matching reference", () => {
    const c = normalizeCode(code(), "python", "c1");
    expect(c).toMatchObject({ id: "c1", language: "python" });
    expect(functionNames(code().starterCode, "python")).toEqual(["greet"]);
  });
  it("rejects code that could reach outside the sandbox, or that is not one function", () => {
    expect(normalizeCode(code({ reference: "import os\ndef greet(name):\n    return os.getcwd()" }), "python", "c")).toBeNull();
    expect(normalizeCode(code({ reference: "def greet(name):\n    return open('x').read()" }), "python", "c")).toBeNull();
    expect(normalizeCode(code({ starterCode: "def a():\n  pass\ndef b():\n  pass" }), "python", "c")).toBeNull();
    expect(normalizeCode(code({ reference: "def other(name):\n    return name" }), "python", "c")).toBeNull();
    expect(normalizeCode(code({ inputs: ['"a"'] }), "python", "c")).toBeNull();
    expect(normalizeCode(code({ hints: [] }), "python", "c")).toBeNull();
    expect(normalizeCode({ description: "x", instructions: "y", starterCode: "function f(a){}", reference: "function f(a){ return fetch('/x') }", inputs: ["1", "2"], hints: ["h"] }, "javascript", "c")).toBeNull();
    expect(normalizeCode({ description: "x", instructions: "y", starterCode: "function f(a){ return 0 }", reference: "function f(a){ return a * 2 }", inputs: ["1", "2"], hints: ["h"] }, "javascript", "c")).not.toBeNull();
  });
  it("keeps what is valid and needs at least three questions", () => {
    const ok = normalizeAiSet({ mc: [mc(), mc({ question: "Q2?" }), mc({ question: "Q3?" }), mc({ options: ["a", "a", "b", "c"] })], code: [code(), { junk: true }] }, "python", true);
    expect(ok.ok).toBe(true);
    if (ok.ok) { expect(ok.set.mc).toHaveLength(3); expect(ok.set.code).toHaveLength(1); expect(ok.set.dropped).toBe(2); }
    expect(normalizeAiSet({ mc: [mc(), mc({ question: "Q2?" })], code: [] }, "python", true).ok).toBe(false);
    expect(normalizeAiSet(null, "python", true).ok).toBe(false);
  });
  it("ignores generated code for languages with no sandbox", () => {
    const r = normalizeAiSet({ mc: [mc(), mc({ question: "b" }), mc({ question: "c" }), mc({ question: "d" })], code: [code()] }, "css", false);
    expect(r.ok && r.set.code).toEqual([]);
  });
  it("only shows a coding item once the sandbox computed real expected outputs", () => {
    const base = normalizeCode(code(), "python", "c1") as ProveCode;
    expect(isUsableCode(base)).toBe(false); // no test cases yet
    const withCases = { ...base, testCases: [{ id: "t1", description: "a", input: '"Ada"', expected: "Hello, Ada!" }, { id: "t2", description: "b", input: '"Bo"', expected: "Hello, Bo!" }] };
    expect(isUsableCode(withCases)).toBe(true);
    expect(isUsableCode({ ...withCases, testCases: [{ ...withCases.testCases[0], expected: "Traceback (most recent call last)" }, withCases.testCases[1]] })).toBe(false);
    expect(isProveRunnable("python") && isProveRunnable("javascript") && !isProveRunnable("css")).toBe(true);
  });
});

describe("offline fallback built from the unit's own nodes", () => {
  const quiz = (id: string, unit: string, n = 3) => ({ id, type: "quiz", title: id, unit_id: unit, content_json: { questions: Array.from({ length: n }, (_, i) => ({ question: `${id} q${i}`, options: ["a", "b", "c"], correct: 1, explanation: "because" })) } });
  const challenge = (id: string, unit: string, over: Record<string, unknown> = {}) => ({ id, type: "challenge", title: id, unit_id: unit, content_json: { description: id, instructions: "do it", starterCode: "def add(a, b):\n    pass", language: "python", testCases: [{ id: "1", description: "d", input: "1, 2", expected: "3" }], hints: ["h"], ...over } });

  it("uses this unit's quizzes first and never the lesson itself", () => {
    const set = buildFallbackSet({ id: "L", unit_id: "u1" }, "h", [quiz("L", "u1"), quiz("q1", "u1"), quiz("q2", "u2", 5)], true);
    expect(set.source).toBe("unit");
    expect(set.mc.length).toBe(4);
    expect(set.mc.every((q) => q.question.startsWith("q1"))).toBe(false); // 3 from q1 + 1 from q2
    expect(set.mc.some((q) => q.question.startsWith("L "))).toBe(false);
  });
  it("only offers exercises the sandbox can grade, and none for languages without a runner", () => {
    const nodes = [quiz("q1", "u1"), challenge("c1", "u1"), challenge("c2", "u1", { testCases: [{ id: "1", description: "prose only", expected: "returns 3" }] }), challenge("c3", "u1", { language: "sql" })];
    const withRunner = buildFallbackSet({ id: "L", unit_id: "u1" }, "h", nodes, true);
    expect(withRunner.code.map((c) => c.description)).toEqual(["c1"]);
    expect(withRunner.code[0].testCases[0].expected).toBe("3");
    expect(buildFallbackSet({ id: "L", unit_id: "u1" }, "h", nodes, false).code).toEqual([]);
  });
  it("is stable for one lesson and empty when the unit has nothing", () => {
    const nodes = [quiz("q1", "u1", 8)];
    expect(buildFallbackSet({ id: "L", unit_id: "u1" }, "h", nodes, true).mc).toEqual(buildFallbackSet({ id: "L", unit_id: "u1" }, "h", nodes, true).mc);
    expect(buildFallbackSet({ id: "L", unit_id: "u1" }, "h", [], true).mc).toEqual([]);
  });
  it("skips malformed quiz questions", () => {
    const bad = { id: "b", type: "quiz", title: "b", unit_id: "u1", content_json: { questions: [{ question: "x", options: ["a"], correct: 0, explanation: "" }, { question: "y", options: ["a", "b"], correct: 5, explanation: "" }, "nope"] } };
    expect(buildFallbackSet({ id: "L", unit_id: "u1" }, "h", [bad], false).mc).toEqual([]);
  });
});

describe("running a generated coding question in the sandbox", () => {
  beforeEach(() => vi.resetModules());
  const item = (): ProveCode => normalizeCode(code(), "python", "c1") as ProveCode;

  async function withRunner(impl: (lang: string, src: string) => { error: string | null; calls: { input: string; output: string | null; error: string | null }[] }) {
    vi.doMock("@/lib/practice/grade", () => ({ run: async (lang: string, src: string) => ({ stdout: [], durationMs: 1, ...impl(lang, src) }) }));
    return (await import("@/lib/proveit/runtime")).validateCodeItem;
  }
  const ok = (outs: string[]) => ({ error: null, calls: outs.map((o, i) => ({ input: String(i), output: o, error: null })) });

  it("fills the expected outputs from the reference and accepts a starter that fails", async () => {
    const validate = await withRunner((_l, src) => (src.includes("return") ? ok(["Hello, Ada!", "Hello, Bo!", "Hello, !"]) : ok(["None", "None", "None"])));
    const v = await validate(item());
    expect(v?.testCases.map((t) => t.expected)).toEqual(["Hello, Ada!", "Hello, Bo!", "Hello, !"]);
  });
  it("rejects a reference that errors, a starter that already passes, and a constant answer", async () => {
    expect(await (await withRunner(() => ({ error: "boom", calls: [] })))(item())).toBeNull();
    expect(await (await withRunner(() => ok(["a", "b", "c"])))(item())).toBeNull(); // starter == reference
    expect(await (await withRunner((_l, src) => (src.includes("return") ? ok(["x", "x", "x"]) : ok(["y", "y", "y"]))))(item())).toBeNull(); // always the same answer
    expect(await (await withRunner((_l, src) => (src.includes("return") ? { error: null, calls: [{ input: "1", output: null, error: "NameError" }, ...ok(["a", "b"]).calls] } : ok(["n", "n", "n"]))))(item())).toBeNull();
  });
  it("never throws when the runtime is missing", async () => {
    vi.doMock("@/lib/practice/grade", () => ({ run: async () => { throw new Error("pyodide offline"); } }));
    const validate = (await import("@/lib/proveit/runtime")).validateCodeItem;
    expect(await validate(item())).toBeNull();
  });
});
