"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { forgetViewed } from "./recent";
import { ProjectError, type ProjectRepo, type ProjectSummary } from "./types";

const PURGE_AFTER_MS = 60 * 60 * 1000;   // a deleted project can be undone for a while, then is removed for good
const cacheKey = (repo: ProjectRepo, uid: string | null) => `vp-projects-cache:${repo.kind}:${uid ?? "guest"}`;

export type Toast = { id: number; text: string; undo?: () => void };

/** The learner's project list plus everything you can do to it, with toasts and undo. Works offline from the last list it saw. */
export function useProjectList(repo: ProjectRepo, userId: string | null) {
  const [items, setItems] = useState<ProjectSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [stale, setStale] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextToast = useRef(1);

  const toast = useCallback((text: string, undo?: () => void) => {
    const id = nextToast.current++;
    setToasts((t) => [...t.slice(-2), { id, text, undo }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), undo ? 9000 : 4000);
  }, []);
  const dismissToast = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const load = useCallback(async () => {
    setError(null);
    try {
      await repo.purge(PURGE_AFTER_MS).catch(() => {});
      const list = await repo.list();
      setItems(list); setStale(false);
      try { localStorage.setItem(cacheKey(repo, userId), JSON.stringify(list.map((p) => ({ ...p, code: undefined })))); } catch { /* cache is optional */ }
    } catch (e) {
      let cached: ProjectSummary[] | null = null;
      try { const raw = localStorage.getItem(cacheKey(repo, userId)); cached = raw ? (JSON.parse(raw) as ProjectSummary[]) : null; } catch { /* ignore */ }
      if (cached) { setItems(cached); setStale(true); } else setItems([]);
      setError(e instanceof ProjectError && e.code === "offline" ? "You are offline. Showing the last list we saw." : e instanceof Error ? e.message : "Couldn't load your projects.");
    }
  }, [repo, userId]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => { const on = () => void load(); window.addEventListener("online", on); return () => window.removeEventListener("online", on); }, [load]);

  const patch = useCallback((id: string, p: Partial<ProjectSummary>) => setItems((l) => l && l.map((x) => (x.id === id ? { ...x, ...p } : x))), []);

  const rename = useCallback(async (p: ProjectSummary, title: string) => { await repo.rename(p.id, title); patch(p.id, { title, updatedAt: Date.now() }); }, [repo, patch]);

  /** Returns "limit" when the free plan's cap blocked the copy, so the caller can show the friendly dialog. */
  const duplicate = useCallback(async (p: ProjectSummary): Promise<"ok" | "limit" | "error"> => {
    try {
      const c = await repo.duplicate(p.id);
      setItems((l) => [{ ...p, id: c.id, title: c.title, currentVersion: 1, isPublic: false, shareSlug: c.shareSlug, hasCurriculum: false, hash: null, createdAt: c.createdAt, updatedAt: c.updatedAt, code: undefined }, ...(l ?? [])]);
      toast(`Copied as “${c.title}”.`);
      return "ok";
    } catch (e) {
      if (e instanceof ProjectError && e.code === "limit") return "limit";
      toast(e instanceof Error ? e.message : "Couldn't copy that project.");
      return "error";
    }
  }, [repo, toast]);

  const remove = useCallback(async (p: ProjectSummary, opts: { undoable?: boolean } = {}): Promise<boolean> => {
    try {
      await repo.remove(p.id);
      forgetViewed(p.id);
      setItems((l) => l && l.filter((x) => x.id !== p.id));
      toast(`Deleted “${p.title}”.`, opts.undoable === false ? undefined : () => { void repo.restore(p.id).then(() => load(), (e) => toast(e instanceof Error ? e.message : "Couldn't undo.")); });
      return true;
    } catch (e) { toast(e instanceof Error ? e.message : "Couldn't delete that project."); return false; }
  }, [repo, toast, load]);

  return { items, error, stale, load, patch, rename, duplicate, remove, toasts, toast, dismissToast };
}
