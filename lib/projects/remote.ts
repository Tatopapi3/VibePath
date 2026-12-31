// The account-backed ProjectRepo (full build, signed in). Everything goes through RLS: a learner can only ever see their own rows.
// Creating and saving versions use the vp_create_project / vp_save_version functions so a project and its history change atomically.
import type { SupabaseClient } from "@supabase/supabase-js";
import { mergeLessonProgress } from "@/lib/sync/merge";
import type { AppCurriculum, LessonProgress } from "@/lib/appcurriculum/types";
import { normalizeCurriculum } from "@/lib/appcurriculum/validate";
import { clampPrompt, clampTitle, codeTooBig, deriveTitle } from "./logic";
import { FREE_PROJECT_LIMIT, limitMessage } from "./limits";
import { MAX_VERSIONS, ProjectError, type NewProject, type Project, type ProjectLang, type ProjectRepo, type ProjectSummary } from "./types";

type Row = {
  id: string; title: string; prompt: string; language: string; code?: string; current_version: number; curriculum?: unknown; progress?: unknown;
  content_hash: string | null; is_public: boolean; share_slug: string | null; created_at: string; updated_at: string;
};

const SUMMARY_COLS = "id,title,prompt,language,current_version,is_public,share_slug,content_hash,created_at,updated_at,has_curriculum:curriculum->title";
const FULL_COLS = "id,title,prompt,language,code,current_version,curriculum,progress,content_hash,is_public,share_slug,created_at,updated_at";
const LANGS: ProjectLang[] = ["html", "javascript", "python"];
const ms = (iso: string) => { const t = Date.parse(iso); return Number.isFinite(t) ? t : 0; };

function toError(e: unknown): ProjectError {
  if (e instanceof ProjectError) return e;
  const x = (e ?? {}) as { message?: string; code?: string; details?: string };
  const text = `${x.message ?? ""} ${x.details ?? ""}`;
  if (x.code === "40001" || /version_conflict/.test(text)) return new ProjectError("conflict", "This project changed on another device.");
  if (x.code === "P0002" || /project_not_found|PGRST116/.test(text) || x.code === "PGRST116") return new ProjectError("not_found", "That project no longer exists.");
  if (/project_limit/.test(text)) return new ProjectError("limit", limitMessage());
  if (/Failed to fetch|NetworkError|network|fetch failed|Load failed/i.test(text)) return new ProjectError("offline", "You appear to be offline. Your app is still here; we will save it when you are back online.");
  if (x.code === "23514") return new ProjectError("invalid", "That doesn't fit the allowed size or format.");
  return new ProjectError("unknown", x.message || "Something went wrong saving your project.");
}

function summaryOf(r: Row): ProjectSummary {
  return {
    id: r.id, title: r.title, prompt: r.prompt, language: LANGS.includes(r.language as ProjectLang) ? (r.language as ProjectLang) : "html",
    currentVersion: r.current_version, isPublic: r.is_public, shareSlug: r.share_slug, hasCurriculum: !!r.curriculum || !!(r as { has_curriculum?: unknown }).has_curriculum,
    hash: r.content_hash, createdAt: ms(r.created_at), updatedAt: ms(r.updated_at),
  };
}

