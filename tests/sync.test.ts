import { describe, it, expect } from "vitest";
import { mergePlay, mergeCheats, mergeRoadmap, mergeGuideSeen, mergeApps, sanitizePlay, sanitizeCheats, sanitizeRoadmap, sanitizeGuideSeen, sanitizeApps, EMPTY_PLAY } from "@/lib/sync/merge";
import { syncOnce, summarizeLocal, fingerprint, stable, type RemoteStore } from "@/lib/sync/engine";
import { APPS_KEY, CHEATS_KEY, GUIDE_SEEN_PREFIX, PLAY_KEY, ROADMAP_KEY, type LocalIO } from "@/lib/sync/specs";
import type { AppCurriculumRecord } from "@/lib/appcurriculum/types";

const play = (p: Partial<typeof EMPTY_PLAY>) => ({ ...EMPTY_PLAY, ...p });

describe("mergePlay", () => {
  it("keeps the best stars and chests from both sides", () => {
    const m = mergePlay(play({ stars: { "python:1": 2, "python:2": 1 }, chests: { "python:1": 3 } }), play({ stars: { "python:1": 3, "js:1": 1 }, chests: { "python:1": 2, "python:2": 2 } }));
    expect(m.stars).toEqual({ "python:1": 3, "python:2": 1, "js:1": 1 });
    expect(m.chests).toEqual({ "python:1": 3, "python:2": 2 });
  });
  it("takes max xp, unions lab levels, ORs skipBasics", () => {
    const m = mergePlay(play({ xp: 50, labDone: ["a", "b"] }), play({ xp: 80, labDone: ["b", "c"], skipBasics: true }));
    expect(m).toMatchObject({ xp: 80, labDone: ["a", "b", "c"], skipBasics: true });
  });
  it("keeps the streak of the most recent day, the longer one on a tie", () => {
    expect(mergePlay(play({ streak: 9, lastDay: "2026-12-20" }), play({ streak: 2, lastDay: "2026-12-27" }))).toMatchObject({ streak: 2, lastDay: "2026-12-27" });
    expect(mergePlay(play({ streak: 5, lastDay: "2026-12-27" }), play({ streak: 7, lastDay: "2026-12-27" })).streak).toBe(7);
  });
  it("is commutative, associative and idempotent (so any sync order converges)", () => {
    const a = play({ stars: { x: 1 }, xp: 5, streak: 2, lastDay: "2026-12-01", labDone: ["l1"] });
    const b = play({ stars: { x: 3, y: 1 }, xp: 9, streak: 4, lastDay: "2026-12-03", chests: { x: 2 } });
    const c = play({ stars: { z: 2 }, xp: 7, streak: 1, lastDay: "2026-12-03", labDone: ["l2"], skipBasics: true });
    expect(stable(mergePlay(a, b))).toBe(stable(mergePlay(b, a)));
    expect(stable(mergePlay(mergePlay(a, b), c))).toBe(stable(mergePlay(a, mergePlay(b, c))));
    expect(stable(mergePlay(a, a))).toBe(stable(a));
  });
});

describe("other merges", () => {
  it("cheat sheets union what was seen and OR the flags", () => {
    const m = mergeCheats({ seen: { py: ["a"] }, walked: { py: true }, skipped: {} }, { seen: { py: ["b"], js: ["c"] }, walked: {}, skipped: { js: true } });
    expect(m).toEqual({ seen: { py: ["a", "b"], js: ["c"] }, walked: { py: true }, skipped: { js: true } });
  });
  it("roadmap and guide-seen", () => {
    expect(mergeRoadmap({ done: ["a", "b"] }, { done: ["b", "c"] }).done).toEqual(["a", "b", "c"]);
    expect(mergeGuideSeen({ seen: { x: 1, y: 5 } }, { seen: { x: 3 } }).seen).toEqual({ x: 3, y: 5 });
  });
});

