"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import CodeCell from "./CodeCell";
import TryIt from "./TryIt";
import { DIFFICULTY_CLASS, DIFFICULTY_EMOJI, DIFFICULTY_LABEL } from "@/lib/play/difficulty";
import type { CheatRow, CheatSection, CheatSheet } from "@/lib/cheatsheets/types";
import { useCheatProgress } from "@/lib/cheatsheets/progress";
import { markGuideSeen, useGuide } from "@/lib/tutor/useGuide";
import { useTutorStore, type Guide } from "@/lib/tutor/store";
import { useTutorContext } from "@/lib/tutor/useTutorContext";

const rowText = (r: CheatRow) => `${r.code}\n   # ${r.desc}`;
export const sectionDetail = (sheet: CheatSheet, s: CheatSection) =>
  `${sheet.title} cheat sheet, section "${s.title}" (${s.level}). ${s.blurb}\n\n` + s.tables.map((t) => (t.title ? `[${t.title}]\n` : "") + t.rows.map(rowText).join("\n")).join("\n\n");

/** Builds the tutor's walkthrough from the sheet itself: one stop per section. */
export function buildSheetGuide(sheet: CheatSheet, hooks: { onStep?: Guide["onStep"]; onDone?: () => void; backTo?: string | null } = {}): Guide {
  return {
    id: `cheatsheet-${sheet.slug}`,
    title: `${sheet.title} cheat sheet`,
    onStep: hooks.onStep,
    onDone: hooks.onDone,
    steps: [
      { id: "intro", title: `Welcome to ${sheet.title}`, say: sheet.tutorIntro, selector: "#sheet-top", context: { title: `${sheet.title} cheat sheet`, detail: `${sheet.intro}\nSections: ${sheet.sections.map((s) => s.title).join(", ")}` } },
      ...sheet.sections.map((s, i) => ({
        id: s.id,
        title: `${i + 1}. ${s.title}`,
        say: s.tutor,
        selector: `#${s.id}`,
        context: { title: `${sheet.title} · ${s.title}`, detail: sectionDetail(sheet, s) },
      })),
      {
        id: "done",
        title: "You have the map",
        say: [
          `That is the whole ${sheet.title} map. You do not need to remember it: when you are stuck later, open this sheet and look it up. That is exactly what working programmers do.`,
          "Next up are the lessons. Each one is short: read, answer a few questions, then write a little code. The cheat sheet button stays in the corner whenever you need it.",
        ],
        cta: hooks.backTo ? { label: "Back to my lesson", href: hooks.backTo } : { label: `Start the ${sheet.title} lessons`, href: `/learn?lang=${sheet.slug}` },
      },
    ],
  };
}

function Output({ sheet, row }: { sheet: CheatSheet; row: CheatRow }) {
  if (!row.run) return null;
  if (sheet.slug === "sql") {
    let rows: unknown[][] = [];
    try { rows = JSON.parse(row.run.out) as unknown[][]; } catch { /* show raw */ }
    return (
      <div className="mt-1.5 rounded-lg bg-black/[0.05] dark:bg-white/[0.06] px-3 py-2 text-[12px] font-mono overflow-x-auto" aria-label="Result of this query">
        {rows.length === 0 ? <span className="text-gray-500">(no rows)</span> : (
          <table className="min-w-full"><tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className="pr-4 text-gray-800 dark:text-gray-200">{c === null ? <i className="text-gray-400">NULL</i> : String(c)}</td>)}</tr>)}</tbody></table>
        )}
      </div>
    );
  }
  return <pre className="mt-1.5 rounded-lg bg-black/[0.05] dark:bg-white/[0.06] px-3 py-2 text-[12px] font-mono whitespace-pre-wrap text-gray-800 dark:text-gray-200" aria-label="What this prints">{row.run.out}</pre>;
}

function Row({ sheet, row }: { sheet: CheatSheet; row: CheatRow }) {
  const [show, setShow] = useState(false);
  return (
    <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-x-4 gap-y-1.5 px-3 py-3 border-t border-black/5 dark:border-white/5 first:border-t-0">
      <CodeCell code={row.code} slug={sheet.slug} />
      <div className="text-sm text-gray-800 dark:text-gray-200 leading-snug">
        <div className="flex items-start justify-between gap-2">
          <span>{row.desc}</span>
          {row.run && (
            <button onClick={() => setShow((v) => !v)} aria-expanded={show} className="shrink-0 px-2 py-0.5 rounded-md text-[11px] font-black text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-500/20">{show ? "Hide" : "▶ Run"}</button>
          )}
        </div>
        {show && <Output sheet={sheet} row={row} />}
      </div>
    </div>
  );
}

