// Prove-it data kept in this browser: generated sets (so a lesson is written once per device) and which lessons are proven.
import type { ProveRecord, ProveRecords, ProveSet } from "./types";

const SETS = "vp-proveit-sets-v1";
const DONE = "vp-proveit-v1";
const MAX_SETS = 40;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const v = JSON.parse(raw);
    return v && typeof v === "object" ? (v as T) : fallback;
  } catch { return fallback; }
}
function write(key: string, value: unknown): void {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full or blocked: the check still works, it just is not cached */ }
}

export function loadSet(lessonId: string, hash: string): ProveSet | null {
  const all = read<Record<string, ProveSet>>(SETS, {});
  const s = all[lessonId];
  return s && s.hash === hash && Array.isArray(s.mc) && Array.isArray(s.code) ? s : null;
}

export function saveSet(set: ProveSet): void {
  const all = read<Record<string, ProveSet>>(SETS, {});
  delete all[set.lessonId];
  all[set.lessonId] = set; // newest last
  const keys = Object.keys(all);
  for (const k of keys.slice(0, Math.max(0, keys.length - MAX_SETS))) delete all[k];
  write(SETS, all);
}

export const getRecords = (): ProveRecords => read<ProveRecords>(DONE, {});

export function recordProven(lessonId: string, rec: Omit<ProveRecord, "at">): void {
  const all = getRecords();
  const prev = all[lessonId];
  all[lessonId] = { ...rec, stars: prev && prev.stars > rec.stars ? prev.stars : rec.stars, at: Date.now() };
  write(DONE, all);
}

export const isProven = (lessonId: string): boolean => !!getRecords()[lessonId];
