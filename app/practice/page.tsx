"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useGuide } from "@/lib/tutor/useGuide";
import { PRACTICE_GUIDE } from "@/lib/tutor/pageGuides";
import QuizDrill, { type DrillQuestion } from "@/components/practice/QuizDrill";
import CodePlayground, { type PlaygroundChallenge } from "@/components/practice/CodePlayground";
import { isRunnable, type PracticeLang } from "@/lib/practice/grade";
import { useTutorContext } from "@/lib/tutor/useTutorContext";
import type { ChallengeContent, QuizContent } from "@/lib/content/types";
import SectionNav from "@/components/ui/SectionNav";

type Mode = "menu" | "drill" | "play";

interface LessonRow {
  id: string;
  title: string;
  type: "quiz" | "challenge";
  content_json: unknown;
  units: { languages: LangRow | LangRow[] } | { languages: LangRow | LangRow[] }[] | null;
}
interface LangRow {
  slug: string;
  name: string;
  color: string;
  icon: string;
}

function langOf(row: LessonRow): LangRow | null {
  const units = Array.isArray(row.units) ? row.units[0] : row.units;
  if (!units) return null;
  return Array.isArray(units.languages) ? units.languages[0] ?? null : units.languages;
}

export default function PracticePage() {
  const [rows, setRows] = useState<LessonRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>("menu");
  const [langFilter, setLangFilter] = useState("all");

  useEffect(() => {
    let supabase;
    try {
      supabase = createClient();
    } catch {
      setLoadError("Practice content isn't available — the database connection isn't configured.");
      setLoading(false);
      return;
    }
    supabase
      .from("lessons")
      .select("id, title, type, content_json, units(languages(slug, name, color, icon))")
      .in("type", ["quiz", "challenge"])
      .then(
        ({ data, error }) => {
          if (error) setLoadError("Couldn't load practice content. The learning database may be offline — try again shortly.");
          else setRows((data ?? []) as unknown as LessonRow[]);
          setLoading(false);
        },
        () => {
          setLoadError("Couldn't reach the learning database. Check your connection and try again.");
          setLoading(false);
        }
      );
  }, []);

  const languages = useMemo(() => {
    const map = new Map<string, LangRow>();
    for (const r of rows) {
      const l = langOf(r);
      if (l && !map.has(l.slug)) map.set(l.slug, l);
    }
    return [...map.values()];
  }, [rows]);

  const drillPool = useMemo<DrillQuestion[]>(() => {
    const out: DrillQuestion[] = [];
    for (const r of rows) {
      if (r.type !== "quiz") continue;
      const l = langOf(r);
      if (!l || (langFilter !== "all" && l.slug !== langFilter)) continue;
      const qs = (r.content_json as QuizContent)?.questions ?? [];
      for (const [qIndex, q] of qs.entries()) {
        if (!q?.question || !Array.isArray(q.options)) continue;
        out.push({
          lessonId: r.id,
          qIndex,
          question: q.question,
          options: q.options,
          correct: q.correct,
          explanation: q.explanation ?? "",
          lang: l.name,
          langColor: l.color,
        });
      }
    }
    return out;
  }, [rows, langFilter]);

  const playList = useMemo<PlaygroundChallenge[]>(() => {
    const out: PlaygroundChallenge[] = [];
    for (const r of rows) {
      if (r.type !== "challenge") continue;
      const l = langOf(r);
      if (!l || (langFilter !== "all" && l.slug !== langFilter)) continue;
      const content = r.content_json as ChallengeContent;
      if (!content?.starterCode || !isRunnable(content)) continue;
      out.push({
        id: r.id,
        title: r.title,
        langSlug: l.slug,
        langName: l.name,
        langColor: l.color,
        language: content.language as PracticeLang,
        content,
      });
    }
    return out.sort((a, b) => a.langName.localeCompare(b.langName) || a.title.localeCompare(b.title));
  }, [rows, langFilter]);

  useTutorContext("practice", mode === "drill" ? "Quiz Drill" : mode === "play" ? "Code Playground" : "Practice");
  useGuide(mode === "menu" ? PRACTICE_GUIDE : null, { auto: true, maxAuto: 2, delayMs: 1200 });

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 flex flex-col">
      <SectionNav current="practice" section="Practice" back={{ href: "/learn", label: "Curriculum" }} />

      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-6">
        {loadError ? (
          <div className="text-center py-20 max-w-sm mx-auto">
            <div className="text-4xl mb-4">📡</div>
            <p className="text-gray-700 dark:text-gray-300 font-medium mb-2">Practice unavailable</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-5">{loadError}</p>
            <button onClick={() => window.location.reload()} className="text-xs font-bold bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white px-4 py-2 rounded-lg transition-all">Retry</button>
            <p className="mt-6 text-xs text-gray-500 dark:text-gray-400">The <Link href="/sandbox" data-guide="practice-sandbox" className="font-bold text-emerald-700 dark:text-emerald-300 underline">Sandbox</Link> works without it.</p>
          </div>
        ) : loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => <div key={i} className="h-24 rounded-2xl bg-gray-200/60 dark:bg-gray-800/40 animate-pulse" />)}
          </div>
        ) : mode === "drill" ? (
          <QuizDrill pool={drillPool} onExit={() => setMode("menu")} />
        ) : mode === "play" ? (
          <CodePlayground challenges={playList} onExit={() => setMode("menu")} />
        ) : (
          <>
            <div className="mb-6">
              <h1 className="text-2xl font-black text-gray-900 dark:text-white">Practice</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Drill the concepts from the curriculum, or open a challenge and actually run your code.
              </p>
            </div>

            {/* Language filter */}
            <div className="flex flex-wrap items-center gap-1.5 mb-6">
              <button
                onClick={() => setLangFilter("all")}
                className={`text-xs font-semibold rounded-lg px-3 py-1.5 transition-colors ${langFilter === "all" ? "bg-black/5 dark:bg-white/10 text-gray-900 dark:text-white" : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"}`}
              >All</button>
              {languages.map((l) => (
                <button
                  key={l.slug}
                  onClick={() => setLangFilter(l.slug)}
                  className="text-xs font-semibold rounded-lg px-3 py-1.5 transition-colors"
                  style={langFilter === l.slug ? { background: l.color + "22", color: l.color } : {}}
                >
                  <span className={langFilter === l.slug ? "" : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"}>{l.icon} {l.name}</span>
                </button>
              ))}
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <button
                data-guide="practice-drill"
                onClick={() => setMode("drill")}
                disabled={drillPool.length === 0}
                className="text-left p-5 rounded-2xl border border-black/10 dark:border-white/10 bg-gray-50 dark:bg-gray-900/50 hover:border-violet-500/40 disabled:opacity-40 transition-colors group"
              >
                <div className="text-2xl mb-3">🧠</div>
                <h2 className="text-sm font-bold text-gray-900 dark:text-white mb-1">Quiz Drill</h2>
                <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                  10 random multiple-choice questions with instant feedback.
                </p>
                <p className="text-[11px] text-gray-400 dark:text-gray-600 mt-3">{drillPool.length} questions in pool</p>
              </button>

              <button
                data-guide="practice-play"
                onClick={() => setMode("play")}
                disabled={playList.length === 0}
                className="text-left p-5 rounded-2xl border border-black/10 dark:border-white/10 bg-gray-50 dark:bg-gray-900/50 hover:border-violet-500/40 disabled:opacity-40 transition-colors group"
              >
                <div className="text-2xl mb-3">⌨️</div>
                <h2 className="text-sm font-bold text-gray-900 dark:text-white mb-1">Code Playground</h2>
                <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                  Open a challenge, edit, and run it for real — JavaScript and Python, with test-case checking.
                </p>
                <p className="text-[11px] text-gray-400 dark:text-gray-600 mt-3">{playList.length} runnable challenges</p>
              </button>

              <Link
                href="/sandbox"
                data-guide="practice-sandbox"
                data-testid="practice-sandbox-card"
                className="sm:col-span-2 text-left p-5 rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.06] hover:border-emerald-500/60 transition-colors"
              >
                <div className="text-2xl mb-3">🧪</div>
                <h2 className="text-sm font-bold text-gray-900 dark:text-white mb-1">Sandbox</h2>
                <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                  A free workspace for HTML, CSS, JavaScript, Python and SQL. Start from a tiny project, change it, break it on purpose, and watch it get built line by line.
                </p>
                <p className="text-[11px] text-emerald-700 dark:text-emerald-300 font-bold mt-3">Open the Sandbox →</p>
              </Link>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
