import { describe, expect, it } from "vitest";
import { MAX_PREVIOUS_CODE_CHARS, buildEditPrompt, validateGenerateRequest } from "@/lib/builder/request";
import { detectLearnLang } from "@/lib/builder/detect";
import { MAX_VERSIONS, addVersion, restoreVersion, undoTarget } from "@/lib/builder/versions";
import { MAX_SHARE_CODE_CHARS, appFileName, decodeApp, encodeApp, tokenFromHash } from "@/lib/builder/share";
import { normalizeCurriculum, plain, snippetInCode } from "@/lib/appcurriculum/validate";
import { buildCurriculumPrompt, extractJsonObject } from "@/lib/appcurriculum/prompt";
import { MAX_RECORDS, addRecord, doneCount, parseRecords, withProgress } from "@/lib/appcurriculum/storage";
import type { AppCurriculumRecord } from "@/lib/appcurriculum/types";

const APP = `<!DOCTYPE html>
<html>
<head>
  <style>
    .card { padding: 16px; border-radius: 12px; }
  </style>
</head>
<body>
  <h1 id="title">My Todo List</h1>
  <button id="add">Add task</button>
  <script>
    const tasks = [];
    function addTask(text) {
      tasks.push({ text, done: false });
      render();
    }
    document.getElementById("add").addEventListener("click", () => addTask("New"));
  </script>
</body>
</html>`;

const quiz = (correct = 1) => ({ question: "What does push do?", options: ["Removes an item", "Adds an item to the end", "Sorts the list", "Counts the items"], correct, explanation: "push adds an item at the end of the array." });
const lesson = (over: Record<string, unknown> = {}) => ({
  title: "Adding to a list", concept: "Arrays hold many items.", language: "javascript",
  snippet: "function addTask(text) {\n  tasks.push({ text, done: false });\n  render();\n}",
  explanation: "When you press the button the app adds a new task to a list called tasks, then redraws the screen.",
  whyItMatters: "Almost every app keeps lists of things.", tryIt: { task: "Change the new task's text from New to Buy milk.", hint: "Look for addTask(\"New\") near the end." },
  quiz: [quiz(), quiz(2)], ...over,
});
const goodRaw = (n = 4) => ({
  title: "Your Todo app", summary: "Learn how it works.", concepts: ["lists", "events"],
  lessons: Array.from({ length: n }, (_, i) => lesson({ title: `Lesson ${i + 1}` })),
});

describe("generate request validation", () => {
  it("accepts a plain prompt and an edit request", () => {
    expect(validateGenerateRequest({ prompt: "a todo app" }, 100)).toEqual({ ok: true, prompt: "a todo app" });
    const r = validateGenerateRequest({ prompt: "make it blue", previousCode: APP }, 100);
    expect(r).toEqual({ ok: true, prompt: "make it blue", previousCode: APP });
  });
  it("rejects missing, wrong-typed and oversized input with the right status", () => {
    expect(validateGenerateRequest(null, 100)).toMatchObject({ ok: false, status: 400 });
    expect(validateGenerateRequest({ prompt: "   " }, 100)).toMatchObject({ ok: false, status: 400 });
    expect(validateGenerateRequest({ prompt: 5 }, 100)).toMatchObject({ ok: false, status: 400 });
    expect(validateGenerateRequest({ prompt: "x".repeat(101) }, 100)).toMatchObject({ ok: false, status: 413 });
    expect(validateGenerateRequest({ prompt: "x", previousCode: 12 }, 100)).toMatchObject({ ok: false, status: 400 });
    expect(validateGenerateRequest({ prompt: "x", previousCode: "  " }, 100)).toMatchObject({ ok: false, status: 400 });
    expect(validateGenerateRequest({ prompt: "x", previousCode: "just some text" }, 100)).toMatchObject({ ok: false, status: 400 });
    expect(validateGenerateRequest({ prompt: "x", previousCode: "<html>" + "a".repeat(MAX_PREVIOUS_CODE_CHARS) }, 100)).toMatchObject({ ok: false, status: 413 });
  });
  it("the edit prompt carries the current app and the requested change", () => {
    const p = buildEditPrompt(APP, "add a dark mode");
    expect(p).toContain("My Todo List");
    expect(p).toContain("add a dark mode");
    expect(p).toContain("COMPLETE");
  });
});

