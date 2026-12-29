import { describe, it, expect } from "vitest";
import { createLocalRepo, LOCAL_KEY, MAX_LOCAL_PROJECTS, parseStored } from "@/lib/projects/local";
import { collectDeviceProjects, importDeviceProjects } from "@/lib/projects/device";
import { clampTitle, deriveTitle, hashProject, planImport, relativeTime, searchProjects, sortProjects, versionsToBuilder, type DeviceProject } from "@/lib/projects/logic";
import { ProjectError, type ProjectSummary } from "@/lib/projects/types";
import { APPS_KEY, type LocalIO } from "@/lib/sync/specs";
import type { AppCurriculum, AppCurriculumRecord } from "@/lib/appcurriculum/types";

function memIO(init: Record<string, string> = {}): LocalIO & { data: Record<string, string> } {
  const data = { ...init };
  return { data, get: (k) => data[k] ?? null, set: (k, v) => { data[k] = v; }, keys: () => Object.keys(data) };
}
const page = (body: string) => `<!doctype html><html><head><title>T</title></head><body>${body}</body></html>`;
const clock = () => { let t = 1_700_000_000_000; return () => (t += 1000); };

const curriculum = (_code: string): AppCurriculum => ({
  title: "Todo lessons", summary: "Lessons about a todo app.", concepts: ["button"],
  lessons: [1, 2, 3].map((n) => ({
    id: `l${n}`, title: `Lesson ${n}`, concept: "button", language: "html" as const, snippet: "<button>go</button>",
    explanation: "A button is something you press to make the page do something.", whyItMatters: "Buttons are how people use your app.", tryIt: { task: "Change the text on the button.", hint: "Edit the words between the tags." },
    quiz: [{ question: "What does a button do?", options: ["Runs on click", "Draws a line", "Stores a file", "Plays a song"], correct: 0, explanation: "Buttons react when you click them." }],
  })),
});

describe("titles, search and sorting", () => {
  it("prefers the page title, then the first sentence of the idea", () => {
    expect(deriveTitle("anything", "<html><head><title>Budget Buddy</title></head></html>")).toBe("Budget Buddy");
    expect(deriveTitle("Build an app that: tracks my plants. It reminds me to water them.", "<html></html>")).toBe("Tracks my plants");
    expect(deriveTitle("Original idea: a quiz about space", "<html><title>Document</title></html>")).toBe("A quiz about space");
    expect(deriveTitle("", "<html></html>")).toBe("Untitled app");
    expect(deriveTitle("x".repeat(200), "").length).toBeLessThanOrEqual(60);
    expect(clampTitle("  a   b \n c ")).toBe("a b c");
  });
  const mk = (id: string, title: string, prompt: string, updatedAt: number, createdAt = 0): ProjectSummary => ({ id, title, prompt, language: "html", currentVersion: 1, isPublic: false, shareSlug: null, hasCurriculum: false, hash: null, createdAt, updatedAt });
  const list = [mk("a", "Zebra quiz", "animals", 10, 3), mk("b", "apple tracker", "fruit and health", 30, 1), mk("c", "Mango", "tracker for fruit", 20, 2)];
  it("searches name and idea, every word must match, case-insensitive", () => {
    expect(searchProjects(list, "tracker").map((p) => p.id)).toEqual(["b", "c"]);
    expect(searchProjects(list, "FRUIT tracker").map((p) => p.id)).toEqual(["b", "c"]);
    expect(searchProjects(list, "fruit zebra")).toEqual([]);
    expect(searchProjects(list, "   ")).toBe(list);
  });
  it("sorts by last edited, newest created, or name without mutating", () => {
    expect(sortProjects(list, "updated").map((p) => p.id)).toEqual(["b", "c", "a"]);
    expect(sortProjects(list, "created").map((p) => p.id)).toEqual(["a", "c", "b"]);
    expect(sortProjects(list, "title").map((p) => p.id)).toEqual(["b", "c", "a"]);
    expect(list.map((p) => p.id)).toEqual(["a", "b", "c"]);
  });
  it("describes how long ago", () => {
    const n = 1_000_000_000_000;
    expect(relativeTime(n - 5_000, n)).toBe("just now");
    expect(relativeTime(n - 5 * 60_000, n)).toBe("5 min ago");
    expect(relativeTime(n - 3 * 3_600_000, n)).toBe("3 h ago");
    expect(relativeTime(n - 86_400_000, n)).toBe("1 day ago");
  });
});

describe("hashing", () => {
  it("is stable, hex sha-256, and ignores surrounding whitespace in the idea only", async () => {
    const h = await hashProject("idea", "code");
    expect(h).toMatch(/^[0-9a-f]{64}$/);
    expect(await hashProject("  idea \n", "code")).toBe(h);
    expect(await hashProject("idea", "code2")).not.toBe(h);
  });
});

