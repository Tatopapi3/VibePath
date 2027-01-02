// Named scratchpads saved in this browser. They are separate from My Projects (the builder's apps) and capped at 20.
import type { Files, SandboxLang } from "./types";

export const PADS_KEY = "vp-sandbox-v1";
export const MAX_PADS = 20;
export const MAX_NAME = 40;
export const MAX_PAD_CHARS = 60000;

export interface Pad { id: string; name: string; lang: SandboxLang; files: Files; updatedAt: number }

interface Store { getItem(k: string): string | null; setItem(k: string, v: string): void }

const isLang = (x: unknown): x is SandboxLang => x === "web" || x === "python" || x === "sql";

export function cleanPads(raw: unknown): Pad[] {
  if (!Array.isArray(raw)) return [];
  const out: Pad[] = [];
  for (const p of raw) {
    if (!p || typeof p !== "object") continue;
    const o = p as Record<string, unknown>;
    if (typeof o.id !== "string" || typeof o.name !== "string" || !isLang(o.lang) || !o.files || typeof o.files !== "object") continue;
    const files: Files = {};
    for (const k of ["html", "css", "js", "code"] as const) { const v = (o.files as Record<string, unknown>)[k]; if (typeof v === "string") files[k] = v.slice(0, MAX_PAD_CHARS); }
    out.push({ id: o.id, name: o.name.slice(0, MAX_NAME), lang: o.lang, files, updatedAt: typeof o.updatedAt === "number" ? o.updatedAt : 0 });
  }
  return out.slice(0, MAX_PADS);
}

export function loadPads(store: Store): Pad[] {
  try { return cleanPads(JSON.parse(store.getItem(PADS_KEY) || "[]")); } catch { return []; }
}

export function writePads(store: Store, pads: Pad[]): boolean {
  try { store.setItem(PADS_KEY, JSON.stringify(pads.slice(0, MAX_PADS))); return true; } catch { return false; }
}

export type SaveResult = { ok: true; pads: Pad[]; pad: Pad } | { ok: false; reason: "full" | "empty-name" | "too-big" };

/** Save under a name. The same name and tab updates that pad; a new name adds one (newest first) until the cap of 20. */
export function savePad(pads: Pad[], name: string, lang: SandboxLang, files: Files, now = Date.now(), newId: () => string = () => Math.random().toString(36).slice(2, 10)): SaveResult {
  const clean = name.trim().slice(0, MAX_NAME);
  if (!clean) return { ok: false, reason: "empty-name" };
  if (Object.values(files).some((v) => (v ?? "").length > MAX_PAD_CHARS)) return { ok: false, reason: "too-big" };
  const i = pads.findIndex((p) => p.lang === lang && p.name.toLowerCase() === clean.toLowerCase());
  if (i >= 0) {
    const pad = { ...pads[i], name: clean, files: { ...files }, updatedAt: now };
    return { ok: true, pad, pads: [pad, ...pads.filter((_, j) => j !== i)] };
  }
  if (pads.length >= MAX_PADS) return { ok: false, reason: "full" };
  const pad: Pad = { id: newId(), name: clean, lang, files: { ...files }, updatedAt: now };
  return { ok: true, pad, pads: [pad, ...pads] };
}

export const deletePad = (pads: Pad[], id: string) => pads.filter((p) => p.id !== id);

/** The automatic draft for each tab, so closing the page never loses work. */
export const draftKey = (lang: SandboxLang) => `${PADS_KEY}:draft:${lang}`;