describe("what to learn next", () => {
  it("picks a language from what the app really contains", () => {
    expect(detectLearnLang("<html><body><h1>Hi</h1></body></html>").lang).toBe("html");
    expect(detectLearnLang(`<html><style>${"a{color:red;}".repeat(40)}</style><body></body></html>`).lang).toBe("css");
    expect(detectLearnLang(APP + `<script>${"let x = 1;".repeat(60)}</script>`).lang).toBe("javascript");
    // scripts loaded from a CDN are not the learner's code
    expect(detectLearnLang('<script src="https://unpkg.com/react@18/umd/react.development.js"></script><body></body>').lang).toBe("html");
  });
});

describe("version history", () => {
  it("restoring adds a new version on top and never rewrites history", () => {
    let list = addVersion([], "a", "A todo app", 1);
    list = addVersion(list, "b", "make it blue", 2);
    list = addVersion(list, "c", "add a dark mode", 3);
    const restored = restoreVersion(list, "v1", 4)!;
    expect(restored.map((v) => v.label)).toEqual(["v1", "v2", "v3", "v4"]);
    expect(restored[3]).toEqual({ code: "a", label: "v4", note: "Restored v1" });
    expect(restored.slice(0, 3)).toEqual(list); // the old entries are untouched
    expect(restoreVersion(list, "v3", 4)).toBeNull(); // already the newest
    expect(restoreVersion(list, "v9", 4)).toBeNull();
  });
  it("undo points at the version before the newest, and history is capped", () => {
    expect(undoTarget(addVersion([], "a", "x", 1))).toBeNull();
    const two = addVersion(addVersion([], "a", "x", 1), "b", "y", 2);
    expect(undoTarget(two)?.code).toBe("a");
    let big = [] as ReturnType<typeof addVersion>;
    for (let i = 1; i <= MAX_VERSIONS + 4; i++) big = addVersion(big, `c${i}`, `n${i}`, i);
    expect(big).toHaveLength(MAX_VERSIONS);
    expect(big[big.length - 1].label).toBe(`v${MAX_VERSIONS + 4}`);
  });
});

describe("share links for apps", () => {
  it("round-trips a big app through the URL hash", async () => {
    const code = APP + "\n<!-- " + "é🙂 filler ".repeat(8000) + " -->";
    const enc = await encodeApp({ prompt: "A todo list", code });
    expect(enc.ok).toBe(true);
    if (!enc.ok) return;
    expect(enc.token.length).toBeLessThan(code.length);
    expect(await decodeApp(enc.token)).toEqual({ prompt: "A todo list", code });
    expect(tokenFromHash("#app=" + enc.token)).toBe(enc.token);
  });
  it("refuses empty, non-app and oversized code", async () => {
    expect((await encodeApp({ prompt: "x", code: "" })).ok).toBe(false);
    expect((await encodeApp({ prompt: "x", code: "just text" })).ok).toBe(false);
    expect((await encodeApp({ prompt: "x", code: "<html>" + "a".repeat(MAX_SHARE_CODE_CHARS) })).ok).toBe(false);
  });
  it("rejects garbage and tampered links", async () => {
    for (const bad of ["", "zzzz", "x123", "z", "r!!!", "r" + "A".repeat(50)]) expect(await decodeApp(bad)).toBeNull();
    // a valid link that carries something that is not an app
    const sneaky = await encodeApp({ prompt: "x", code: APP });
    if (sneaky.ok) expect(await decodeApp(sneaky.token.slice(0, -4))).toBeNull();
    expect(tokenFromHash("#other=1")).toBeNull();
    expect(tokenFromHash("#app=")).toBeNull();
  });
  it("names the downloaded file after the idea", () => {
    expect(appFileName("A todo list, with categories!")).toBe("a-todo-list-with-categories.html");
    expect(appFileName("???")).toBe("my-app.html");
  });
});

