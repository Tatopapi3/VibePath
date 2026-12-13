import { describe, expect, it } from "vitest";
import tryit from "@/lib/content/tryit.json";

describe("quiz 'prove it in code' snippets", () => {
  const entries = Object.entries(tryit as Record<string, { lang: string; code: string[] }>);
  it("covers many quizzes", () => expect(entries.length).toBeGreaterThanOrEqual(50));
  it("every entry has a runnable language and string snippets", () => {
    for (const [id, e] of entries) {
      expect(["python", "javascript"], id).toContain(e.lang);
      expect(e.code.length, id).toBeGreaterThan(0);
      e.code.forEach((c) => expect(typeof c, id).toBe("string"));
    }
  });
  it("at least 85% of questions have a pre-filled starter", () => {
    const all = entries.flatMap(([, e]) => e.code);
    expect(all.filter(Boolean).length / all.length).toBeGreaterThan(0.85);
  });
});
