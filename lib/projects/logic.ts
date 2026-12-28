// Pure helpers for My Projects: titles, search, sorting, the device-to-account import plan, and builder version mapping.
import type { AppVersion } from "@/lib/builder/versions";
import type { AppCurriculumRecord } from "@/lib/appcurriculum/types";
import { MAX_CODE, MAX_PROMPT, MAX_TITLE, type NewProject, type Project, type ProjectSummary } from "./types";

/** sha-256 (hex) of prompt + code. Same app, same hash, on any device. */
export async function hashProject(prompt: string, code: string): Promise<string> {
  const data = new TextEncoder().encode(`${prompt.trim()}\n${code}`);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

const clean = (s: string) => s.replace(/\s+/g, " ").trim();

/** A readable title: the page's own <title>, else the first sentence of the idea, else "Untitled app". */
export function deriveTitle(prompt: string, code: string): string {
  const t = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(code)?.[1];
  const fromCode = t ? clean(t.replace(/<[^>]*>/g, "")) : "";
  if (fromCode && !/^(document|untitled|app)$/i.test(fromCode)) return fromCode.slice(0, 60);
  const idea = clean(prompt.replace(/^Original idea:\s*/i, "").replace(/^Build an app that:\s*/i, ""));
  const first = idea.split(/(?<=[.!?])\s/)[0] ?? "";
  if (!first) return "Untitled app";
  const short = first.length > 60 ? first.slice(0, 57).trimEnd() + "…" : first.replace(/[.!?]+$/, "");
  return short.charAt(0).toUpperCase() + short.slice(1);
}

export const clampTitle = (title: string) => clean(title).slice(0, MAX_TITLE);
export const clampPrompt = (p: string) => p.slice(0, MAX_PROMPT);
export const codeTooBig = (code: string) => new TextEncoder().encode(code).length > MAX_CODE;

export type SortKey = "updated" | "created" | "title";

export function sortProjects<T extends ProjectSummary>(list: T[], by: SortKey): T[] {
  const copy = [...list];
  if (by === "title") return copy.sort((a, b) => a.title.localeCompare(b.title, undefined, { sensitivity: "base" }) || b.updatedAt - a.updatedAt);
  return copy.sort((a, b) => (by === "created" ? b.createdAt - a.createdAt : b.updatedAt - a.updatedAt));
}

/** Case-insensitive match on title and idea; every word must appear. */
export function searchProjects<T extends ProjectSummary>(list: T[], query: string): T[] {
  const words = clean(query).toLowerCase().split(" ").filter(Boolean);
  if (!words.length) return list;
  return list.filter((p) => { const hay = `${p.title} ${p.prompt}`.toLowerCase(); return words.every((w) => hay.includes(w)); });
}

/** "5 min ago" style label. `now` is injectable for tests. */
export function relativeTime(ts: number, now = Date.now()): string {
  const s = Math.max(0, Math.round((now - ts) / 1000));
  if (s < 45) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  if (d < 30) return `${d} day${d === 1 ? "" : "s"} ago`;
  return new Date(ts).toLocaleDateString();
}

/** Builder history <-> project versions. Labels are "v<number>", so both sides agree on numbering. */
export const versionsToBuilder = (p: Pick<Project, "versions">): AppVersion[] => p.versions.map((v) => ({ code: v.code, label: `v${v.version}`, note: v.note }));

// ---- device -> account import -------------------------------------------------------------------------------------------

/** What this browser holds that could go to the account: a project (with history) or an app with a personal curriculum. */
export interface DeviceProject extends NewProject {
  hash: string;
  /** versions after the first (oldest first), appended after creation so history survives the move; the last one is the current code */
  history?: { code: string; note: string }[];
}

export async function deviceProjectFromProject(p: Project): Promise<DeviceProject> {
  const [first, ...rest] = p.versions.length ? p.versions : [{ version: 1, code: p.code, note: "Imported from this device", createdAt: p.createdAt }];
  return {
    title: p.title, prompt: p.prompt, language: p.language, code: first.code, note: first.note, hash: await hashProject(p.prompt, p.code),
    curriculum: p.curriculum, progress: p.progress, createdAt: p.createdAt, history: rest.length ? rest.map((v) => ({ code: v.code, note: v.note })) : undefined,
  };
}

export async function deviceProjectFromRecord(r: AppCurriculumRecord): Promise<DeviceProject> {
  return {
    title: clampTitle(r.curriculum.title) || deriveTitle(r.prompt, r.code), prompt: clampPrompt(r.prompt), language: "html", code: r.code, note: "Imported from this device",
    hash: await hashProject(r.prompt, r.code), curriculum: r.curriculum, progress: r.progress, createdAt: r.createdAt,
  };
}

/**
 * What to create in the account: everything from the device whose hash the account does not already have.
 * Duplicates inside the device are collapsed (a project and its own curriculum record are the same app); the copy that carries
 * a curriculum and the copy that carries history are both kept, so nothing the learner made is lost. Existing account projects
 * are never touched, so an import can never overwrite something newer.
 */
export function planImport(device: DeviceProject[], accountHashes: Iterable<string | null>): DeviceProject[] {
  const have = new Set<string>();
  for (const h of accountHashes) if (h) have.add(h);
  const byHash = new Map<string, DeviceProject>();
  for (const d of device) {
    if (have.has(d.hash)) continue;
    const prev = byHash.get(d.hash);
    if (!prev) { byHash.set(d.hash, d); continue; }
    byHash.set(d.hash, {
      ...prev,
      curriculum: prev.curriculum ?? d.curriculum,
      progress: prev.curriculum ? prev.progress : d.progress ?? prev.progress,
      history: prev.history ?? d.history,
      createdAt: Math.min(prev.createdAt ?? Infinity, d.createdAt ?? Infinity) === Infinity ? undefined : Math.min(prev.createdAt ?? Infinity, d.createdAt ?? Infinity),
    });
  }
  return [...byHash.values()].sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0));
}