describe("curriculum validation", () => {
  it("accepts a good curriculum and numbers the lessons", () => {
    const r = normalizeCurriculum(goodRaw(5), APP);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.curriculum.lessons.map((l) => l.id)).toEqual(["l1", "l2", "l3", "l4", "l5"]);
    expect(r.curriculum.lessons[0].language).toBe("javascript");
    expect(r.dropped).toBe(0);
  });
  it("matches snippets ignoring whitespace, and rejects invented code", () => {
    expect(snippetInCode("function addTask(text) { tasks.push({ text, done: false }); render(); }", APP)).toBe(true);
    expect(snippetInCode("function removeTask(id) {\n  tasks.splice(id, 1);\n}", APP)).toBe(false);
    expect(snippetInCode("ab", APP)).toBe(false);
  });
  it("drops lessons whose snippet is not in the app, and needs at least three left", () => {
    const raw = goodRaw(4) as { lessons: unknown[] };
    raw.lessons[1] = lesson({ snippet: "function nothing() {\n  return 42;\n}" });
    const r = normalizeCurriculum(raw, APP);
    expect(r.ok && r.curriculum.lessons.length).toBe(3);
    expect(r.ok && r.dropped).toBe(1);
    raw.lessons[2] = lesson({ snippet: "invented();" });
    expect(normalizeCurriculum(raw, APP).ok).toBe(false);
  });
  it("validates quiz questions: four distinct options and a real index", () => {
    const bad = [
      { ...quiz(), correct: 4 }, { ...quiz(), correct: -1 }, { ...quiz(), correct: 1.5 }, { ...quiz(), correct: "1" },
      { ...quiz(), options: ["a", "b", "c"] }, { ...quiz(), options: ["a", "a", "b", "c"] }, { ...quiz(), options: ["a", "b", "c", ""] }, { ...quiz(), explanation: "" },
    ];
    for (const q of bad) {
      const r = normalizeCurriculum({ ...goodRaw(3), lessons: Array.from({ length: 3 }, () => lesson({ quiz: [q] })) }, APP);
      expect(r.ok).toBe(false);
    }
    const mixed = normalizeCurriculum({ ...goodRaw(3), lessons: Array.from({ length: 3 }, () => lesson({ quiz: [{ ...quiz(), correct: 9 }, quiz(0), quiz(3)] })) }, APP);
    expect(mixed.ok && mixed.curriculum.lessons[0].quiz).toHaveLength(2);
  });
  it("keeps only plain text: scripts, iframes and inline handlers are removed from prose", () => {
    const evil = lesson({
      title: "Hi <script>alert(1)</script>", explanation: "Click <img src=x onerror=\"alert(1)\"> now. See javascript:alert(2) and <iframe src=//evil></iframe> for more details about it.",
      tryIt: { task: "Do <style>body{display:none}</style> something small to the page.", hint: "" },
    });
    const r = normalizeCurriculum({ ...goodRaw(3), lessons: [evil, lesson(), lesson()] }, APP);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const l = r.curriculum.lessons[0];
    const prose = JSON.stringify([l.title, l.explanation, l.tryIt]);
    expect(prose).not.toMatch(/<script|<iframe|<style|onerror\s*=|javascript:/i);
    expect(l.explanation).toContain("[removed]");
  });
  it("clamps lengths, limits snippets to 12 lines and lessons to 7", () => {
    const long = "word ".repeat(400);
    const tall = Array.from({ length: 30 }, (_, i) => `  <p>line ${i}</p>`).join("\n");
    const app = `<html><body>\n${tall}\n</body></html>`;
    const r = normalizeCurriculum({ ...goodRaw(3), lessons: Array.from({ length: 9 }, () => lesson({ snippet: tall, explanation: long, language: "html" })) }, app);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.curriculum.lessons).toHaveLength(7);
    expect(r.curriculum.lessons[0].snippet.split("\n")).toHaveLength(12);
    expect(r.curriculum.lessons[0].explanation.length).toBeLessThanOrEqual(900);
  });
  it("guesses the language when the model gets it wrong, and rejects junk", () => {
    const r = normalizeCurriculum({ ...goodRaw(3), lessons: Array.from({ length: 3 }, () => lesson({ language: "cobol", snippet: "<h1 id=\"title\">My Todo List</h1>" })) }, APP);
    expect(r.ok && r.curriculum.lessons[0].language).toBe("html");
    for (const junk of [null, 5, "x", [], {}, { lessons: "no" }, { lessons: [] }]) expect(normalizeCurriculum(junk, APP).ok).toBe(false);
  });
  it("plain() strips control characters", () => {
    expect(plain("a\u0000b\u0007c", 20)).toBe("abc");
    expect(plain(42, 20)).toBe("");
  });
});

