"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import ProjectCard from "@/components/projects/ProjectCard";
import ShareDialog from "@/components/projects/ShareDialog";
import { searchProjects, sortProjects, type SortKey } from "@/lib/projects/logic";
import { ProjectError, type ProjectRepo, type ProjectSummary } from "@/lib/projects/types";

const PURGE_AFTER_MS = 60 * 60 * 1000;   // a deleted project can be undone for a while, then is removed for good
const cacheKey = (repo: ProjectRepo, uid: string | null) => `vp-projects-cache:${repo.kind}:${uid ?? "guest"}`;

const nowMs = () => Date.now();
type Toast = { id: number; text: string; undo?: () => void };

/** The library: search, sort, open, rename, copy, share, delete with undo. Works offline from the last list it saw. */
export default function ProjectsView({ repo, userId }: { repo: ProjectRepo; userId: string | null }) {
  const [items, setItems] = useState<ProjectSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [stale, setStale] = useState(false);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<SortKey>("updated");
  const [sharing, setSharing] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextToast = useRef(1);

  const toast = useCallback((text: string, undo?: () => void) => {
    const id = nextToast.current++;
    setToasts((t) => [...t.slice(-2), { id, text, undo }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), undo ? 9000 : 4000);
  }, []);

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

  const shown = useMemo(() => (items ? sortProjects(searchProjects(items, q), sort) : null), [items, q, sort]);
  const patch = (id: string, p: Partial<ProjectSummary>) => setItems((l) => l && l.map((x) => (x.id === id ? { ...x, ...p } : x)));

  async function rename(p: ProjectSummary, title: string) { await repo.rename(p.id, title); patch(p.id, { title, updatedAt: nowMs() }); }
  async function duplicate(p: ProjectSummary) {
    try { const c = await repo.duplicate(p.id); setItems((l) => [{ ...p, id: c.id, title: c.title, currentVersion: 1, isPublic: false, shareSlug: c.shareSlug, hasCurriculum: false, hash: null, createdAt: c.createdAt, updatedAt: c.updatedAt, code: undefined }, ...(l ?? [])]); toast(`Copied as “${c.title}”.`); }
    catch (e) { toast(e instanceof Error ? e.message : "Couldn't copy that project."); }
  }
  async function remove(p: ProjectSummary) {
    try {
      await repo.remove(p.id);
      setItems((l) => l && l.filter((x) => x.id !== p.id));
      toast(`Deleted “${p.title}”.`, () => { void repo.restore(p.id).then(() => load(), (e) => toast(e instanceof Error ? e.message : "Couldn't undo.")); });
    } catch (e) { toast(e instanceof Error ? e.message : "Couldn't delete that project."); }
  }

  const sharingProject = items?.find((p) => p.id === sharing) ?? null;
  const field = "rounded-xl border border-black/10 dark:border-white/15 bg-white dark:bg-gray-900 px-3 py-2 text-sm text-gray-900 dark:text-white";

  return (
    <div>
      {repo.kind === "local" && (
        <div role="note" className="mb-5 rounded-2xl border border-violet-500/30 bg-violet-500/10 p-4 text-sm text-gray-800 dark:text-gray-200 flex flex-wrap items-center gap-3">
          <span className="flex-1 min-w-[16rem]">These projects live only in this browser. Sign in and we will offer to move them to your account so they follow you to every device.</span>
          <Link href="/login?next=/projects" className="rounded-xl bg-violet-600 px-4 py-2 text-xs font-bold text-white hover:bg-violet-500">Sign in</Link>
        </div>
      )}
      {error && (
        <div role="alert" className="mb-5 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-sm text-amber-900 dark:text-amber-100 flex items-center gap-3">
          <span className="flex-1">{error}</span>
          <button onClick={() => void load()} className="font-bold underline">Try again</button>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div data-guide="projects-search" className="flex flex-1 min-w-[16rem] items-center gap-3">
          <label htmlFor="proj-q" className="sr-only">Search projects</label>
          <input id="proj-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or idea" className={`${field} flex-1 min-w-0`} />
          <label htmlFor="proj-sort" className="sr-only">Sort by</label>
          <select id="proj-sort" value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className={field}>
            <option value="updated">Last edited</option><option value="created">Newest</option><option value="title">Name</option>
          </select>
        </div>
        <Link data-guide="projects-new" href="/build" className="px-4 py-2 rounded-xl text-sm font-black text-white bg-gradient-to-r from-violet-600 to-fuchsia-600">+ New app</Link>
      </div>

      <div data-guide="projects-list" className="mt-6">
        {shown === null && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4" role="status" aria-label="Loading your projects">
            {[0, 1, 2].map((i) => <div key={i} className="h-72 rounded-2xl bg-black/5 dark:bg-white/5 animate-pulse" />)}
          </div>
        )}
        {shown && items && items.length === 0 && !error && (
          <div className="rounded-3xl border border-dashed border-black/15 dark:border-white/15 p-10 text-center">
            <div className="text-4xl" aria-hidden>📁</div>
            <h2 className="mt-2 text-lg font-black text-gray-900 dark:text-white">No projects yet</h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400 max-w-sm mx-auto">Build an app and it will be saved here automatically, with every version.</p>
            <Link href="/build" className="inline-block mt-4 px-5 py-2.5 rounded-xl text-sm font-black text-white bg-gradient-to-r from-violet-600 to-fuchsia-600">Build your first app →</Link>
          </div>
        )}
        {shown && items && items.length > 0 && shown.length === 0 && (
          <p className="text-sm text-gray-500 dark:text-gray-400 py-10 text-center">Nothing matches “{q}”. <button onClick={() => setQ("")} className="font-bold text-violet-600 dark:text-violet-300 underline">Clear search</button></p>
        )}
        {shown && shown.length > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {shown.map((p, i) => {
              const card = <ProjectCard p={p} repo={repo} onRename={(t) => rename(p, t)} onDuplicate={() => void duplicate(p)} onDelete={() => void remove(p)} onShare={() => setSharing(p.id)} />;
              return i === 0 ? <div key={p.id} data-guide="projects-card">{card}</div> : <div key={p.id}>{card}</div>;
            })}
          </div>
        )}
        {stale && <p className="mt-4 text-xs text-gray-500">This list may be out of date until you are back online.</p>}
      </div>

      {sharingProject && <ShareDialog project={sharingProject} repo={repo} onClose={() => setSharing(null)} onChanged={(s) => patch(s.id, { isPublic: s.isPublic, shareSlug: s.shareSlug })} />}

      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[95] flex flex-col gap-2 items-center" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} role="status" className="flex items-center gap-3 rounded-xl bg-gray-900 text-white dark:bg-white dark:text-gray-900 px-4 py-2.5 text-sm shadow-xl">
            <span>{t.text}</span>
            {t.undo && <button onClick={() => { t.undo?.(); setToasts((x) => x.filter((y) => y.id !== t.id)); }} className="font-black underline">Undo</button>}
          </div>
        ))}
      </div>
    </div>
  );
}
