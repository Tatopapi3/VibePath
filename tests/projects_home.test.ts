import { describe, expect, it } from "vitest";
import { FREE_PROJECT_LIMIT, limitMessage, usageLabel, usageOf } from "@/lib/projects/limits";
import { parseRecent, recentlyViewed, touchRecent } from "@/lib/projects/recent";
import { TEMPLATES, buildHref, parseBuildParams } from "@/lib/projects/templates";
import { EXAMPLE_PROMPTS } from "@/lib/prompts";
import { createLocalRepo, parseStored } from "@/lib/projects/local";
import { searchProjects } from "@/lib/projects/logic";
import type { LocalIO } from "@/lib/sync/specs";
import type { ProjectSummary } from "@/lib/projects/types";

const memIO = (): LocalIO => { const d: Record<string, string> = {}; return { get: (k) => d[k] ?? null, set: (k, v) => { d[k] = v; } } as LocalIO; };
const page = (s: string) => `<!DOCTYPE html><html><head><title>${s}</title></head><body>${s}</body></html>`;
const summary = (id: string, o: Partial<ProjectSummary> = {}): ProjectSummary => ({ id, title: id, prompt: "", language: "html", currentVersion: 1, isPublic: false, shareSlug: null, hasCurriculum: false, hash: null, createdAt: 1, updatedAt: 1, ...o });

describe("usage and the free-plan limit", () => {
  it("gives every learner at least 2 projects", () => { expect(FREE_PROJECT_LIMIT).toBeGreaterThanOrEqual(2); });
  it("counts what is used, what is left and when the shelf is full", () => {
    expect(usageOf(2, 3)).toEqual({ used: 2, limit: 3, remaining: 1, atCap: false, pct: 67 });
    expect(usageOf(3, 3)).toMatchObject({ remaining: 0, atCap: true, pct: 100 });
    expect(usageOf(5, 3)).toMatchObject({ remaining: 0, atCap: true, pct: 100 });   // someone with more than the limit keeps them
    expect(usageOf(-1, 3).used).toBe(0);
    expect(usageLabel(usageOf(2, 3))).toBe("2 of 3 projects");
    expect(limitMessage(3)).toContain("3 projects");
  });
});

describe("the browser repo (the demo, and guests) mirrors the real limit", () => {
  it("defaults to the free limit and reports it", async () => {
    const repo = createLocalRepo(memIO());
    expect(repo.limit).toBe(FREE_PROJECT_LIMIT);
    expect(repo.kind).toBe("local");
  });
  it("blocks the project after the limit and loses nothing", async () => {
    const repo = createLocalRepo(memIO());
    for (let i = 1; i <= FREE_PROJECT_LIMIT; i++) await repo.create({ title: `P${i}`, prompt: "", code: page(String(i)) });
    await expect(repo.create({ title: "extra", prompt: "", code: page("x") })).rejects.toMatchObject({ code: "limit" });
    await expect(repo.duplicate((await repo.list())[0].id)).rejects.toMatchObject({ code: "limit" });
    expect(await repo.list()).toHaveLength(FREE_PROJECT_LIMIT);
  });
  it("deleting makes room; Undo cannot sneak past the limit; deleted ones do not count", async () => {
    const repo = createLocalRepo(memIO());
    const made = [];
    for (let i = 1; i <= FREE_PROJECT_LIMIT; i++) made.push(await repo.create({ title: `P${i}`, prompt: "", code: page(String(i)) }));
    await repo.remove(made[0].id);
    expect(await repo.list()).toHaveLength(FREE_PROJECT_LIMIT - 1);
    await repo.create({ title: "new", prompt: "", code: page("new") });
    await expect(repo.restore(made[0].id)).rejects.toMatchObject({ code: "limit" });   // would be 4
    await repo.remove(made[1].id);
    await repo.restore(made[0].id);                                                    // now there is room
    expect(await repo.list()).toHaveLength(FREE_PROJECT_LIMIT);
  });
  it("re-creating an app that is already saved returns it, even at the limit", async () => {
    const repo = createLocalRepo(memIO());
    const a = await repo.create({ title: "A", prompt: "p", code: page("a"), hash: "a".repeat(64) });
    for (let i = 2; i <= FREE_PROJECT_LIMIT; i++) await repo.create({ title: `P${i}`, prompt: "", code: page(String(i)) });
    expect((await repo.create({ title: "A again", prompt: "p", code: page("a"), hash: "a".repeat(64) })).id).toBe(a.id);
  });
  it("keeps what someone already has if it was saved when the limit was higher", async () => {
    const io = memIO();
    const big = createLocalRepo(io, Date.now, 20);
    for (let i = 1; i <= 5; i++) await big.create({ title: `P${i}`, prompt: "", code: page(String(i)) });
    const repo = createLocalRepo(io);
    expect(parseStored(io.get("vp-projects-v1"))).toHaveLength(5);
    expect(await repo.list()).toHaveLength(5);                                         // nothing is hidden or deleted
    await expect(repo.create({ title: "more", prompt: "", code: page("more") })).rejects.toMatchObject({ code: "limit" });
  });
});

