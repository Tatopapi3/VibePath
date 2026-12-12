import { describe, expect, it } from "vitest";
import { addCrossOriginToExternalScripts, pinBabelStandalone } from "@/lib/previewShim";
import { SYSTEM_PROMPT, EXAMPLE_PROMPTS } from "@/lib/prompts";
import { TRUNCATION_MARKER } from "@/lib/truncationMarker";
import { canAutoGrade, detectEntry, gradableCases } from "@/lib/practice/grade";

describe("previewShim", () => {
  it("pins unpinned and newer Babel standalone URLs to 7.x", () => {
    const html = '<script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>';
    expect(pinBabelStandalone(html)).toContain("@babel/standalone@7.29.11/babel.min.js");
    expect(pinBabelStandalone(html.replace("standalone/", "standalone@8.0.0/"))).toContain("@7.29.11/");
  });
  it("adds crossorigin to CORS-friendly CDNs but never to Tailwind's CDN", () => {
    const out = addCrossOriginToExternalScripts(
      '<script src="https://unpkg.com/react@18/umd/react.development.js"></script>' +
        '<script src="https://cdn.tailwindcss.com"></script>'
    );
    expect(out).toContain('react.development.js" crossorigin="anonymous"');
    expect(out).toContain('<script src="https://cdn.tailwindcss.com">');
    expect(out).not.toContain('tailwindcss.com" crossorigin');
  });
  it("does not double-add crossorigin", () => {
    const tag = '<script src="https://unpkg.com/x.js" crossorigin="use-credentials"></script>';
    expect(addCrossOriginToExternalScripts(tag).match(/crossorigin/g)).toHaveLength(1);
  });
});

describe("prompts", () => {
  it("system prompt pins the same Babel version the preview pins", () => {
    expect(SYSTEM_PROMPT).toContain("@babel/standalone@7.29.11");
  });
  it("tells the model to return a complete closing </html>", () => {
    expect(SYSTEM_PROMPT).toContain("</html>");
    expect(SYSTEM_PROMPT).toContain("<!DOCTYPE html>");
  });
  it("ships non-empty starter prompts", () => {
    expect(EXAMPLE_PROMPTS.length).toBeGreaterThan(0);
    for (const p of EXAMPLE_PROMPTS) expect(p.trim().length).toBeGreaterThan(10);
  });
  it("truncation marker is a distinctive HTML comment", () => {
    expect(TRUNCATION_MARKER).toMatch(/<!--.*-->/);
  });
});

describe("practice grading helpers", () => {
  it("detectEntry prefers `solution`, else the first function", () => {
    expect(detectEntry("function helper(){}\nfunction solution(a){}")).toBe("solution");
    expect(detectEntry("def grade(score):\n  pass")).toBe("grade");
    expect(detectEntry("const x = 1")).toBeNull();
  });
  const base = { language: "javascript", starterCode: "function solution(n){}" } as never;
  it("only counts cases with a concrete input as gradable", () => {
    const content = {
      ...(base as object),
      testCases: [
        { description: "prose only", expected: "95 returns A" },
        { description: "real", input: "95", expected: "A" },
      ],
    } as never;
    expect(gradableCases(content)).toHaveLength(1);
    expect(canAutoGrade(content)).toBe(true);
  });
  it("does not auto-grade unsupported languages", () => {
    const content = { language: "css", starterCode: "function solution(){}", testCases: [{ input: "1", expected: "1" }] } as never;
    expect(canAutoGrade(content)).toBe(false);
  });
});
