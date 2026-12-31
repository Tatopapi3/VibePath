// Saving one version when another device may have saved first. The database refuses a save whose base version is stale
// (`version_conflict`), so instead of overwriting we fetch the project as it is now and put the learner's version on top of it.
// Bounded on purpose: if devices keep beating us to it, we stop with a clear error instead of looping or sitting on "Saving…".
import { ProjectError, type Project, type ProjectRepo } from "./types";

export const MAX_CONFLICT_ATTEMPTS = 3;

export interface SavedOnTop {
  project: Project;
  /** true when another device had saved in the meantime (so the builder's copy of the history is out of date) */
  conflicted: boolean;
}

export async function saveVersionOnTop(
  repo: Pick<ProjectRepo, "saveVersion" | "get">,
  id: string,
  code: string,
  note: string,
  baseVersion: number | null,
  maxAttempts = MAX_CONFLICT_ATTEMPTS,
): Promise<SavedOnTop> {
  let base = baseVersion;
  let conflicted = false;
  for (let attempt = 1; ; attempt++) {
    try {
      return { project: await repo.saveVersion(id, code, note, base), conflicted };
    } catch (e) {
      if (!(e instanceof ProjectError) || e.code !== "conflict") throw e;
      if (attempt >= maxAttempts) throw new ProjectError("conflict", "This project keeps changing on another device. Your app is safe here; press Retry to save it on top.");
      conflicted = true;
      const theirs = await repo.get(id);
      if (!theirs) throw new ProjectError("not_found", "This project was deleted on another device. Use Save to keep a new copy.");
      base = theirs.currentVersion;
    }
  }
}
