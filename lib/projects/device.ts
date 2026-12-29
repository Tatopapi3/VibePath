// Moving what this browser holds into the account. Nothing is deleted from the device, and nothing already in the account is overwritten.
import { parseRecords } from "@/lib/appcurriculum/storage";
import { APPS_KEY, type LocalIO } from "@/lib/sync/specs";
import { createLocalRepo } from "./local";
import { deviceProjectFromProject, deviceProjectFromRecord, planImport, type DeviceProject } from "./logic";
import { ProjectError, type ProjectRepo } from "./types";

/** Local projects plus built apps that already have a personal curriculum, as one list (same app = one entry). */
export async function collectDeviceProjects(io: LocalIO): Promise<DeviceProject[]> {
  const local = createLocalRepo(io);
  const projects = await Promise.all((await local.list()).map(async (s) => { const p = await local.get(s.id); return p ? deviceProjectFromProject(p) : null; }));
  const records = await Promise.all(parseRecords(io.get(APPS_KEY)).map(deviceProjectFromRecord));
  return [...projects.filter((p): p is DeviceProject => !!p), ...records];
}

export interface ImportResult { created: number; skipped: number; failed: number; limitReached: boolean }

/** Creates in the account everything it does not already have (by content hash). History comes along; the last version is the current code. */
export async function importDeviceProjects(account: ProjectRepo, device: DeviceProject[]): Promise<ImportResult> {
  const res: ImportResult = { created: 0, skipped: 0, failed: 0, limitReached: false };
  const existing = await account.list();
  const todo = planImport(device, existing.map((e) => e.hash));
  res.skipped = device.length - todo.length;
  for (const d of todo) {
    try {
      const made = await account.create(d);
      // Only a brand-new project gets its history appended; a project another device just imported is left as it is.
      if (d.history?.length && made.currentVersion === 1 && made.versions.length <= 1) {
        let base = made.currentVersion;
        for (const h of d.history) base = (await account.saveVersion(made.id, h.code, h.note, base)).currentVersion;
      }
      res.created += 1;
    } catch (e) {
      if (e instanceof ProjectError && e.code === "limit") { res.limitReached = true; res.failed += todo.length - res.created; break; }
      res.failed += 1;
    }
  }
  return res;
}

/** Number shown in the sign-in import step. */
export async function countDeviceProjects(io: LocalIO): Promise<number> {
  return (await collectDeviceProjects(io)).length;
}

export const projectsImportedKey = (userId: string) => `vp-projects-imported:${userId}`;
