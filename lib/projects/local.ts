// The browser-backed ProjectRepo: guests in the full build keep their projects here until they sign in and import them.
// (The demo deployment has no projects library and never touches this key.)
import { mergeLessonProgress } from "@/lib/sync/merge";
import type { LocalIO } from "@/lib/sync/specs";
import type { AppCurriculum, LessonProgress } from "@/lib/appcurriculum/types";
import { normalizeCurriculum } from "@/lib/appcurriculum/validate";
import { clampPrompt, clampTitle, codeTooBig, deriveTitle } from "./logic";
import { FREE_PROJECT_LIMIT, limitMessage } from "./limits";
import { MAX_VERSIONS, ProjectError, type NewProject, type Project, type ProjectLang, type ProjectRepo, type ProjectSummary, type ProjectVersion } from "./types";

export const LOCAL_KEY = "vp-projects-v1";
/** The same free-plan number the account build enforces, so the demo and guests mirror the real build. */
export const MAX_LOCAL_PROJECTS = FREE_PROJECT_LIMIT;

interface Stored extends Project { deletedAt?: number }

const LANGS: ProjectLang[] = ["html", "javascript", "python"];
const num = (v: unknown, d: number) => (typeof v === "number" && Number.isFinite(v) ? v : d);

function sanitizeProgress(raw: unknown): Record<string, LessonProgress> {
  const out: Record<string, LessonProgress> = {};
  if (!raw || typeof raw !== "object") return out;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!v || typeof v !== "object") continue;
    const p = v as Record<string, unknown>;
    const s = p.score as Record<string, unknown> | undefined;
    const score = s && Number.isInteger(s.correct) && Number.isInteger(s.total) && (s.total as number) > 0 && (s.correct as number) >= 0 && (s.correct as number) <= (s.total as number) ? { correct: s.correct as number, total: s.total as number } : undefined;
    out[k] = { done: p.done === true, ...(score ? { score } : {}) };
  }
  return out;
}

/** Reads the stored list, dropping anything corrupt instead of throwing. */
export function parseStored(raw: string | null): Stored[] {
  if (!raw) return [];
  let data: unknown;
  try { data = JSON.parse(raw); } catch { return []; }
  const list = (data as { projects?: unknown })?.projects;
  if (!Array.isArray(list)) return [];
  const out: Stored[] = [];
  for (const r of list) {
    if (!r || typeof r !== "object") continue;
    const o = r as Record<string, unknown>;
    if (typeof o.id !== "string" || typeof o.code !== "string" || typeof o.title !== "string") continue;
    const versions: ProjectVersion[] = Array.isArray(o.versions)
      ? o.versions.filter((v): v is Record<string, unknown> => !!v && typeof v === "object" && typeof (v as Record<string, unknown>).code === "string" && Number.isInteger((v as Record<string, unknown>).version))
          .map((v) => ({ version: v.version as number, code: v.code as string, note: typeof v.note === "string" ? v.note.slice(0, 300) : "", createdAt: num(v.createdAt, 0) })).slice(-MAX_VERSIONS)
      : [];
    const cur = o.curriculum ? normalizeCurriculum(o.curriculum, o.code) : null;
    const curriculum = cur && cur.ok ? cur.curriculum : null;
    const currentVersion = Math.max(1, Math.floor(num(o.currentVersion, versions.length ? versions[versions.length - 1].version : 1)));
    out.push({
      id: o.id, title: clampTitle(o.title) || "Untitled app", prompt: typeof o.prompt === "string" ? clampPrompt(o.prompt) : "",
      language: LANGS.includes(o.language as ProjectLang) ? (o.language as ProjectLang) : "html", code: o.code, currentVersion,
      versions: versions.length ? versions : [{ version: currentVersion, code: o.code, note: "", createdAt: num(o.createdAt, 0) }],
      curriculum, progress: sanitizeProgress(o.progress), isPublic: false, shareSlug: null, hasCurriculum: !!curriculum,
      hash: typeof o.hash === "string" ? o.hash : null, createdAt: num(o.createdAt, 0), updatedAt: num(o.updatedAt, num(o.createdAt, 0)),
      ...(typeof o.deletedAt === "number" ? { deletedAt: o.deletedAt } : {}),
    });
  }
  return out;
}