describe("model reply parsing", () => {
  it("finds the JSON object inside fences and chatter, including braces in strings", () => {
    const text = 'Sure! ```json\n{"a": "x } y", "b": {"c": [1, 2]}}\n``` hope that helps';
    expect(extractJsonObject(text)).toEqual({ a: "x } y", b: { c: [1, 2] } });
    expect(extractJsonObject("no json here")).toBeNull();
    expect(extractJsonObject('{"a": ')).toBeNull();
  });
  it("the prompt contains the app, the shape and the rules", () => {
    const p = buildCurriculumPrompt(APP, "a todo list");
    expect(p).toContain("My Todo List");
    expect(p).toContain("COPIED EXACTLY");
    expect(p).toContain('"correct"');
  });
});

describe("saved curricula", () => {
  const curriculum = (() => { const r = normalizeCurriculum(goodRaw(3), APP); if (!r.ok) throw new Error("fixture"); return r.curriculum; })();
  const rec = (id: string, createdAt: number, over: Partial<AppCurriculumRecord> = {}): AppCurriculumRecord => ({ id, createdAt, prompt: "todo", code: APP, curriculum, progress: {}, ...over });

  it("keeps the newest five, newest first", () => {
    let list: AppCurriculumRecord[] = [];
    for (let i = 0; i < 8; i++) list = addRecord(list, rec(`r${i}`, 1000 + i));
    expect(list).toHaveLength(MAX_RECORDS);
    expect(list.map((r) => r.id)).toEqual(["r7", "r6", "r5", "r4", "r3"]);
    expect(addRecord(list, rec("r5", 5000)).filter((r) => r.id === "r5")).toHaveLength(1);
  });
  it("tracks progress without touching other apps", () => {
    const list = [rec("a", 2), rec("b", 1)];
    const next = withProgress(withProgress(list, "a", "l1", { done: true, score: { correct: 2, total: 2 } }), "a", "l2", { done: true });
    expect(doneCount(next[0])).toBe(2);
    expect(doneCount(next[1])).toBe(0);
    expect(next[0].progress.l1.score).toEqual({ correct: 2, total: 2 });
  });
  it("survives corrupt or tampered storage", () => {
    expect(parseRecords(null)).toEqual([]);
    expect(parseRecords("{not json")).toEqual([]);
    expect(parseRecords('{"a":1}')).toEqual([]);
    const good = rec("ok", 5, { progress: { l1: { done: true, score: { correct: 1, total: 2 } } } });
    const tampered = [good, { id: 7 }, null, { ...good, id: "bad", curriculum: { lessons: [] } }, { ...good, id: "nocode", code: 4 }, { ...good, id: "fake", progress: { l1: { done: "yes", score: { correct: 9, total: 2 } } } }];
    const out = parseRecords(JSON.stringify(tampered));
    expect(out.map((r) => r.id)).toEqual(["ok", "fake"]);
    expect(out[0].progress.l1).toEqual({ done: true, score: { correct: 1, total: 2 } });
    expect(out[1].progress.l1).toEqual({ done: false });
  });
  it("re-checks stored snippets against the stored app code", () => {
    const forged = rec("forged", 9, { code: "<html><body>something else entirely</body></html>" });
    expect(parseRecords(JSON.stringify([forged]))).toEqual([]);
  });
});