describe("browser repo", () => {
  it("creates, lists newest first, and keeps a version history", async () => {
    const repo = createLocalRepo(memIO(), clock());
    const a = await repo.create({ title: "First", prompt: "p", code: page("one"), note: "Original idea: p" });
    const b = await repo.create({ title: "Second", prompt: "p2", code: page("two") });
    expect((await repo.list()).map((p) => p.title)).toEqual(["Second", "First"]);
    const v2 = await repo.saveVersion(a.id, page("one!"), "Make it louder", 1);
    expect(v2.currentVersion).toBe(2);
    expect(v2.versions.map((v) => v.note)).toEqual(["Original idea: p", "Make it louder"]);
    expect((await repo.list())[0].id).toBe(a.id); // saving moves it to the top
    expect(versionsToBuilder(v2).map((v) => v.label)).toEqual(["v1", "v2"]);
    expect(b.id).not.toBe(a.id);
  });

  it("refuses a stale save instead of overwriting, and a missing project", async () => {
    const repo = createLocalRepo(memIO(), clock());
    const a = await repo.create({ title: "A", prompt: "", code: page("1") });
    await repo.saveVersion(a.id, page("2"), "n", 1);
    await expect(repo.saveVersion(a.id, page("stale"), "n", 1)).rejects.toMatchObject({ code: "conflict" });
    expect((await repo.get(a.id))!.code).toBe(page("2"));
    await expect(repo.saveVersion("nope", page("x"), "n", null)).rejects.toMatchObject({ code: "not_found" });
  });

  it("keeps only the newest 20 versions", async () => {
    const repo = createLocalRepo(memIO(), clock());
    const a = await repo.create({ title: "A", prompt: "", code: page("1") });
    let base = 1;
    for (let i = 0; i < 25; i++) base = (await repo.saveVersion(a.id, page(String(i + 2)), "n", base)).currentVersion;
    const p = (await repo.get(a.id))!;
    expect(p.versions).toHaveLength(20);
    expect(p.versions[0].version).toBe(7);
    expect(p.currentVersion).toBe(26);
  });

  it("renames, duplicates, deletes with undo, and purges only old deletions", async () => {
    const t = clock();
    const repo = createLocalRepo(memIO(), t);
    const a = await repo.create({ title: "A", prompt: "idea", code: page("1") });
    await repo.rename(a.id, "  Renamed  ");
    await expect(repo.rename(a.id, "   ")).rejects.toBeInstanceOf(ProjectError);
    const copy = await repo.duplicate(a.id);
    expect(copy.title).toBe("Copy of Renamed");
    await repo.remove(a.id);
    expect((await repo.list()).map((p) => p.id)).toEqual([copy.id]);
    expect(await repo.get(a.id)).toBeNull();
    await repo.restore(a.id);
    expect((await repo.list()).map((p) => p.id).sort()).toEqual([a.id, copy.id].sort());
    await repo.remove(a.id);
    await repo.purge(10 * 60_000);            // just deleted: stays undoable
    await repo.restore(a.id);
    await repo.remove(a.id);
    for (let i = 0; i < 700; i++) t();        // time passes
    await repo.purge(60_000);
    await expect(repo.restore(a.id)).rejects.toMatchObject({ code: "not_found" });
  });

  it("caps projects, dedupes by hash, and refuses sharing", async () => {
    const repo = createLocalRepo(memIO(), clock());
    const first = await repo.create({ title: "H", prompt: "p", code: page("h"), hash: "a".repeat(64) });
    expect((await repo.create({ title: "H2", prompt: "p", code: page("h"), hash: "a".repeat(64) })).id).toBe(first.id);
    for (let i = 1; i < MAX_LOCAL_PROJECTS; i++) await repo.create({ title: `P${i}`, prompt: "", code: page(String(i)) });
    await expect(repo.create({ title: "one too many", prompt: "", code: page("x") })).rejects.toMatchObject({ code: "limit" });
    await expect(repo.setSharing(first.id, true)).rejects.toBeInstanceOf(ProjectError);
  });

  it("stores lesson progress, keeping the best score and never un-doing a finished lesson", async () => {
    const repo = createLocalRepo(memIO(), clock());
    const code = page("<button>go</button>");
    const a = await repo.create({ title: "A", prompt: "", code, curriculum: curriculum(code) });
    expect(a.hasCurriculum).toBe(true);
    await repo.setLessonProgress(a.id, "l1", { done: true, score: { correct: 1, total: 3 } });
    const p = await repo.setLessonProgress(a.id, "l1", { done: true, score: { correct: 3, total: 3 } });
    expect(p!.progress.l1).toEqual({ done: true, score: { correct: 3, total: 3 } });
    expect((await repo.setLessonProgress(a.id, "l1", { done: false }))!.progress.l1.done).toBe(true);
    await repo.setCurriculum(a.id, null);
    expect((await repo.get(a.id))!.hasCurriculum).toBe(false);
  });

  it("survives corrupt storage and a full disk", async () => {
    expect(parseStored("{not json")).toEqual([]);
    expect(parseStored(JSON.stringify({ projects: [{ id: 1 }, null, { id: "x", title: "ok", code: "c" }] }))).toHaveLength(1);
    const io = memIO({ [LOCAL_KEY]: "garbage" });
    expect(await createLocalRepo(io).list()).toEqual([]);
    const full: LocalIO = { get: () => null, set: () => { throw new Error("quota"); }, keys: () => [] };
    await expect(createLocalRepo(full).create({ title: "A", prompt: "", code: page("x") })).rejects.toMatchObject({ code: "unknown" });
  });
});