const rec = (id: string, createdAt: number, progress: AppCurriculumRecord["progress"] = {}): AppCurriculumRecord => ({
  id, createdAt, prompt: "p", code: "<h1>hi</h1>", progress,
  curriculum: { title: "T", summary: "S", concepts: ["c"], lessons: [{ id: "l1", title: "L", explanation: "e", codeFocus: [], quiz: [] } as never] } as never,
});

describe("mergeApps", () => {
  it("unions by id, newest first, capped, and merges lesson progress for the same app", () => {
    const m = mergeApps({ records: [rec("a", 1, { l1: { done: false } })] }, { records: [rec("a", 2, { l1: { done: true, score: { correct: 2, total: 3 } } }), rec("b", 3)] });
    expect(m.records.map((r) => r.id)).toEqual(["b", "a"]);
    expect(m.records[1].progress.l1).toEqual({ done: true, score: { correct: 2, total: 3 } });
    const many = mergeApps({ records: [1, 2, 3, 4].map((n) => rec(`a${n}`, n)) }, { records: [5, 6, 7].map((n) => rec(`b${n}`, n)) });
    expect(many.records).toHaveLength(5);
    expect(many.records[0].id).toBe("b7");
  });
});

describe("sanitizers treat remote data as hostile", () => {
  it("never throws on junk and clamps values", () => {
    for (const junk of [null, undefined, 5, "x", [], [1, 2], { stars: "no" }, { stars: { a: -4, b: 99, c: "z" }, xp: -1, streak: Infinity, lastDay: "tomorrow", labDone: [1, null, "ok"] }]) {
      expect(() => sanitizePlay(junk)).not.toThrow();
      expect(() => sanitizeCheats(junk)).not.toThrow();
      expect(() => sanitizeRoadmap(junk)).not.toThrow();
      expect(() => sanitizeGuideSeen(junk)).not.toThrow();
      expect(() => sanitizeApps(junk)).not.toThrow();
    }
    const p = sanitizePlay({ stars: { a: -4, b: 99, c: "z" }, xp: -1, streak: Infinity, lastDay: "tomorrow", labDone: [1, null, "ok", "ok"] });
    expect(p).toMatchObject({ stars: { a: 0, b: 3, c: 0 }, xp: 0, streak: 0, lastDay: "", labDone: ["ok"] });
  });
  it("drops app records that are not valid curricula", () => {
    expect(sanitizeApps({ records: [{ id: "x", code: "c", prompt: "p", createdAt: 1, curriculum: { nope: true } }] }).records).toEqual([]);
  });
});

function memIO(init: Record<string, string> = {}): LocalIO & { data: Record<string, string> } {
  const data = { ...init };
  return { data, get: (k) => data[k] ?? null, set: (k, v) => { data[k] = v; }, keys: () => Object.keys(data) };
}
function memRemote(rows: Record<string, unknown> = {}): RemoteStore & { rows: Record<string, unknown>; upserts: number } {
  const r = { rows: { ...rows }, upserts: 0, fetchAll: async () => ({ ...r.rows }), upsert: async (list: { key: string; value: unknown }[]) => { r.upserts++; for (const x of list) r.rows[x.key] = x.value; } };
  return r;
}

