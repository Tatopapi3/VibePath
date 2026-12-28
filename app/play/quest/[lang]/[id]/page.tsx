"use client";

import { useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import ThemeToggle from "@/components/ui/ThemeToggle";
import GuideButton from "@/components/tutor/GuideButton";
import { useGuide } from "@/lib/tutor/useGuide";
import { QUEST_GUIDE } from "@/lib/tutor/pageGuides";
import LessonSteps from "@/components/play/LessonSteps";
import SplitPane from "@/components/play/SplitPane";
import StoryPanel from "@/components/play/StoryPanel";
import DuelLevel from "@/components/play/DuelLevel";
import GradedLevel from "@/components/play/GradedLevel";
import PixelChest from "@/components/play/PixelChest";
import { DIFFICULTY_CLASS, DIFFICULTY_EMOJI, DIFFICULTY_LABEL } from "@/lib/play/difficulty";
import { levelLock } from "@/lib/play/path";
import { ACTS, REALMS, levelById, levelsOf, type Lang } from "@/lib/play/quest";
import { usePlayProgress } from "@/lib/play/progress";
import { useTutorContext } from "@/lib/tutor/useTutorContext";

export default function QuestPage() {
  const params = useParams<{ lang: string; id: string }>();
  const lang = params.lang === "python" || params.lang === "javascript" ? (params.lang as Lang) : null;
  const level = levelById(params.id);
  const { progress, ready, complete } = usePlayProgress();

  useTutorContext("play", level ? `Code Quest: ${level.title}` : undefined, level && lang ? `${lang} ${level.track} level about ${level.concept}. Goal: ${level.goal}` : undefined);

  const onComplete = useCallback((stars: number) => (level && lang ? complete(lang, level.id, stars) : 0), [level, lang, complete]);

  useGuide(level && lang ? QUEST_GUIDE : null, { auto: true, maxAuto: 1, delayMs: 1800 });

  if (!level || !lang) {
    return (
      <Shell xp={0}>
        <p className="text-center text-gray-500 py-20">That level doesn&apos;t exist. <Link href="/play" className="text-violet-500 font-bold">Back to the map</Link></p>
      </Shell>
    );
  }

  const realm = REALMS.find((r) => r.track === level.track)!;
  const lock = ready ? levelLock(progress, lang, level) : ({ kind: "none" } as const);
  const unlocked = lock.kind === "none";
  const siblings = levelsOf(level.track);
  const next = siblings.find((l) => l.n === level.n + 1);
  const stars = progress.stars[`${lang}:${level.id}`] ?? 0;
  const langLabel = lang === "python" ? "Python" : "JavaScript";
  const act = level.act ? ACTS.find((a) => a.id === level.act) : undefined;
  const actStart = !!act && !siblings.some((l) => l.act === level.act && l.n < level.n);

  if (ready && !unlocked) {
    return (
      <Shell xp={progress.xp} lang={langLabel}>
        <div className="max-w-md mx-auto text-center py-20 px-4">
          <div className="text-5xl">🔒</div>
          <h1 className="text-2xl font-black mt-4 text-gray-900 dark:text-white">{level.title} is locked</h1>
          {lock.kind === "chests" ? (
            <>
              <p className="text-sm text-gray-500 mt-2">This level uses what these lesson chests teach. Open {lock.missing.length === 1 ? "it" : "them"} first, then come back:</p>
              <div className="mt-3 flex flex-col items-center gap-2">
                {lock.missing.map((c) => (
                  <Link key={c.id} href={`/play/treasure/${lang}/${c.id}`} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-black text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20">
                    <PixelChest tier={c.tier} className="w-6" /> {c.title}
                  </Link>
                ))}
              </div>
            </>
          ) : (
            <p className="text-sm text-gray-500 mt-2">Clear the previous {realm.title} level first.</p>
          )}
          <Link href="/play" className="inline-block mt-5 px-5 py-2.5 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-violet-500 to-fuchsia-600">Back to the map</Link>
        </div>
      </Shell>
    );
  }

  return (
    <Shell xp={progress.xp} lang={langLabel}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-24">
        <SplitPane
          left={
            <>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-widest text-violet-500">{realm.emoji} {realm.title}{act ? ` · Act ${act.id}` : ""} · Level {level.n} · {level.concept} <span className={`ml-1 px-2 py-0.5 rounded-full border text-[10px] ${DIFFICULTY_CLASS[level.level]}`}>{DIFFICULTY_EMOJI[level.level]} {DIFFICULTY_LABEL[level.level]}</span></div>
                <h1 className="text-3xl font-black text-gray-900 dark:text-white mt-1">{level.title}</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">{level.story}</p>
                <div className="mt-4 rounded-2xl border border-violet-500/20 bg-violet-500/5 px-4 py-3 text-sm text-gray-800 dark:text-gray-100"><b>Goal:</b> {level.goal}</div>
                {stars > 0 && <div className="mt-3 text-xs font-bold text-amber-500">Best: {"★".repeat(stars)}{"☆".repeat(3 - stars)}</div>}
              </div>
              {level.dialogue && <StoryPanel lines={level.dialogue} banner={actStart && act ? { title: `Act ${act.id} · ${act.title}`, blurb: act.blurb } : undefined} />}
              <LessonSteps key={`${level.id}-${lang}`} text={level.lesson[lang]} tryIt={level.tryIt} />
              <div className="flex flex-wrap gap-3 pb-2">
                {next && stars > 0 && <Link href={`/play/quest/${lang}/${next.id}`} className="px-5 py-2.5 rounded-xl font-black text-sm text-white bg-gradient-to-r from-emerald-500 to-teal-500">Next: {next.title} →</Link>}
                <Link href="/play" className="px-5 py-2.5 rounded-xl font-bold text-sm border border-black/10 dark:border-white/15 text-gray-700 dark:text-gray-200">Back to the map</Link>
              </div>
            </>
          }
          right={level.track === "duel" ? <DuelLevel level={level} lang={lang} onComplete={onComplete} /> : <GradedLevel level={level} lang={lang} onComplete={onComplete} />}
        />
      </main>
    </Shell>
  );
}

function Shell({ children, xp, lang }: { children: React.ReactNode; xp: number; lang?: string }) {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <nav className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-black/5 dark:border-white/5">
        <Link href="/play" className="flex items-center gap-2 text-sm font-semibold text-gray-600 dark:text-gray-300 hover:text-violet-500">← Adventure map</Link>
        <div className="flex items-center gap-3 text-xs font-bold">
          {lang && <span className="px-2.5 py-1 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-300">{lang}</span>}
          <span className="text-violet-500">⚡ {xp} XP</span>
          <GuideButton />
          <ThemeToggle />
        </div>
      </nav>
      {children}
    </div>
  );
}
