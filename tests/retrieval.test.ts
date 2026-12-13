import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  _resetCache,
  buildIndex,
  getCurriculumIndex,
  groundingBlock,
  lessonText,
  search,
  tokenize,
  type CurriculumLesson,
} from "@/lib/tutor/retrieval";

const lessons: CurriculumLesson[] = [
  {
    id: "py-vars",
    title: "Variables in Python",
    type: "lesson",
    units: { title: "Basics", languages: { name: "Python" } },
    content_json: { cards: [{ title: "Storing values", body: "A variable stores a value so you can reuse it later.", code: "age = 30" }] },
  },
  {
    id: "js-loops",
    title: "Loops in JavaScript",
    type: "lesson",
    units: { title: "Control flow", languages: { name: "JavaScript" } },
    content_json: { cards: [{ title: "for loops", body: "A for loop repeats code a set number of times.", code: "for (let i = 0; i < 3; i++) {}" }] },
  },
  {
    id: "css-flex",
    title: "Flexbox layout",
    type: "lesson",
    units: { title: "Layout", languages: { name: "CSS" } },
    content_json: { cards: [{ title: "Centering", body: "Use display flex and justify-content to center items in a row." }] },
  },
  {
    id: "py-quiz",
    title: "Python Basics Quiz",
    type: "quiz",
    units: { title: "Basics", languages: { name: "Python" } },
    content_json: { questions: [{ question: "What does print() do?", explanation: "It shows output on the screen.", options: ["a", "b"], correct: 0 }] },
  },
];

describe("tokenize", () => {
  it("lowercases, drops stopwords and short tokens, and folds simple plurals", () => {
    expect(tokenize("What ARE the Variables?")).toEqual(["variable"]);
    expect(tokenize("loops")).toEqual(["loop"]);
    expect(tokenize("class")).toEqual(["class"]); // "ss" is not a plural
  });
});

describe("lessonText", () => {
  it("collects cards, quiz questions and challenge fields", () => {
    expect(lessonText(lessons[0].content_json)).toContain("age = 30");
    expect(lessonText(lessons[3].content_json)).toContain("What does print() do?");
    expect(lessonText({ description: "D", instructions: "I", hints: ["H"], summary: "S", keyPoints: ["K"] })).toBe("D\nI\nS\nK\nH");
  });
  it("tolerates junk", () => {
    expect(lessonText(null)).toBe("");
    expect(lessonText("nope")).toBe("");
    expect(lessonText({ cards: [{ body: 5 }] })).toBe("");
  });
});

describe("search", () => {
  const index = buildIndex(lessons);

  it("ranks the matching lesson first", () => {
    expect(search(index, "how do variables work")[0].id).toBe("py-vars");
    expect(search(index, "repeat something with a loop")[0].id).toBe("js-loops");
    expect(search(index, "how do I center things with flexbox")[0].id).toBe("css-flex");
  });

  it("finds a lesson by naming it", () => {
    expect(search(index, "python basics quiz")[0].id).toBe("py-quiz");
  });

  it("returns nothing for off-topic or empty queries instead of forcing a match", () => {
    expect(search(index, "what is the capital of france")).toEqual([]);
    expect(search(index, "")).toEqual([]);
    expect(search(buildIndex([]), "variables")).toEqual([]);
  });

  it("respects k", () => {
    expect(search(index, "python basics variables quiz print", 1)).toHaveLength(1);
  });

  it("carries the topic breadcrumb", () => {
    expect(search(index, "variables")[0].topic).toBe("Python · Basics");
  });
});

describe("groundingBlock", () => {
  it("is empty with no hits", () => {
    expect(groundingBlock([])).toBe("");
  });
  it("lists lessons with their paths and forbids invented links", () => {
    const block = groundingBlock(search(buildIndex(lessons), "variables"));
    expect(block).toContain("/lesson/py-vars");
    expect(block).toContain("Never invent a lesson or a link");
  });
});

describe("getCurriculumIndex", () => {
  beforeEach(() => {
    _resetCache();
    vi.unstubAllEnvs();
  });
  it("returns null (tutor still works) when Supabase isn't configured", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    expect(await getCurriculumIndex()).toBeNull();
  });
  it("returns null when the database is unreachable", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://127.0.0.1:9");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "x");
    expect(await getCurriculumIndex()).toBeNull();
  });
});