describe("syncOnce", () => {
  it("does nothing (and writes no rows) when there is nothing to sync", async () => {
    const remote = memRemote(); const io = memIO();
    expect(await syncOnce(remote, io)).toEqual({ pulled: [], pushed: [] });
    expect(remote.upserts).toBe(0);
  });

  it("pushes guest progress on first sign-in", async () => {
    const io = memIO({ [PLAY_KEY]: JSON.stringify({ stars: { "python:1": 3 }, xp: 30, streak: 1, lastDay: "2026-12-27" }), [ROADMAP_KEY]: JSON.stringify({ done: ["a"] }) });
    const remote = memRemote();
    const r = await syncOnce(remote, io);
    expect(r.pushed.sort()).toEqual(["play", "roadmap"]);
    expect((remote.rows.play as { xp: number }).xp).toBe(30);
  });

  it("pulls the account's progress onto a fresh device", async () => {
    const remote = memRemote({ play: { stars: { "js:2": 2 }, xp: 40, streak: 3, lastDay: "2026-12-26", labDone: [], chests: {}, skipBasics: false }, guides: { seen: { "page:learn": 2 } }, cheats: { seen: { py: ["a"] }, walked: { py: true }, skipped: {} } });
    const io = memIO();
    const r = await syncOnce(remote, io);
    expect(r.pulled.sort()).toEqual(["cheats", "guides", "play"]);
    expect(JSON.parse(io.data[PLAY_KEY]).stars).toEqual({ "js:2": 2 });
    expect(io.data[GUIDE_SEEN_PREFIX + "page:learn"]).toBe("2");
    expect(JSON.parse(io.data[CHEATS_KEY]).walked).toEqual({ py: true });
  });

  it("merges two devices that both made progress, and a second round is a no-op", async () => {
    const remote = memRemote({ play: { stars: { "python:1": 1, "python:2": 3 }, xp: 50, streak: 2, lastDay: "2026-12-26", labDone: [], chests: {}, skipBasics: false } });
    const io = memIO({ [PLAY_KEY]: JSON.stringify({ stars: { "python:1": 3, "js:1": 2 }, xp: 35, streak: 1, lastDay: "2026-12-28", labDone: [], chests: {}, skipBasics: false }) });
    await syncOnce(remote, io);
    const merged = JSON.parse(io.data[PLAY_KEY]);
    expect(merged.stars).toEqual({ "python:1": 3, "python:2": 3, "js:1": 2 });
    expect(merged.xp).toBe(50);
    expect(merged.streak).toBe(1); // newest activity day wins
    expect(stable(remote.rows.play)).toBe(stable(merged));
    const before = remote.upserts;
    expect(await syncOnce(remote, io)).toEqual({ pulled: [], pushed: [] });
    expect(remote.upserts).toBe(before);
  });

  it("survives corrupt local storage and corrupt remote rows", async () => {
    const io = memIO({ [PLAY_KEY]: "{not json", [APPS_KEY]: "42", [CHEATS_KEY]: "null" });
    const remote = memRemote({ play: "garbage", apps: { records: "x" } });
    await expect(syncOnce(remote, io)).resolves.toBeDefined();
  });

  it("propagates remote failures without touching local data", async () => {
    const io = memIO({ [PLAY_KEY]: JSON.stringify({ xp: 5 }) });
    const snapshot = { ...io.data };
    const bad: RemoteStore = { fetchAll: async () => { throw new Error("offline"); }, upsert: async () => {} };
    await expect(syncOnce(bad, io)).rejects.toThrow("offline");
    expect(io.data).toEqual(snapshot);
  });
});

describe("summaries and fingerprints", () => {
  it("summarizes only what is worth importing", () => {
    expect(summarizeLocal(memIO())).toEqual([]);
    const io = memIO({ [PLAY_KEY]: JSON.stringify({ stars: { a: 1, b: 2 }, chests: { c: 3 } }), [ROADMAP_KEY]: JSON.stringify({ done: ["x", "y", "z"] }) });
    const s = summarizeLocal(io);
    expect(s).toContainEqual({ label: "Code Quest levels", count: 3 });
    expect(s).toContainEqual({ label: "roadmap steps ticked", count: 3 });
  });
  it("fingerprint changes when progress changes", () => {
    const io = memIO(); const a = fingerprint(io);
    io.set(ROADMAP_KEY, JSON.stringify({ done: ["q"] }));
    expect(fingerprint(io)).not.toBe(a);
  });
  it("stable() ignores key order", () => expect(stable({ b: 1, a: { d: 1, c: 2 } })).toBe(stable({ a: { c: 2, d: 1 }, b: 1 })));
});