function cleanProgress(raw: unknown): Record<string, LessonProgress> {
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

function projectOf(r: Row, versions: Project["versions"]): Project {
  const code = r.code ?? "";
  const cur = r.curriculum ? normalizeCurriculum(r.curriculum, code) : null;
  const curriculum = cur && cur.ok ? cur.curriculum : null;
  return { ...summaryOf(r), hasCurriculum: !!curriculum, code, versions, curriculum, progress: cleanProgress(r.progress) };
}

export function createRemoteRepo(supabase: SupabaseClient): ProjectRepo {
  async function loadVersions(id: string): Promise<Project["versions"]> {
    const { data, error } = await supabase.from("project_versions").select("version,code,note,created_at").eq("project_id", id).order("version", { ascending: false }).limit(MAX_VERSIONS);
    if (error) throw toError(error);
    return ((data ?? []) as { version: number; code: string; note: string | null; created_at: string }[]).reverse().map((v) => ({ version: v.version, code: v.code, note: v.note ?? "", createdAt: ms(v.created_at) }));
  }
  async function getFull(id: string): Promise<Project | null> {
    const [{ data, error }, versions] = await Promise.all([supabase.from("projects").select(FULL_COLS).eq("id", id).is("deleted_at", null).maybeSingle(), loadVersions(id)]);
    if (error) throw toError(error);
    return data ? projectOf(data as unknown as Row, versions) : null;
  }
  async function update(id: string, patch: Record<string, unknown>) {
    const { data, error } = await supabase.from("projects").update(patch).eq("id", id).select("id").maybeSingle();
    if (error) throw toError(error);
    if (!data) throw new ProjectError("not_found", "That project no longer exists.");
  }

  const repo: ProjectRepo = {
    kind: "account",
    limit: FREE_PROJECT_LIMIT,
    async list() {
      const { data, error } = await supabase.from("projects").select(SUMMARY_COLS).is("deleted_at", null).order("updated_at", { ascending: false }).limit(200);
      if (error) throw toError(error);
      return ((data ?? []) as unknown as Row[]).map(summaryOf);
    },
    get: (id) => getFull(id).catch((e) => { throw toError(e); }),
    async create(input: NewProject) {
      if (codeTooBig(input.code)) throw new ProjectError("invalid", "This app is too large to save.");
      const cur = input.curriculum ? normalizeCurriculum(input.curriculum, input.code) : null;
      const { data, error } = await supabase.rpc("vp_create_project", {
        p_title: clampTitle(input.title) || deriveTitle(input.prompt, input.code), p_prompt: clampPrompt(input.prompt), p_language: input.language ?? "html", p_code: input.code,
        p_note: input.note ?? "", p_hash: input.hash ?? null, p_curriculum: cur && cur.ok ? cur.curriculum : null, p_progress: input.progress ?? {},
        p_created_at: input.createdAt ? new Date(input.createdAt).toISOString() : null,
      });
      if (error) throw toError(error);
      const row = data as unknown as Row;
      return (await getFull(row.id)) ?? projectOf(row, []);
    },
    async saveVersion(id, code, note, baseVersion) {
      if (codeTooBig(code)) throw new ProjectError("invalid", "This app is too large to save.");
      const { data, error } = await supabase.rpc("vp_save_version", { p_project: id, p_base: baseVersion, p_code: code, p_note: note.slice(0, 300) });
      if (error) throw toError(error);
      const row = data as unknown as Row;
      return (await getFull(row.id)) ?? projectOf(row, []);
    },
    async rename(id, title) { const t = clampTitle(title); if (!t) throw new ProjectError("invalid", "A project needs a name."); await update(id, { title: t }); },
    async duplicate(id) {
      const p = await getFull(id);
      if (!p) throw new ProjectError("not_found", "That project no longer exists.");
      return repo.create({ title: clampTitle(`Copy of ${p.title}`), prompt: p.prompt, language: p.language, code: p.code, note: `Copy of ${p.title} (v${p.currentVersion})` });
    },
    async remove(id) { await update(id, { deleted_at: new Date().toISOString() }); },
    async restore(id) {
      const { data, error } = await supabase.from("projects").update({ deleted_at: null }).eq("id", id).select("id").maybeSingle();
      if (error) throw toError(error);
      if (!data) throw new ProjectError("not_found", "That project can no longer be restored.");
    },
    async purge(olderThanMs) {
      const { error } = await supabase.from("projects").delete().lt("deleted_at", new Date(Date.now() - olderThanMs).toISOString());
      if (error) throw toError(error);
    },
    async setSharing(id, on) {
      const { data, error } = await supabase.from("projects").update({ is_public: on }).eq("id", id).select(SUMMARY_COLS).maybeSingle();
      if (error) throw toError(error);
      if (!data) throw new ProjectError("not_found", "That project no longer exists.");
      return summaryOf(data as unknown as Row);
    },
    async setCurriculum(id, curriculum: AppCurriculum | null) {
      await update(id, curriculum ? { curriculum } : { curriculum: null, progress: {} });
    },
    async setLessonProgress(id, lessonId, patch) {
      const p = await getFull(id);
      if (!p) return null;
      const progress = mergeLessonProgress(p.progress, { [lessonId]: { done: patch.done ?? p.progress[lessonId]?.done ?? false, ...(patch.score ? { score: patch.score } : {}) } });
      await update(id, { progress });
      return { ...p, progress };
    },
  };
  return repo;
}

/** The public share page: one project by slug, only while its owner has sharing on. Works with the anonymous key. */
export async function fetchSharedProject(supabase: SupabaseClient, slug: string): Promise<{ title: string; prompt: string; language: string; code: string; updatedAt: number } | null> {
  if (!/^[a-z0-9]{16,40}$/.test(slug)) return null;
  const { data, error } = await supabase.rpc("vp_get_shared_project", { p_slug: slug });
  if (error) throw toError(error);
  const row = (Array.isArray(data) ? data[0] : data) as { title: string; prompt: string; language: string; code: string; updated_at: string } | null | undefined;
  return row ? { title: row.title, prompt: row.prompt, language: row.language, code: row.code, updatedAt: ms(row.updated_at) } : null;
}
