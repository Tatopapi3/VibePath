// "My apps" (personal curricula) resolve from the account copy in the full build when signed in, and from this browser
// otherwise (guests, and the whole demo, exactly as before).
import { createClient } from "@/lib/supabase/client";
import { isFull } from "@/lib/mode";
import { createRecord, deleteRecord, doneCount, getRecord, loadRecords, updateProgress } from "@/lib/appcurriculum/storage";
import type { AppCurriculum, AppCurriculumRecord, LessonProgress } from "@/lib/appcurriculum/types";
import { createRemoteRepo } from "./remote";
import type { Project, ProjectRepo } from "./types";

export { doneCount };

/** The account's repo when a learner is signed in (full build only), else null. */
export async function accountRepo(): Promise<ProjectRepo | null> {
  if (!isFull()) return null;
  try {
    const supabase = createClient();
    const { data } = await supabase.auth.getSession();
    return data.session ? createRemoteRepo(supabase) : null;
  } catch { return null; }
}

export function recordOf(p: Project): AppCurriculumRecord | null {
  return p.curriculum ? { id: p.id, createdAt: p.createdAt, prompt: p.prompt, code: p.code, curriculum: p.curriculum, progress: p.progress } : null;
}

export async function listCurricula(): Promise<AppCurriculumRecord[]> {
  const repo = await accountRepo();
  if (!repo) return loadRecords();
  const withLessons = (await repo.list()).filter((s) => s.hasCurriculum);
  const full = await Promise.all(withLessons.map((s) => repo.get(s.id).catch(() => null)));
  return full.map((p) => (p ? recordOf(p) : null)).filter((r): r is AppCurriculumRecord => !!r).sort((a, b) => b.createdAt - a.createdAt);
}

export async function getCurriculum(id: string): Promise<AppCurriculumRecord | null> {
  const repo = await accountRepo();
  if (!repo) return getRecord(id);
  const p = await repo.get(id).catch(() => null);
  return p ? recordOf(p) : null;
}

export async function saveLessonProgress(id: string, lessonId: string, patch: Partial<LessonProgress>): Promise<AppCurriculumRecord | null> {
  const repo = await accountRepo();
  if (!repo) return updateProgress(id, lessonId, patch);
  const p = await repo.setLessonProgress(id, lessonId, patch);
  return p ? recordOf(p) : null;
}

export async function removeCurriculum(id: string): Promise<AppCurriculumRecord[]> {
  const repo = await accountRepo();
  if (!repo) return deleteRecord(id);
  await repo.setCurriculum(id, null); // the project itself stays in My Projects; only its lessons go
  return listCurricula();
}

/** Saves the lessons made from an app. Returns the id to open at /learn/my-app/<id>. */
export async function addCurriculum(prompt: string, code: string, curriculum: AppCurriculum, projectId?: string | null): Promise<string> {
  const repo = await accountRepo();
  if (!repo) return createRecord(prompt, code, curriculum).id;
  if (projectId) {
    try { await repo.setCurriculum(projectId, curriculum); return projectId; } catch { /* the project may have been deleted: fall through and save it again */ }
  }
  const made = await repo.create({ title: curriculum.title, prompt, code, note: "Built a personal curriculum", curriculum });
  return made.id;
}

