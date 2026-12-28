// The app's version history while the user keeps asking for changes (v1, v2, ...), like Lovable's history:
// restoring an old version adds a NEW version on top, so nothing in the history is ever rewritten or lost.
export interface AppVersion {
  code: string;
  label: string;
  /** Why this version exists: the idea, the change request, or "Restored v2". */
  note: string;
}

export const MAX_VERSIONS = 20;

export const versionLabel = (n: number) => `v${n}`;

/** Adds version number `n` on top (keeping the newest MAX_VERSIONS; v1 is dropped only after more than 20 changes). */
export function addVersion(list: AppVersion[], code: string, note: string, n: number): AppVersion[] {
  const next = [...list, { code, label: versionLabel(n), note }];
  return next.length > MAX_VERSIONS ? next.slice(next.length - MAX_VERSIONS) : next;
}

/** Brings an old version back as the newest one. Returns null if it is already the newest or does not exist. */
export function restoreVersion(list: AppVersion[], label: string, n: number): AppVersion[] | null {
  const idx = list.findIndex((v) => v.label === label);
  if (idx < 0 || idx === list.length - 1) return null;
  return addVersion(list, list[idx].code, `Restored ${label}`, n);
}

/** "Undo" = restore the version just before the newest one. */
export function undoTarget(list: AppVersion[]): AppVersion | null {
  return list.length >= 2 ? list[list.length - 2] : null;
}
