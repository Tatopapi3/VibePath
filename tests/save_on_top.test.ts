import { describe, it, expect } from "vitest";
import { saveVersionOnTop, MAX_CONFLICT_ATTEMPTS } from "@/lib/projects/saveOnTop";
import { ProjectError, type Project } from "@/lib/projects/types";

type Hist = { version: number; code: string; note: string; createdAt: number };

/** A tiny stand-in for the account repo that behaves like vp_save_version: a stale base is refused with a "conflict", otherwise a version is added on top. */
function fakeServer(initial: Hist[] = [{ version: 1, code: "v1", note: "first", createdAt: 1 }]) {
  const versions = [...initial];
  const calls = { save: [] as (number | null)[], get: 0 };
  let before: (() => void) | null = null;          // runs just before the next save: simulates another device saving first
  const project = (): Project => ({ id: "p", currentVersion: versions[versions.length - 1].version, versions: [...versions] } as unknown as Project);
  const repo = {
    async get() { calls.get++; return versions.length ? project() : null; },
    async saveVersion(_id: string, code: string, note: string, base: number | null) {
      calls.save.push(base);
      if (before) { const f = before; before = null; f(); }
      const cur = versions[versions.length - 1].version;
      if (base !== null && base !== cur) throw new ProjectError("conflict", "changed elsewhere");
      versions.push({ version: cur + 1, code, note, createdAt: 2 });
      return project();
    },
  };
  const otherDeviceSaves = (note: string) => { const cur = versions[versions.length - 1].version; versions.push({ version: cur + 1, code: note, note, createdAt: 2 }); };
  return { repo, versions, calls, beforeNextSave: (f: () => void) => { before = f; }, otherDeviceSaves, wipe: () => { versions.length = 0; } };
}

describe("saveVersionOnTop", () => {
  it("saves straight away when nobody else saved", async () => {
    const s = fakeServer();
    const out = await saveVersionOnTop(s.repo, "p", "mine", "my change", 1);
    expect(out.conflicted).toBe(false);
    expect(out.project.currentVersion).toBe(2);
    expect(s.calls.save).toEqual([1]);
  });

  it("after a conflict keeps the other device's version and puts ours on top", async () => {
    const s = fakeServer();
    s.otherDeviceSaves("Edited on my phone");         // the server is already at v2 while we still think v1
    const out = await saveVersionOnTop(s.repo, "p", "mine", "my change", 1);
    expect(out.conflicted).toBe(true);
    expect(out.project.currentVersion).toBe(3);
    expect(s.versions.map((v) => v.note)).toEqual(["first", "Edited on my phone", "my change"]);
    expect(s.calls.save).toEqual([1, 2]);              // retried on the fresh base, not blindly
  });

  it("survives a second device saving between our fetch and our retry", async () => {
    const s = fakeServer();
    s.otherDeviceSaves("A");
    s.beforeNextSave(() => {});                        // first attempt (base 1) conflicts
    let n = 0;
    const orig = s.repo.saveVersion;
    s.repo.saveVersion = async (...a: Parameters<typeof orig>) => { if (++n === 2) s.otherDeviceSaves("B"); return orig(...a); }; // another save lands right before our retry
    const out = await saveVersionOnTop(s.repo, "p", "mine", "my change", 1);
    expect(out.project.currentVersion).toBe(4);
    expect(s.versions.map((v) => v.note)).toEqual(["first", "A", "B", "my change"]);
    expect(s.calls.save.length).toBe(3);
  });

  it("gives up with a clear error after the bounded number of attempts (never loops)", async () => {
    const s = fakeServer();
    const orig = s.repo.saveVersion;
    s.repo.saveVersion = async (...a: Parameters<typeof orig>) => { s.otherDeviceSaves("again"); return orig(...a); };   // always loses the race
    await expect(saveVersionOnTop(s.repo, "p", "mine", "x", 1)).rejects.toMatchObject({ code: "conflict" });
    expect(s.calls.save.length).toBe(MAX_CONFLICT_ATTEMPTS);
    expect(s.versions.some((v) => v.note === "x")).toBe(false);   // nothing of ours was half-written
  });

  it("reports a project deleted on another device instead of retrying", async () => {
    const s = fakeServer();
    s.otherDeviceSaves("A");
    const orig = s.repo.get;
    s.repo.get = async () => { await orig(); return null; };
    await expect(saveVersionOnTop(s.repo, "p", "mine", "x", 1)).rejects.toMatchObject({ code: "not_found" });
    expect(s.calls.save.length).toBe(1);
  });

  it("lets non-conflict errors through untouched", async () => {
    const repo = { get: async () => null, saveVersion: async () => { throw new ProjectError("offline", "offline"); } };
    await expect(saveVersionOnTop(repo, "p", "x", "n", 1)).rejects.toMatchObject({ code: "offline" });
  });
});

describe("remote repo error mapping (PostgREST shapes)", () => {
  const repoWith = async (error: Record<string, unknown>) => {
    const { createRemoteRepo } = await import("@/lib/projects/remote");
    const supabase = { rpc: async () => ({ data: null, error }) } as never;
    return createRemoteRepo(supabase);
  };
  it("maps SQLSTATE 40001 / version_conflict to a conflict", async () => {
    await expect((await repoWith({ code: "40001", message: "version_conflict", details: null, hint: null })).saveVersion("p", "c", "n", 1)).rejects.toMatchObject({ code: "conflict" });
    await expect((await repoWith({ code: "P0001", message: "version_conflict" })).saveVersion("p", "c", "n", 1)).rejects.toMatchObject({ code: "conflict" });
  });
  it("maps project_not_found and project_limit", async () => {
    await expect((await repoWith({ code: "P0002", message: "project_not_found" })).saveVersion("p", "c", "n", 1)).rejects.toMatchObject({ code: "not_found" });
    await expect((await repoWith({ code: "P0001", message: "project_limit" })).saveVersion("p", "c", "n", 1)).rejects.toMatchObject({ code: "limit" });
  });
});
