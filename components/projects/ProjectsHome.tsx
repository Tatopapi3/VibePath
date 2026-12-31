"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ProjectCard from "@/components/projects/ProjectCard";
import ShareDialog from "@/components/projects/ShareDialog";
import LimitDialog from "@/components/projects/LimitDialog";
import ToastHost from "@/components/projects/ToastHost";
import UsageMeter from "@/components/projects/UsageMeter";
import PromptBox, { type PromptBoxHandle, type StartMode } from "@/components/projects/PromptBox";
import { searchProjects, sortProjects, type SortKey } from "@/lib/projects/logic";
import { usageOf } from "@/lib/projects/limits";
import { loadRecent, markViewed, recentlyViewed, type RecentMap } from "@/lib/projects/recent";
import { TEMPLATES, buildHref, type Template } from "@/lib/projects/templates";
import { useProjectList } from "@/lib/projects/useProjectList";
import type { ProjectRepo, ProjectSummary } from "@/lib/projects/types";
import { isFull } from "@/lib/mode";

export type HomeTab = "mine" | "recent" | "templates";
const TABS: { key: HomeTab; label: string }[] = [{ key: "mine", label: "My projects" }, { key: "recent", label: "Recently viewed" }, { key: "templates", label: "Templates" }];
const SIDEBAR_RECENT = 5;
const PAGE = 6;

const TONE: Record<Template["category"], string> = {
  Productivity: "from-violet-500/20 to-sky-500/20", Learning: "from-amber-500/20 to-rose-500/20", Fun: "from-fuchsia-500/20 to-violet-500/20",
  Money: "from-emerald-500/20 to-teal-500/20", Showcase: "from-sky-500/20 to-indigo-500/20",
};

/**
 * The Builder's front door: say what you want to build, or pick up where you left off. Left rail, a prompt box, then
 * My projects / Recently viewed / Templates. Same screen in the demo (projects stay on this device) and the full build (in your account).
 */
