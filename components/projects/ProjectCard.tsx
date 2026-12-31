"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { PREVIEW_STORAGE_SHIM, addCrossOriginToExternalScripts } from "@/lib/previewShim";
import { relativeTime } from "@/lib/projects/logic";
import type { ProjectRepo, ProjectSummary } from "@/lib/projects/types";

/** One project in the library. The preview is the real app in a sealed iframe, loaded only while the card is on screen. */
export default function ProjectCard({ p, repo, owner, onOpen, onRename, onDuplicate, onDelete, onShare }: {
  p: ProjectSummary; repo: ProjectRepo;
  /** the learner's display name, for the small avatar; empty for a guest or the demo */
  owner?: string;
  /** called when the learner opens the project, so "Recently viewed" can remember it */
  onOpen?: () => void;
  onRename: (title: string) => Promise<void>; onDuplicate: () => void; onDelete: () => void; onShare: () => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [code, setCode] = useState<string | null>(p.code ?? null);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(p.title);
  const [menuOpen, setMenuOpen] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el || typeof IntersectionObserver === "undefined") { setVisible(true); return; }
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "120px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || code !== null) return;
    let alive = true;
    repo.get(p.id).then((full) => { if (alive) setCode(full?.code ?? ""); }, () => { if (alive) setCode(""); });
    return () => { alive = false; };
  }, [visible, code, repo, p.id]);

  // a new version elsewhere (or here) changes updatedAt: refetch the preview
  const stamp = useRef(p.updatedAt);
  useEffect(() => { if (stamp.current !== p.updatedAt) { stamp.current = p.updatedAt; setCode(p.code ?? null); } }, [p.updatedAt, p.code]);
  useEffect(() => { setName(p.title); }, [p.title]);

  useEffect(() => {
    if (!menuOpen) return;
    const close = (e: MouseEvent) => { if (!menu.current?.contains(e.target as Node)) setMenuOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setMenuOpen(false); };
    document.addEventListener("mousedown", close); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", esc); };
  }, [menuOpen]);

  async function commitRename() {
    const t = name.trim();
    if (!t || t === p.title) { setEditing(false); setName(p.title); return; }
    try { await onRename(t); setEditing(false); setErr(null); } catch (e) { setErr(e instanceof Error ? e.message : "Couldn't rename."); }
  }

  const item = "block w-full text-left px-3 py-2 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-black/5 dark:hover:bg-white/10 rounded-lg";
  return (
    <article className="h-full rounded-2xl border border-black/10 dark:border-white/10 bg-white/70 dark:bg-white/[0.03] overflow-hidden flex flex-col">
      <div ref={box} className="relative h-40 bg-gray-100 dark:bg-gray-900 overflow-hidden" aria-hidden={!code}>
        {visible && code ? (
          <iframe title={`Preview of ${p.title}`} tabIndex={-1} sandbox="allow-scripts" srcDoc={PREVIEW_STORAGE_SHIM + addCrossOriginToExternalScripts(code)}
            className="absolute top-0 left-0 border-0 bg-white pointer-events-none origin-top-left" style={{ width: "400%", height: "400%", transform: "scale(0.25)" }} />
        ) : <div className="h-full w-full animate-pulse" />}
        <Link href={`/build?project=${p.id}`} onClick={onOpen} aria-label={`Open ${p.title} in the builder`} className="absolute inset-0" />
        {p.isPublic && <span className="pointer-events-none absolute left-2 top-2 rounded-md bg-emerald-600 px-1.5 py-0.5 text-[10px] font-black text-white shadow">Published</span>}
      </div>
      <div className="p-3.5 flex-1 flex flex-col gap-2">
        <div className="flex items-start gap-2">
          {editing ? (
            <form className="flex-1 min-w-0" onSubmit={(e) => { e.preventDefault(); void commitRename(); }}>
              <label className="sr-only" htmlFor={`rename-${p.id}`}>Project name</label>
              <input id={`rename-${p.id}`} autoFocus value={name} maxLength={120} onChange={(e) => setName(e.target.value)} onBlur={() => void commitRename()} onKeyDown={(e) => { if (e.key === "Escape") { setEditing(false); setName(p.title); } }}
                className="w-full rounded-lg border border-violet-500/50 bg-white dark:bg-gray-900 px-2 py-1 text-sm font-bold text-gray-900 dark:text-white" />
            </form>
          ) : <h2 className="flex-1 min-w-0 font-black text-sm text-gray-900 dark:text-white truncate" title={p.title}>{p.title}</h2>}
          <div ref={menu} className="relative shrink-0">
            <button onClick={() => setMenuOpen((o) => !o)} aria-haspopup="menu" aria-expanded={menuOpen} aria-label={`Actions for ${p.title}`} className="w-8 h-8 -mr-1 -mt-1 rounded-lg text-gray-500 hover:bg-black/5 dark:hover:bg-white/10 font-black">⋯</button>
            {menuOpen && (
              <div role="menu" className="absolute right-0 top-full mt-1 z-20 w-44 rounded-xl border border-black/10 dark:border-white/15 bg-white dark:bg-gray-900 shadow-xl p-1">
                <button role="menuitem" className={item} onClick={() => { setMenuOpen(false); setEditing(true); }}>✏️ Rename</button>
                <button role="menuitem" className={item} onClick={() => { setMenuOpen(false); onDuplicate(); }}>📄 Make a copy</button>
                {repo.kind === "account" && <button role="menuitem" className={item} onClick={() => { setMenuOpen(false); onShare(); }}>🔗 {p.isPublic ? "Sharing is on" : "Share"}</button>}
                <button role="menuitem" className={`${item} !text-rose-600 dark:!text-rose-400`} onClick={() => { setMenuOpen(false); onDelete(); }}>🗑 Delete</button>
              </div>
            )}
          </div>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 min-h-[2rem]">{p.prompt ? `“${p.prompt}”` : "No description"}</p>
        {err && <p role="alert" className="text-[11px] text-rose-500">{err}</p>}
        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold text-gray-500 dark:text-gray-400">
          <span className="px-1.5 py-0.5 rounded-md bg-black/5 dark:bg-white/10 uppercase">{p.language}</span>
          <span className="px-1.5 py-0.5 rounded-md bg-violet-500/10 text-violet-700 dark:text-violet-300 tabular-nums">v{p.currentVersion}</span>
                    <span className="ml-auto font-medium" title={new Date(p.updatedAt).toLocaleString()}>Edited {relativeTime(p.updatedAt)}</span>
        </div>
        <div className="mt-auto pt-1 flex items-center gap-3">
          <span aria-hidden className="flex h-6 w-6 items-center justify-center rounded-full bg-violet-500/15 text-[10px] font-black text-violet-700 dark:text-violet-300" title={owner || "You"}>{(owner || "You").trim().charAt(0).toUpperCase()}</span>
          <Link href={`/build?project=${p.id}`} onClick={onOpen} className="px-3.5 py-1.5 rounded-xl text-xs font-black text-white bg-gradient-to-r from-violet-600 to-fuchsia-600">Open →</Link>
          {p.hasCurriculum && <Link href={`/learn/my-app/${p.id}`} className="text-xs font-bold text-violet-600 dark:text-violet-300 hover:underline">📚 My lessons</Link>}
        </div>
      </div>
    </article>
  );
}
