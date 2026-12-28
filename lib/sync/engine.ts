// One sync round: fetch the account's saved state, merge it with this browser's, write back whatever changed on each side.
// Remote and local are injected so the whole thing is unit-tested without Supabase or a browser.
import { SPECS, type LocalIO, type SyncSpec } from "./specs";

export interface RemoteStore {
  fetchAll(): Promise<Record<string, unknown>>;
  upsert(rows: { key: string; value: unknown }[]): Promise<void>;
}

export interface SyncResult { pulled: string[]; pushed: string[] }

/** JSON with sorted keys, so two documents with the same content compare equal whatever order they were built in. */
export function stable(v: unknown): string {
  return JSON.stringify(v, (_k, x) => (x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) : x));
}
const same = (a: unknown, b: unknown) => stable(a) === stable(b);

export async function syncOnce(remote: RemoteStore, io: LocalIO, specs: SyncSpec[] = SPECS): Promise<SyncResult> {
  const rows = await remote.fetchAll();
  const pulled: string[] = [];
  const upserts: { key: string; value: unknown }[] = [];
  for (const spec of specs) {
    const local = spec.read(io);
    const have = Object.prototype.hasOwnProperty.call(rows, spec.key);
    const theirs = have ? spec.sanitize(rows[spec.key]) : spec.empty;
    const merged = spec.merge(local, theirs);
    if (!same(merged, local)) { spec.write(io, merged); pulled.push(spec.key); }
    // don't create empty rows for things the learner never touched
    if (!same(merged, theirs) && !(!have && same(merged, spec.empty))) upserts.push({ key: spec.key, value: merged });
  }
  if (upserts.length) await remote.upsert(upserts);
  return { pulled, pushed: upserts.map((u) => u.key) };
}

/** What would be imported from this browser (shown before the first sync of an account). */
export function summarizeLocal(io: LocalIO, specs: SyncSpec[] = SPECS): { label: string; count: number }[] {
  return specs.map((s) => ({ label: s.label, count: s.count(s.read(io)) })).filter((x) => x.count > 0);
}

/** Cheap fingerprint of everything that syncs, used to notice that something changed since the last round. */
export function fingerprint(io: LocalIO, specs: SyncSpec[] = SPECS): string {
  return stable(specs.map((s) => s.read(io)));
}