describe("importing from this device", () => {
  const record = (id: string, code: string, createdAt: number): AppCurriculumRecord => ({ id, createdAt, prompt: "a todo app", code, curriculum: curriculum(code), progress: { l1: { done: true } } });
  const dp = (hash: string, extra: Partial<DeviceProject> = {}): DeviceProject => ({ title: hash, prompt: "", code: "c", hash, createdAt: 1, ...extra });

  it("plans only what the account lacks, collapsing duplicates and keeping the lessons", () => {
    const plan = planImport([dp("a"), dp("b", { createdAt: 5 }), dp("b", { curriculum: curriculum("<button>"), progress: { l1: { done: true } }, createdAt: 3 }), dp("c")], ["a", null]);
    expect(plan.map((p) => p.hash)).toEqual(["c", "b"]);
    expect(plan.find((p) => p.hash === "b")!.curriculum).not.toBeNull();
    expect(plan.find((p) => p.hash === "b")!.createdAt).toBe(3);
    expect(planImport([dp("a")], ["a"])).toEqual([]);
  });

  it("collects projects (with history) and built apps as one list, one entry per app", async () => {
    const code = page("<button>go</button>");
    const io = memIO({ [APPS_KEY]: JSON.stringify([record("r1", code, 100)]) });
    const local = createLocalRepo(io, clock());
    const p = await local.create({ title: "Mine", prompt: "a todo app", code: page("v1"), note: "Original idea" });
    await local.saveVersion(p.id, page("v2"), "Change", 1);
    const found = await collectDeviceProjects(io);
    expect(found).toHaveLength(2);
    expect(found.find((d) => d.title === "Mine")!.history).toEqual([{ code: page("v2"), note: "Change" }]);
    expect(found.find((d) => d.title === "Todo lessons")!.curriculum).not.toBeNull();
  });

  it("imports into the account once: history preserved, existing projects untouched, re-import is a no-op", async () => {
    const code = page("<button>go</button>");
    const io = memIO({ [APPS_KEY]: JSON.stringify([record("r1", code, 100)]) });
    const local = createLocalRepo(io, clock());
    const p = await local.create({ title: "Mine", prompt: "a todo app", code: page("v1"), note: "Original idea" });
    await local.saveVersion(p.id, page("v2"), "Change", 1);

    const account = createLocalRepo(memIO(), clock());       // stands in for the account repo (same contract)
    const newer = await account.create({ title: "Already there", prompt: "x", code: page("newer"), hash: await hashProject("x", page("newer")) });
    await account.saveVersion(newer.id, page("newer!"), "edit", 1);

    const first = await importDeviceProjects(account, await collectDeviceProjects(io));
    expect(first).toMatchObject({ created: 2, failed: 0, limitReached: false });
    const mine = (await account.list()).find((s) => s.title === "Mine")!;
    const full = (await account.get(mine.id))!;
    expect(full.code).toBe(page("v2"));
    expect(full.versions.map((v) => v.note)).toEqual(["Original idea", "Change"]);
    expect((await account.get(newer.id))!.code).toBe(page("newer!")); // nothing already in the account changed

    const second = await importDeviceProjects(account, await collectDeviceProjects(io));
    expect(second.created).toBe(0);
    expect(await account.list()).toHaveLength(3);
    // nothing was removed from the device
    expect((await local.list())).toHaveLength(1);
    expect(io.data[APPS_KEY]).toBeDefined();
  });

  it("stops at the project limit and says so", async () => {
    const account = createLocalRepo(memIO(), clock());
    for (let i = 0; i < MAX_LOCAL_PROJECTS; i++) await account.create({ title: `P${i}`, prompt: "", code: page(String(i)) });
    const res = await importDeviceProjects(account, [dp("z1", { code: page("z1") }), dp("z2", { code: page("z2") })]);
    expect(res).toMatchObject({ created: 0, limitReached: true });
  });
});
