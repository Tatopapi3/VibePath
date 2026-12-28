// "My apps": personal curricula live in this browser (same no-login model as the rest of VibePath).
import type { AppCurriculum, AppCurriculumRecord, LessonProgress } from "./types";
import { normalizeCurriculum } from "./validate";

const KEY = "vp-app-curricula-v1";
export const MAX_RECORDS = 5;

function cleanProgress(raw: unknown): Record<string, LessonProgress> {
  const out: Record<string, LessonProgress> = {};
  if (!raw || typeof raw !== "object") return out;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!v || typeof v !== "object") continue;
    const p = v as Record<string, unknown>;
    const s = p.score as Record<string, unknown> | undefined;
    const score = s && Number.isInteger(s.correct) && Number.isInteger(s.total) && (s.total as number) > 0 && (s.correct as number) >= 0 && (s.correct as number) <= (s.total as number)
      ? { correct: s.correct as number, total: s.total as number } : undefined;
    out[k] = { done: p.done === true, ...(score ? { score } : {}) };
  }
  return out;
}

/** Reads the stored list, ignoring anything corrupt instead of throwing. */
export function parseRecords(raw: string | null): AppCurriculumRecord[] {
  if (!raw) return [];
  let data: unknown;
  try { data = JSON.parse(raw); } catch { return []; }
  if (!Array.isArray(data)) return [];
  const out: AppCurriculumRecord[] = [];
  for (const r of data) {
    if (!r || typeof r !== "object") continue;
    const o = r as Record<string, unknown>;
    if (typeof o.id !== "string" || typeof o.code !== "string" || typeof o.prompt !== "string" || typeof o.createdAt !== "number") continue;
    const n = normalizeCurriculum(o.curriculum, o.code);
    if (!n.ok) continue;
    out.push({ id: o.id, createdAt: o.createdAt, prompt: o.prompt, code: o.code, curriculum: n.curriculum, progress: cleanProgress(o.progress) });
  }
  return out.sort((a, b) => b.createdAt - a.createdAt).slice(0, MAX_RECORDS);
}

/** Newest first, keeping only the latest few. */
export function addRecord(list: AppCurriculumRecord[], rec: AppCurriculumRecord): AppCurriculumRecord[] {
  return [rec, ...list.filter((r) => r.id !== rec.id)].sort((a, b) => b.createdAt - a.createdAt).slice(0, MAX_RECORDS);
}

export function withProgress(list: AppCurriculumRecord[], id: string, lessonId: string, patch: Partial<LessonProgress>): AppCurriculumRecord[] {
  return list.map((r) => (r.id !== id ? r : { ...r, progress: { ...r.progress, [lessonId]: { ...r.progress[lessonId], ...patch, done: patch.done ?? r.progress[lessonId]?.done ?? false } } }));
}

export const doneCount = (r: AppCurriculumRecord) => r.curriculum.lessons.filter((l) => r.progress[l.id]?.done).length;

export function loadRecords(): AppCurriculumRecord[] {
  try { return parseRecords(localStorage.getItem(KEY)); } catch { return []; }
}

function save(list: AppCurriculumRecord[]): boolean {
  let l = list;
  for (let i = 0; i < 3; i++) {
    try { localStorage.setItem(KEY, JSON.stringify(l)); return true; } catch { l = l.slice(0, Math.max(1, l.length - 1)); }
  }
  return false;
}

export function createRecord(prompt: string, code: string, curriculum: AppCurriculum): AppCurriculumRecord {
  const rec: AppCurriculumRecord = { id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`, createdAt: Date.now(), prompt: prompt.slice(0, 600), code, curriculum, progress: {} };
  save(addRecord(loadRecords(), rec));
  return rec;
}

export const getRecord = (id: string) => loadRecords().find((r) => r.id === id) ?? null;

export function updateProgress(id: string, lessonId: string, patch: Partial<LessonProgress>): AppCurriculumRecord | null {
  const next = withProgress(loadRecords(), id, lessonId, patch);
  save(next);
  return next.find((r) => r.id === id) ?? null;
}

export function deleteRecord(id: string): AppCurriculumRecord[] {
  const next = loadRecords().filter((r) => r.id !== id);
  save(next);
  return next;
}