export default function ProjectsHome({ repo, userId, name }: { repo: ProjectRepo; userId: string | null; name: string }) {
  const router = useRouter();
  const list = useProjectList(repo, userId);
  const { items } = list;
  const [tab, setTab] = useState<HomeTab>("mine");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<SortKey>("updated");
  const [recent, setRecent] = useState<RecentMap>({});
  const [showAll, setShowAll] = useState(false);
  const [moreSide, setMoreSide] = useState(false);
  const [sharing, setSharing] = useState<string | null>(null);
  const [limit, setLimit] = useState<{ context: "start" | "copy"; next?: string } | null>(null);
  const prompt = useRef<PromptBoxHandle>(null);
  const search = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setRecent(loadRecent());
    const t = new URLSearchParams(window.location.search).get("tab");
    if (t === "recent" || t === "templates" || t === "mine") setTab(t);
  }, []);
  const pick = useCallback((t: HomeTab) => { setTab(t); setShowAll(false); try { history.replaceState(null, "", t === "mine" ? "/projects" : `/projects?tab=${t}`); } catch { /* optional */ } }, []);

  const used = items?.length ?? 0;
  const u = usageOf(used, repo.limit);
  const filtered = useMemo(() => (items ? sortProjects(searchProjects(items, q), sort) : null), [items, q, sort]);
  const recents = useMemo(() => (filtered ? recentlyViewed(filtered, recent) : []), [filtered, recent]);
  const templates = useMemo(() => {
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return words.length ? TEMPLATES.filter((t) => words.every((w) => `${t.title} ${t.blurb} ${t.prompt} ${t.category}`.toLowerCase().includes(w))) : TEMPLATES;
  }, [q]);

  const open = (id: string) => { markViewed(id); setRecent(loadRecent()); };

  /** Start a build. At the free-plan limit we stop first, before any generating, and offer to make room. */
  const start = (idea: string, mode: StartMode = "build") => {
    const href = buildHref(idea, mode);
    if (items && u.atCap) { setLimit({ context: "start", next: href }); return; }
    router.push(href);
  };

  async function deleteForLimit(p: ProjectSummary): Promise<boolean> {
    const ok = await list.remove(p);
    if (ok && limit?.next) { const next = limit.next; setLimit(null); router.push(next); }
    else if (ok) setLimit(null);
    return ok;
  }
  async function duplicate(p: ProjectSummary) { if ((await list.duplicate(p)) === "limit") setLimit({ context: "copy" }); }

  const card = (p: ProjectSummary, i: number) => {
    const c = <ProjectCard p={p} repo={repo} owner={name} onOpen={() => open(p.id)} onRename={(t) => list.rename(p, t)} onDuplicate={() => void duplicate(p)} onDelete={() => void list.remove(p)} onShare={() => setSharing(p.id)} />;
    return i === 0 ? <div key={p.id} data-guide="projects-card">{c}</div> : <div key={p.id}>{c}</div>;
  };

  const rail = "w-full text-left rounded-lg px-3 py-2 text-sm font-semibold transition-colors";
  const railOn = "bg-violet-500/10 text-violet-700 dark:text-violet-200";
  const railOff = "text-gray-600 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/10";
  const sidebarProjects = items ? [...items].sort((a, b) => b.updatedAt - a.updatedAt) : [];
  const sideShown = moreSide ? sidebarProjects : sidebarProjects.slice(0, SIDEBAR_RECENT);
  const sharingProject = items?.find((p) => p.id === sharing) ?? null;
  const first = name.trim().split(/\s+/)[0] ?? "";

  return (
    <div className="flex flex-1 min-h-0">
      <aside data-guide="projects-sidebar" aria-label="Builder menu" className="hidden lg:flex w-64 shrink-0 flex-col gap-1 border-r border-black/5 dark:border-white/5 p-4 overflow-y-auto">
        <button className={`${rail} ${railOff}`} onClick={() => prompt.current?.focus()}>＋ New app</button>
        <button className={`${rail} ${railOff}`} onClick={() => { search.current?.focus(); }}>🔍 Search</button>
        {TABS.map((t) => <button key={t.key} className={`${rail} ${tab === t.key ? railOn : railOff}`} aria-current={tab === t.key ? "true" : undefined} onClick={() => pick(t.key)}>{t.key === "mine" ? "▦ " : t.key === "recent" ? "🕘 " : "✨ "}{t.label}</button>)}
        <p className="mt-5 mb-1 px-3 text-[10px] font-bold uppercase tracking-widest text-gray-600 dark:text-gray-400">Your projects</p>
        {items === null && <div className="mx-3 h-16 rounded-lg bg-black/5 dark:bg-white/5 animate-pulse" aria-hidden />}
        {items && sideShown.length === 0 && <p className="px-3 text-xs text-gray-500 dark:text-gray-400">Nothing yet. Describe an app to begin.</p>}
        <ul className="space-y-0.5">
          {sideShown.map((p) => (
            <li key={p.id}><Link href={`/build?project=${p.id}`} onClick={() => open(p.id)} className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm text-gray-600 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/10">
              <span aria-hidden className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-black/5 dark:bg-white/10 text-[10px] font-black">{p.title.charAt(0).toUpperCase()}</span>
              <span className="truncate">{p.title}</span>
            </Link></li>
          ))}
        </ul>
        {sidebarProjects.length > SIDEBAR_RECENT && <button className="px-3 py-1.5 text-left text-xs font-bold text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white" onClick={() => setMoreSide((m) => !m)}>{moreSide ? "Show less" : "Show more"}</button>}
        <div className="mt-auto pt-6"><Link href="/learn/my-app" className="block px-3 py-1.5 text-xs font-semibold text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">📚 My lessons from my apps</Link></div>
      </aside>

      <main className="flex-1 min-w-0 overflow-y-auto">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-8 pb-24">
          <h1 className="text-center text-2xl sm:text-4xl font-black text-gray-900 dark:text-white">What will you build today{first ? `, ${first}` : ""}?</h1>
          <p className="mt-2 mb-6 text-center text-sm text-gray-500 dark:text-gray-400">Describe an app in your own words. You can improve it as many times as you like.</p>

          {repo.kind === "local" && (
            <div role="note" className="mb-5 rounded-2xl border border-violet-500/30 bg-violet-500/10 p-3.5 text-sm text-gray-800 dark:text-gray-200 flex flex-wrap items-center gap-3">
              <span className="flex-1 min-w-[16rem]">{isFull() ? "These projects live only in this browser. Sign in and we will offer to move them to your account so they follow you to every device." : "Demo: your projects are saved on this device only. The full version of VibePath lets you sign in and keep them on every device."}</span>
              {isFull() && <Link href="/login?next=/projects" className="rounded-xl bg-violet-600 px-4 py-2 text-xs font-bold text-white hover:bg-violet-500">Sign in</Link>}
            </div>
          )}
          {list.error && (
            <div role="alert" className="mb-5 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-sm text-amber-900 dark:text-amber-100 flex items-center gap-3">
              <span className="flex-1">{list.error}</span><button onClick={() => void list.load()} className="font-bold underline">Try again</button>
            </div>
          )}

          <PromptBox ref={prompt} name={first} onStart={(idea, mode) => start(idea, mode)} />

          <section className="mt-8 rounded-3xl border border-black/10 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] p-4 sm:p-5" aria-label="Your projects and templates">
            <div className="flex flex-wrap items-center gap-3">
              <div data-guide="projects-tabs" role="tablist" aria-label="Project views" className="flex flex-wrap gap-1 rounded-full bg-black/5 dark:bg-white/5 p-1">
                {TABS.map((t) => (
                  <button key={t.key} role="tab" id={`tab-${t.key}`} aria-selected={tab === t.key} aria-controls="home-panel" onClick={() => pick(t.key)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${tab === t.key ? "bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow" : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"}`}>{t.label}</button>
                ))}
              </div>
              <div data-guide="projects-search" className="flex-1 min-w-[10rem]">
                <label htmlFor="proj-q" className="sr-only">Search projects and templates</label>
                <input ref={search} id="proj-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="w-full rounded-full border border-black/10 dark:border-white/15 bg-white dark:bg-gray-900 px-4 py-1.5 text-sm text-gray-900 dark:text-white" />
              </div>
              {tab === "mine" && used > 1 && (
                <div>
                  <label htmlFor="proj-sort" className="sr-only">Sort projects by</label>
                  <select id="proj-sort" value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="rounded-full border border-black/10 dark:border-white/15 bg-white dark:bg-gray-900 px-3 py-1.5 text-xs font-bold text-gray-700 dark:text-gray-200">
                    <option value="updated">Last edited</option><option value="created">Newest</option><option value="title">Name</option>
                  </select>
                </div>
              )}
              <div data-guide="projects-usage" className="w-40 shrink-0"><UsageMeter used={used} limit={repo.limit} compact /></div>
            </div>

            <div id="home-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} data-guide="projects-list" className="mt-5">
              {tab !== "templates" && items === null && (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4" role="status" aria-label="Loading your projects">{[0, 1, 2].map((i) => <div key={i} className="h-72 rounded-2xl bg-black/5 dark:bg-white/5 animate-pulse" />)}</div>
              )}

              {tab === "mine" && filtered && (
                <>
                  {items && items.length === 0 && !list.error && (
                    <div className="rounded-2xl border border-dashed border-black/15 dark:border-white/15 p-8 text-center">
                      <div className="text-4xl" aria-hidden>📁</div>
                      <h2 className="mt-2 text-lg font-black text-gray-900 dark:text-white">No projects yet</h2>
                      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400 max-w-sm mx-auto">Describe an app above, or start from a template. It is saved here by itself, with every version.</p>
                      <button onClick={() => pick("templates")} className="mt-4 rounded-xl px-5 py-2.5 text-sm font-black text-white bg-gradient-to-r from-violet-600 to-fuchsia-600">Browse templates →</button>
                    </div>
                  )}
                  {items && items.length > 0 && filtered.length === 0 && <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">Nothing matches “{q}”. <button onClick={() => setQ("")} className="font-bold text-violet-600 dark:text-violet-300 underline">Clear search</button></p>}
                  {filtered.length > 0 && (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {(showAll ? filtered : filtered.slice(0, PAGE)).map(card)}
                      {!u.atCap && !q && (
                        <button data-guide="projects-new" onClick={() => prompt.current?.focus()} className="min-h-40 rounded-2xl border-2 border-dashed border-black/15 dark:border-white/15 p-6 text-center text-sm font-bold text-gray-600 dark:text-gray-400 hover:border-violet-500/50 hover:text-violet-600 dark:hover:text-violet-300">
                          <span className="block text-3xl" aria-hidden>＋</span>New app<span className="block text-xs font-medium mt-1">{u.remaining} spot{u.remaining === 1 ? "" : "s"} left</span>
                        </button>
                      )}
                    </div>
                  )}
                  {filtered.length > PAGE && !showAll && <div className="mt-4 text-right"><button onClick={() => setShowAll(true)} className="text-sm font-bold text-violet-600 dark:text-violet-300 hover:underline">Browse all {filtered.length} →</button></div>}
                  {u.atCap && items && items.length > 0 && <p className="mt-4 text-xs text-gray-500 dark:text-gray-400">You are using all {u.limit} free projects. Delete one to start another; a deleted project can be undone for an hour.</p>}
                </>
              )}

              {tab === "recent" && filtered && (
                recents.length === 0
                  ? <p className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">{q ? <>Nothing matches “{q}”.</> : "Projects you open show up here, newest first."}</p>
                  : <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{recents.map(card)}</div>
              )}

              {tab === "templates" && (
                templates.length === 0
                  ? <p className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">No templates match “{q}”. <button onClick={() => setQ("")} className="font-bold text-violet-600 dark:text-violet-300 underline">Clear search</button></p>
                  : (
                    <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4" aria-label="Templates">
                      {templates.map((t) => (
                        <li key={t.id}>
                          <button onClick={() => start(t.prompt)} data-testid={`template-${t.id}`} aria-label={`Start from the ${t.title} template`} className="group h-full w-full text-left overflow-hidden rounded-2xl border border-black/10 dark:border-white/10 bg-white/70 dark:bg-white/[0.03] hover:border-violet-500/50">
                            <div className={`flex h-28 items-center justify-center bg-gradient-to-br ${TONE[t.category]} text-5xl`} aria-hidden>{t.emoji}</div>
                            <div className="p-3.5">
                              <div className="flex items-center gap-2"><h2 className="font-black text-sm text-gray-900 dark:text-white">{t.title}</h2><span className="ml-auto rounded-md bg-black/5 dark:bg-white/10 px-1.5 py-0.5 text-[10px] font-bold text-gray-600 dark:text-gray-300">{t.category}</span></div>
                              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{t.blurb}</p>
                              <span className="mt-2 inline-block text-xs font-black text-violet-600 dark:text-violet-300 group-hover:translate-x-0.5 transition-transform">Start with this →</span>
                            </div>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )
              )}
              {list.stale && <p className="mt-4 text-xs text-gray-600 dark:text-gray-400">This list may be out of date until you are back online.</p>}
            </div>
          </section>
        </div>
      </main>

      {sharingProject && <ShareDialog project={sharingProject} repo={repo} onClose={() => setSharing(null)} onChanged={(s) => list.patch(s.id, { isPublic: s.isPublic, shareSlug: s.shareSlug })} />}
      {limit && items && <LimitDialog context={limit.context} projects={items} limit={repo.limit} kind={repo.kind} onDelete={deleteForLimit} onClose={() => setLimit(null)} />}
      <ToastHost toasts={list.toasts} onDismiss={list.dismissToast} />
    </div>
  );
}
