import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { NN_TOPICS } from "@/lib/nn/content";

const hasNumpy = spawnSync("python3", ["-c", "import numpy"], { cwd: tmpdir() }).status === 0;

describe("neural network lab content", () => {
  it("has the six types with three quiz questions each and valid answers", () => {
    expect(NN_TOPICS.map((t) => t.id)).toEqual(["feedforward", "convolutional", "recurrent", "autoencoder", "gan", "transformer"]);
    for (const t of NN_TOPICS) {
      expect(t.quiz).toHaveLength(3);
      for (const q of t.quiz) { expect(q.options.length).toBeGreaterThanOrEqual(3); expect(q.answer).toBeLessThan(q.options.length); expect(q.why.length).toBeGreaterThan(20); }
      expect(t.idea.length).toBeGreaterThanOrEqual(3);
      expect(t.honest.length).toBeGreaterThanOrEqual(2);
      expect(Object.keys(t.glossary).length).toBeGreaterThanOrEqual(4);
      expect(t.sources.length).toBeGreaterThanOrEqual(2);
      for (const s of t.sources) expect(s.url).toMatch(/^https:\/\//);
    }
  });

  // The shown snippets are real: each one runs, prints and asserts its own claim. Skipped where numpy is not installed (it is checked locally).
  for (const t of NN_TOPICS) {
    it.skipIf(!hasNumpy)(`${t.id}: the numpy snippet runs and its assertion holds`, () => {
      const r = spawnSync("python3", ["-c", t.code.python], { encoding: "utf8", timeout: 60000, cwd: tmpdir() });
      expect(r.stderr, r.stderr).toBe("");
      expect(r.status).toBe(0);
    });
  }
});