const summary = (p: Stored): ProjectSummary => ({
  id: p.id, title: p.title, prompt: p.prompt, language: p.language, currentVersion: p.currentVersion, isPublic: false, shareSlug: null,
  hasCurriculum: !!p.curriculum, hash: p.hash, createdAt: p.createdAt, updatedAt: p.updatedAt, code: p.code,
});
const full = (p: Stored): Project => { const { deletedAt: _d, ...rest } = p; void _d; return { ...rest, hasCurriculum: !!p.curriculum }; };
const newId = () => `l_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export function createLocalRepo(io: LocalIO, now: () => number = Date.now, limit: number = FREE_PROJECT_LIMIT): ProjectRepo {
  const read = () => parseStored(io.get(LOCAL_KEY));
  /** Writes the list; if the browser is full, sheds the oldest history first, then the oldest versions, rather than losing work silently. */
  function write(list: Stored[]) {
    let l = list;
    for (let attempt = 0; attempt < 4; attempt++) {
      try { io.set(LOCAL_KEY, JSON.stringify({ v: 1, projects: l })); if (io.get(LOCAL_KEY) !== null && JSON.parse(io.get(LOCAL_KEY)!).projects.length === l.length) return; } catch { /* fall through and shed */ }
      l = l.map((p) => ({ ...p, versions: p.versions.slice(-Math.max(1, Math.ceil(p.versions.length / 2))) }));
    }
    throw new ProjectError("unknown", "This browser has no room left to save your project. Sign in to keep it in your account, or delete one you don't need.");
  }
  const live = () => read().filter((p) => p.deletedAt === undefined);
  const find = (id: string) => read().find((p) => p.id === id);
  const mutate = (id: string, fn: (p: Stored) => Stored): Stored => {
    const all = read();
    const i = all.findIndex((p) => p.id === id);
    if (i < 0) throw new ProjectError("not_found", "That project no longer exists.");
    all[i] = fn(all[i]);
    write(all);
    return all[i];
  };

  const repo: ProjectRepo = {
    kind: "local",
    limit,
    async list() { return live().sort((a, b) => b.updatedAt - a.updatedAt).map(summary); },
    async get(id) { const p = find(id); return p && p.deletedAt === undefined ? full(p) : null; },
    async create(input: NewProject) {
      if (codeTooBig(input.code)) throw new ProjectError("invalid", "This app is too large to save.");
      const all = read();
      if (input.hash) { const dup = all.find((p) => p.hash === input.hash && p.deletedAt === undefined); if (dup) return full(dup); }
      if (all.filter((p) => p.deletedAt === undefined).length >= limit) throw new ProjectError("limit", limitMessage(limit));
      const t = now();
      const cur = input.curriculum ? normalizeCurriculum(input.curriculum, input.code) : null;
      const p: Stored = {
        id: newId(), title: clampTitle(input.title) || deriveTitle(input.prompt, input.code), prompt: clampPrompt(input.prompt), language: input.language ?? "html", code: input.code,
        currentVersion: 1, versions: [{ version: 1, code: input.code, note: (input.note ?? "").slice(0, 300), createdAt: t }],
        curriculum: cur && cur.ok ? cur.curriculum : null, progress: input.progress ?? {}, isPublic: false, shareSlug: null, hasCurriculum: !!(cur && cur.ok),
        hash: input.hash ?? null, createdAt: Math.min(input.createdAt ?? t, t), updatedAt: t,
      };
      write([p, ...all]);
      return full(p);
    },
    async saveVersion(id, code, note, baseVersion) {
      if (codeTooBig(code)) throw new ProjectError("invalid", "This app is too large to save.");
      const cur = find(id);
      if (!cur || cur.deletedAt !== undefined) throw new ProjectError("not_found", "That project no longer exists.");
      if (baseVersion !== null && baseVersion !== cur.currentVersion) throw new ProjectError("conflict", "This project changed somewhere else.");
      const n = cur.currentVersion + 1;
      return full(mutate(id, (p) => ({ ...p, code, currentVersion: n, updatedAt: now(), versions: [...p.versions, { version: n, code, note: note.slice(0, 300), createdAt: now() }].slice(-MAX_VERSIONS) })));
    },
    async rename(id, title) { const t = clampTitle(title); if (!t) throw new ProjectError("invalid", "A project needs a name."); mutate(id, (p) => ({ ...p, title: t, updatedAt: now() })); },
    async duplicate(id) {
      const p = find(id);
      if (!p || p.deletedAt !== undefined) throw new ProjectError("not_found", "That project no longer exists.");
      return repo.create({ title: clampTitle(`Copy of ${p.title}`), prompt: p.prompt, language: p.language, code: p.code, note: `Copy of ${p.title} (v${p.currentVersion})` });
    },
    async remove(id) { mutate(id, (p) => ({ ...p, deletedAt: now() })); },
    async restore(id) {
      if (live().length >= limit) throw new ProjectError("limit", limitMessage(limit));   // Undo cannot sneak past the free-plan limit
      mutate(id, (p) => { const { deletedAt: _d, ...rest } = p; void _d; return rest; });
    },
    async purge(olderThanMs) { const t = now(); write(read().filter((p) => p.deletedAt === undefined || t - p.deletedAt < olderThanMs)); },
    async setSharing() { throw new ProjectError("invalid", "Sign in to share a project with a link."); },
    async setCurriculum(id, curriculum: AppCurriculum | null) { mutate(id, (p) => ({ ...p, curriculum, progress: curriculum ? p.progress : {}, hasCurriculum: !!curriculum })); },
    async setLessonProgress(id, lessonId, patch) {
      if (!find(id)) return null;
      const next = mutate(id, (p) => ({ ...p, progress: mergeLessonProgress(p.progress, { [lessonId]: { done: patch.done ?? p.progress[lessonId]?.done ?? false, ...(patch.score ? { score: patch.score } : {}) } }) }));
      return full(next);
    },
  };
  return repo;
}