export default function CheatSheetView({ sheet, embed = false, forceStart = false, backTo = null }: { sheet: CheatSheet; embed?: boolean; forceStart?: boolean; backTo?: string | null }) {
  const { progress, ready, markSeen, markWalked } = useCheatProgress();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(sheet.sections[0]?.id ?? "");
  const startGuide = useTutorStore((s) => s.startGuide);
  const seen = ready ? progress.seen[sheet.slug] ?? [] : [];
  const walked = ready && !!progress.walked[sheet.slug];

  // The tutor's walkthrough: it marks each section read as it passes it and the sheet as walked when it finishes.
  const markSeenRef = useRef(markSeen);
  useEffect(() => { markSeenRef.current = markSeen; });
  const guide = useMemo(
    () => buildSheetGuide(sheet, {
      onStep: (_i, step) => { setActive(step.id); if (step.id !== "intro" && step.id !== "done") markSeen(sheet.slug, step.id); },
      onDone: () => { markWalked(sheet.slug); markGuideSeen(`cheatsheet-${sheet.slug}`); },
      backTo,
    }),
    [sheet, markWalked, markSeen, backTo]
  );
  useGuide(embed ? null : guide, { auto: !forceStart, maxAuto: 1, delayMs: 1200, ready });
  // Arriving from the "before you start" screen: begin the walkthrough straight away.
  const started = useRef(false);
  useEffect(() => {
    if (!forceStart || embed || !ready || started.current) return;
    started.current = true;
    const t = setTimeout(() => startGuide(guide), 700);
    return () => clearTimeout(t);
  }, [forceStart, embed, ready, guide, startGuide]);

  // Marks a section as read when it has been on screen for a moment.
  useEffect(() => {
    const timers = new Map<string, number>();
    const obs = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const id = (e.target as HTMLElement).id;
        if (e.isIntersecting && e.intersectionRatio > 0.35) {
          setActive(id);
          if (!timers.has(id)) timers.set(id, window.setTimeout(() => markSeenRef.current(sheet.slug, id), 2500));
        } else if (timers.has(id)) { window.clearTimeout(timers.get(id)); timers.delete(id); }
      }
    }, { threshold: [0, 0.35, 0.6] });
    sheet.sections.forEach((s) => { const el = document.getElementById(s.id); if (el) obs.observe(el); });
    return () => { obs.disconnect(); timers.forEach((t) => window.clearTimeout(t)); };
  }, [sheet]);

  const activeSection = sheet.sections.find((s) => s.id === active) ?? sheet.sections[0];
  useTutorContext("cheatsheet", `${sheet.title} · ${activeSection?.title ?? ""}`, activeSection ? sectionDetail(sheet, activeSection) : undefined);

  const q = query.trim().toLowerCase();
  const filtered = useMemo(
    () => sheet.sections.map((s) => ({ s, tables: s.tables.map((t) => ({ ...t, rows: q ? t.rows.filter((r) => `${r.code} ${r.desc}`.toLowerCase().includes(q)) : t.rows })).filter((t) => t.rows.length > 0) })).filter((x) => x.tables.length > 0),
    [sheet, q]
  );
  const total = sheet.sections.reduce((a, s) => a + s.tables.reduce((b, t) => b + t.rows.length, 0), 0);
  const pct = sheet.sections.length ? Math.round((seen.length / sheet.sections.length) * 100) : 0;

  const goTo = useCallback((id: string) => {
    setQuery("");
    setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }), 30);
  }, []);

  // /cheatsheet/python#loops (from a treasure chest, or the drawer inside a lesson) opens on that section.
  useEffect(() => {
    const id = window.location.hash.replace(/^#/, "");
    if (!id || !sheet.sections.some((s) => s.id === id)) return;
    const t = setTimeout(() => goTo(id), 350);
    return () => clearTimeout(t);
  }, [sheet, goTo]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 pb-28 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
      <aside className="hidden lg:block">
        <nav aria-label="Sections" className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pr-1">
          <div className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Sections</div>
          <ol className="space-y-0.5">
            {sheet.sections.map((s, i) => (
              <li key={s.id}>
                <button onClick={() => goTo(s.id)} aria-current={active === s.id ? "true" : undefined} className={`w-full text-left flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[13px] transition ${active === s.id ? "bg-violet-500/15 text-violet-700 dark:text-violet-200 font-bold" : "text-gray-600 dark:text-gray-400 hover:bg-black/5 dark:hover:bg-white/5"}`}>
                  <span className="w-4 text-[10px] tabular-nums text-gray-400">{i + 1}</span>
                  <span className="flex-1 truncate">{s.title}</span>
                  {seen.includes(s.id) ? <span className="text-emerald-500 text-xs" aria-label="read">✓</span> : <span className={`w-1.5 h-1.5 rounded-full ${s.level === "beginner" ? "bg-emerald-500" : s.level === "medium" ? "bg-amber-500" : "bg-rose-500"}`} aria-hidden />}
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </aside>

      <div className="min-w-0">
        <header id="sheet-top" className="rounded-3xl border border-black/10 dark:border-white/10 bg-gradient-to-br from-violet-500/10 via-transparent to-cyan-500/10 p-5 sm:p-7">
          <div className="flex items-center gap-3">
            <span className="text-4xl" aria-hidden>{sheet.emoji}</span>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-violet-500">Cheat sheet · {total} examples</div>
              <h1 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white tracking-tight">{sheet.title}</h1>
            </div>
          </div>
          <p className="mt-3 text-[15px] text-gray-600 dark:text-gray-300 max-w-2xl leading-relaxed">{sheet.intro}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {!embed && <button onClick={() => startGuide(guide)} className="px-5 py-2.5 rounded-xl text-sm font-black text-white bg-gradient-to-r from-violet-600 to-fuchsia-600 shadow-lg shadow-violet-500/25 hover:brightness-110">🧭 {walked ? "Walk through it again" : "Walk me through it"}</button>}
            {!embed && <Link href={backTo ?? `/learn?lang=${sheet.slug}`} className="px-4 py-2.5 rounded-xl text-sm font-bold border border-black/10 dark:border-white/15 text-gray-700 dark:text-gray-200 hover:border-violet-500/40">{backTo ? "Back to my lesson →" : "Go to the lessons →"}</Link>}
            <div className="flex-1 min-w-[10rem]">
              <div className="flex justify-between text-[11px] font-bold text-gray-500 dark:text-gray-400"><span>{seen.length} of {sheet.sections.length} sections read</span><span className="tabular-nums">{pct}%</span></div>
              <div className="mt-1 h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Sections read"><div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 transition-[width]" style={{ width: `${pct}%` }} /></div>
            </div>
          </div>
          <label className="mt-4 block">
            <span className="sr-only">Search this cheat sheet</span>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search ${total} examples…`} className="w-full sm:max-w-md rounded-xl border border-black/10 dark:border-white/15 bg-white/70 dark:bg-white/[0.04] px-3.5 py-2.5 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:border-violet-500" />
          </label>
          <div className="lg:hidden mt-4 flex gap-2 overflow-x-auto pb-1" aria-label="Jump to a section">
            {sheet.sections.map((s) => <button key={s.id} onClick={() => goTo(s.id)} className="whitespace-nowrap text-xs font-bold px-3 py-1.5 rounded-full border border-black/10 dark:border-white/15 text-gray-700 dark:text-gray-200">{seen.includes(s.id) ? "✓ " : ""}{s.title}</button>)}
          </div>
        </header>

        {filtered.length === 0 && <p className="mt-10 text-center text-sm text-gray-500">Nothing matches &quot;{query}&quot;. Try a shorter word.</p>}

        {filtered.map(({ s, tables }, idx) => {
          const full = sheet.sections.find((x) => x.id === s.id)!;
          return (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="mt-10 scroll-mt-24">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Section {sheet.sections.indexOf(full) + 1}</span>
                <span className={`px-2 py-0.5 rounded-full border text-[9px] font-black uppercase tracking-wider ${DIFFICULTY_CLASS[s.level]}`}>{DIFFICULTY_EMOJI[s.level]} {DIFFICULTY_LABEL[s.level]}</span>
                {seen.includes(s.id) && <span className="text-[10px] font-bold text-emerald-500">✓ read</span>}
              </div>
              <h2 id={`${s.id}-h`} className="mt-1 text-2xl font-black text-gray-900 dark:text-white tracking-tight">{s.title}</h2>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{s.blurb}</p>
              {!embed && <button onClick={() => startGuide(guide, sheet.sections.indexOf(full) + 1)} className="mt-2 text-xs font-bold text-violet-600 dark:text-violet-300 hover:underline">🧭 Have the tutor explain this section</button>}

              {tables.map((t, ti) => (
                <div key={ti} className="mt-4 rounded-2xl border border-black/10 dark:border-white/10 overflow-hidden bg-white/60 dark:bg-white/[0.03]">
                  {t.title && <div className="px-3 py-1.5 text-xs font-black uppercase tracking-widest bg-amber-400/90 text-gray-900">{t.title}</div>}
                  <div className="hidden sm:grid grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-x-4 px-3 py-2 text-[11px] font-black uppercase tracking-widest text-white bg-gradient-to-r from-slate-700 to-slate-600" aria-hidden>
                    <span>{sheet.title} code</span><span>What it does</span>
                  </div>
                  {t.rows.map((r) => <Row key={r.code} sheet={sheet} row={r} />)}
                </div>
              ))}
              {!q && full.tryIt && <TryIt code={full.tryIt.code} task={full.tryIt.task} slug={sheet.slug} runner={sheet.runner} />}
              {idx === filtered.length - 1 && null}
            </section>
          );
        })}

        {!embed && (
          <section className="mt-14 rounded-3xl border border-emerald-500/30 bg-emerald-500/[0.07] p-6 text-center">
            <h2 className="text-xl font-black text-gray-900 dark:text-white">Ready to practise?</h2>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">The lessons walk you through each idea, then you answer questions and write a little code. This sheet stays one click away.</p>
            <Link href={backTo ?? `/learn?lang=${sheet.slug}`} className="inline-block mt-4 px-6 py-3 rounded-2xl text-sm font-black text-white bg-gradient-to-r from-emerald-500 to-teal-500 shadow-lg shadow-emerald-500/25 hover:brightness-110">{backTo ? "Back to my lesson →" : `Start the ${sheet.title} lessons →`}</Link>
          </section>
        )}
      </div>
    </div>
  );
}
