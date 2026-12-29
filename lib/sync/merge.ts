// Pure merge rules for syncing what lives in localStorage with what is saved to an account.
// Every rule is a merge (never "last write wins"), so signing in on a second device or importing guest progress
// can only add to what a learner has done, never wipe it. All inputs are untrusted (remote JSON can be anything).
import type { AppCurriculumRecord, LessonProgress } from "@/lib/appcurriculum/types";
import { MAX_RECORDS, parseRecords } from "@/lib/appcurriculum/storage";

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const nat = (v: unknown, max = 1e9): number => (typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(0, Math.floor(v))) : 0);
const strList = (v: unknown, cap = 5000): string[] => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === "string" && x.length > 0 && x.length < 200))].slice(0, cap) : []);
const numMap = (v: unknown, max: number, cap = 5000): Record<string, number> => {
  const out: Record<string, number> = {};
  if (!isObj(v)) return out;
  for (const [k, n] of Object.entries(v).slice(0, cap)) if (k.length < 200) out[k] = nat(n, max);
  return out;
};
const maxMaps = (a: Record<string, number>, b: Record<string, number>) => {
  const out = { ...a };
  for (const [k, n] of Object.entries(b)) out[k] = Math.max(out[k] ?? 0, n);
  return out;
};
const union = (a: string[], b: string[]) => [...new Set([...a, ...b])];

// ---- Code Quest (vp-play-v1) ----
export interface PlayDoc { stars: Record<string, number>; xp: number; streak: number; lastDay: string; labDone: string[]; chests: Record<string, number>; skipBasics: boolean }
export const EMPTY_PLAY: PlayDoc = { stars: {}, xp: 0, streak: 0, lastDay: "", labDone: [], chests: {}, skipBasics: false };

export function sanitizePlay(raw: unknown): PlayDoc {
  if (!isObj(raw)) return { ...EMPTY_PLAY };
  const day = typeof raw.lastDay === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw.lastDay) ? raw.lastDay : "";
  return { stars: numMap(raw.stars, 3), xp: nat(raw.xp), streak: nat(raw.streak, 100000), lastDay: day, labDone: strList(raw.labDone), chests: numMap(raw.chests, 3), skipBasics: raw.skipBasics === true };
}

export function mergePlay(a: PlayDoc, b: PlayDoc): PlayDoc {
  // streak belongs with the most recent activity day; on a tie the longer one wins
  const aNewer = a.lastDay > b.lastDay;
  const same = a.lastDay === b.lastDay;
  return {
    stars: maxMaps(a.stars, b.stars),
    chests: maxMaps(a.chests, b.chests),
    xp: Math.max(a.xp, b.xp),
    streak: same ? Math.max(a.streak, b.streak) : aNewer ? a.streak : b.streak,
    lastDay: aNewer ? a.lastDay : b.lastDay,
    labDone: union(a.labDone, b.labDone),
    skipBasics: a.skipBasics || b.skipBasics,
  };
}

// ---- Cheat sheets (vp-cheats-v1) ----
export interface CheatsDoc { seen: Record<string, string[]>; walked: Record<string, boolean>; skipped: Record<string, boolean> }
export const EMPTY_CHEATS: CheatsDoc = { seen: {}, walked: {}, skipped: {} };
const boolMap = (v: unknown): Record<string, boolean> => {
  const out: Record<string, boolean> = {};
  if (isObj(v)) for (const [k, x] of Object.entries(v).slice(0, 200)) if (x === true && k.length < 100) out[k] = true;
  return out;
};

export function sanitizeCheats(raw: unknown): CheatsDoc {
  if (!isObj(raw)) return { seen: {}, walked: {}, skipped: {} };
  const seen: Record<string, string[]> = {};
  if (isObj(raw.seen)) for (const [k, v] of Object.entries(raw.seen).slice(0, 200)) if (k.length < 100) seen[k] = strList(v, 500);
  return { seen, walked: boolMap(raw.walked), skipped: boolMap(raw.skipped) };
}

export function mergeCheats(a: CheatsDoc, b: CheatsDoc): CheatsDoc {
  const seen: Record<string, string[]> = { ...a.seen };
  for (const [k, v] of Object.entries(b.seen)) seen[k] = union(seen[k] ?? [], v);
  return { seen, walked: { ...a.walked, ...b.walked }, skipped: { ...a.skipped, ...b.skipped } };
}

// ---- Roadmaps (vp-roadmap-v1) ----
// Union means a box ticked anywhere stays ticked; un-ticking on one device won't propagate (documented limitation).
export interface RoadmapDoc { done: string[] }
export const sanitizeRoadmap = (raw: unknown): RoadmapDoc => ({ done: isObj(raw) ? strList(raw.done) : [] });
export const mergeRoadmap = (a: RoadmapDoc, b: RoadmapDoc): RoadmapDoc => ({ done: union(a.done, b.done) });

// ---- Tutor walkthroughs already seen (vp-guide-seen:*) ----
export interface GuideSeenDoc { seen: Record<string, number> }
export const sanitizeGuideSeen = (raw: unknown): GuideSeenDoc => ({ seen: isObj(raw) ? numMap(raw.seen, 99, 500) : {} });
export const mergeGuideSeen = (a: GuideSeenDoc, b: GuideSeenDoc): GuideSeenDoc => ({ seen: maxMaps(a.seen, b.seen) });

// ---- Personal curricula built from "my apps" (vp-app-curricula-v1) ----
export interface AppsDoc { records: AppCurriculumRecord[] }
export const sanitizeApps = (raw: unknown): AppsDoc => ({ records: isObj(raw) && Array.isArray(raw.records) ? parseRecords(JSON.stringify(raw.records)) : [] });

export function mergeLessonProgress(a: Record<string, LessonProgress>, b: Record<string, LessonProgress>): Record<string, LessonProgress> {
  const out: Record<string, LessonProgress> = { ...a };
  for (const [id, p] of Object.entries(b)) {
    const q = out[id];
    if (!q) { out[id] = p; continue; }
    const score = [q.score, p.score].filter(Boolean).sort((x, y) => y!.correct / y!.total - x!.correct / x!.total)[0];
    out[id] = { done: q.done || p.done, ...(score ? { score } : {}) };
  }
  return out;
}

/** Same id on both sides: keep everything from the newer record's content, but merge lesson progress. Different ids: keep the newest few. */
export function mergeApps(a: AppsDoc, b: AppsDoc): AppsDoc {
  const byId = new Map<string, AppCurriculumRecord>();
  for (const r of [...a.records, ...b.records]) {
    const have = byId.get(r.id);
    if (!have) { byId.set(r.id, r); continue; }
    const [newer, older] = r.createdAt >= have.createdAt ? [r, have] : [have, r];
    byId.set(r.id, { ...newer, progress: mergeLessonProgress(older.progress, newer.progress) });
  }
  return { records: [...byId.values()].sort((x, y) => y.createdAt - x.createdAt).slice(0, MAX_RECORDS) };
}
