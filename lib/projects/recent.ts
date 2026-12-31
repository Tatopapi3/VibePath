// "Recently viewed": when each project was last opened, kept in this browser. Pure helpers plus a tiny storage wrapper.
import type { ProjectSummary } from "./types";

export const RECENT_KEY = "vp-recent-v1";
export type RecentMap = Record<string, number>;

export function parseRecent(raw: string | null): RecentMap {
  if (!raw) return {};
  try {
    const data = JSON.parse(raw) as unknown;
    if (!data || typeof data !== "object" || Array.isArray(data)) return {};
    const out: RecentMap = {};
    for (const [k, v] of Object.entries(data as Record<string, unknown>)) if (typeof v === "number" && Number.isFinite(v) && v > 0 && k.length <= 80) out[k] = v;
    return out;
  } catch { return {}; }
}

/** Marks a project as opened now. Keeps at most `keep` entries (newest first), so the record never grows without bound. */
export function touchRecent(map: RecentMap, id: string, at: number, keep = 50): RecentMap {
  const next: RecentMap = { ...map, [id]: at };
  const ids = Object.keys(next).sort((a, b) => next[b] - next[a]).slice(0, keep);
  return Object.fromEntries(ids.map((i) => [i, next[i]]));
}

/**
 * Projects in the order they were last opened, newest first. Projects never opened are left out (they appear under My projects),
 * and entries for projects that no longer exist are ignored.
 */
export function recentlyViewed<T extends ProjectSummary>(items: T[], map: RecentMap, limit = 12): T[] {
  return items.filter((p) => map[p.id] !== undefined).sort((a, b) => map[b.id] - map[a.id]).slice(0, limit);
}

export function loadRecent(): RecentMap { try { return parseRecent(localStorage.getItem(RECENT_KEY)); } catch { return {}; } }
export function markViewed(id: string, at = Date.now()) {
  try { localStorage.setItem(RECENT_KEY, JSON.stringify(touchRecent(loadRecent(), id, at))); } catch { /* optional */ }
}
export function forgetViewed(id: string) {
  try { const m = loadRecent(); delete m[id]; localStorage.setItem(RECENT_KEY, JSON.stringify(m)); } catch { /* optional */ }
}