describe("recently viewed", () => {
  it("parses safely and keeps only sane entries", () => {
    expect(parseRecent(null)).toEqual({});
    expect(parseRecent("not json")).toEqual({});
    expect(parseRecent("[1,2]")).toEqual({});
    expect(parseRecent(JSON.stringify({ a: 5, b: "x", c: -1, d: NaN }))).toEqual({ a: 5 });
  });
  it("touching moves a project to the front and caps the list", () => {
    let m = touchRecent({}, "a", 10);
    m = touchRecent(m, "b", 20);
    m = touchRecent(m, "a", 30);
    expect(Object.entries(m).sort((x, y) => y[1] - x[1]).map(([k]) => k)).toEqual(["a", "b"]);
    let big = {};
    for (let i = 0; i < 80; i++) big = touchRecent(big, `p${i}`, i + 1, 50);
    expect(Object.keys(big)).toHaveLength(50);
    expect(big).toHaveProperty("p79");
    expect(big).not.toHaveProperty("p0");
  });
  it("lists newest first, leaves out never-opened and deleted projects", () => {
    const items = [summary("a"), summary("b"), summary("c")];
    const out = recentlyViewed(items, { b: 50, a: 70, gone: 99 });
    expect(out.map((p) => p.id)).toEqual(["a", "b"]);
  });
});

describe("templates and starting a build", () => {
  it("has unique, well-formed templates that include every example prompt", () => {
    expect(new Set(TEMPLATES.map((t) => t.id)).size).toBe(TEMPLATES.length);
    expect(TEMPLATES.length).toBeGreaterThanOrEqual(8);
    for (const t of TEMPLATES) { expect(t.title.length).toBeGreaterThan(2); expect(t.prompt.length).toBeGreaterThan(25); expect(t.prompt.length).toBeLessThan(400); expect(t.emoji).toBeTruthy(); }
    for (const ex of EXAMPLE_PROMPTS) expect(TEMPLATES.map((t) => t.prompt)).toContain(ex);
  });
  it("round-trips an idea through the URL, in both modes", () => {
    const idea = "A habit tracker — with streaks & a “weekly” view? 100% fun";
    const href = buildHref(idea);
    expect(href.startsWith("/build?idea=")).toBe(true);
    expect(parseBuildParams(href.split("?")[1])).toEqual({ idea, mode: "build" });
    expect(parseBuildParams(buildHref(idea, "plan").split("?")[1])).toEqual({ idea, mode: "plan" });
  });
  it("ignores empty, oversized and odd input", () => {
    expect(parseBuildParams("")).toBeNull();
    expect(parseBuildParams("idea=%20%20")).toBeNull();
    expect(parseBuildParams("mode=plan")).toBeNull();
    expect(parseBuildParams(`idea=${"x".repeat(5000)}`)!.idea).toHaveLength(1500);
    expect(parseBuildParams("idea=a%00b%07c")!.idea).toBe("abc");
    expect(parseBuildParams("idea=hi&mode=<script>")!.mode).toBe("build");
  });
});

describe("searching projects (home page search)", () => {
  it("matches title and idea, every word", () => {
    const l = [summary("1", { title: "Habit tracker", prompt: "weekly checklist" }), summary("2", { title: "Budget", prompt: "pie chart" })];
    expect(searchProjects(l, "habit week").map((p) => p.id)).toEqual(["1"]);
    expect(searchProjects(l, "").length).toBe(2);
  });
});
