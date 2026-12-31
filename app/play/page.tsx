"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useGuide } from "@/lib/tutor/useGuide";
import { PLAY_GUIDE } from "@/lib/tutor/pageGuides";
import PixelChest from "@/components/play/PixelChest";
import { CHESTS } from "@/lib/play/chests";
import { DIFFICULTIES, DIFFICULTY_CLASS, DIFFICULTY_EMOJI, DIFFICULTY_LABEL } from "@/lib/play/difficulty";
import { chestLock, levelLock, nextStep } from "@/lib/play/path";
import { Fragment } from "react";
import { ACTS, ALL_LEVELS, REALMS, levelsOf, questsCleared, type Lang } from "@/lib/play/quest";
import { chestKey, usePlayProgress } from "@/lib/play/progress";
import { useTutorContext } from "@/lib/tutor/useTutorContext";
import SectionNav from "@/components/ui/SectionNav";

export default function PlayHome() {
  const { progress, ready, setSkipBasics } = usePlayProgress();
  const [lang, setLang] = useState<Lang>("python");
  useTutorContext("play", "Code Quest map");
  useGuide(PLAY_GUIDE, { auto: true, maxAuto: 2, delayMs: 1500 });

  useEffect(() => {
    try { const s = localStorage.getItem("vp-play-lang"); if (s === "python" || s === "javascript") setLang(s); } catch { /* ignore */ }
  }, []);
  const pick = (l: Lang) => { setLang(l); try { localStorage.setItem("vp-play-lang", l); } catch { /* ignore */ } };

  const starsOf = (id: string) => progress.stars[`${lang}:${id}`] ?? 0;
  const totalStars = ALL_LEVELS.reduce((n, l) => n + starsOf(l.id), 0);
  const cleared = ready ? questsCleared(progress.stars, lang) : 0;
  const chestStars = (id: number) => progress.chests[chestKey(lang, id)] ?? 0;
  const chestsOpened = CHESTS.filter((c) => chestStars(c.id) > 0).length;
  const chestOpen = (c: (typeof CHESTS)[number]) => ready && chestLock(progress, lang, c).length === 0;
  const step = ready ? nextStep(progress, lang) : null;
  const nextChest = CHESTS.find((c) => chestOpen(c) && chestStars(c.id) === 0);
  const allDone = cleared === ALL_LEVELS.length;
  const langName = lang === "python" ? "Python" : "JavaScript";

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <SectionNav current="play" section="Code Quest" back={{ href: "/" }} />

      <main className="max-w-2xl mx-auto px-4 pb-24">
        {/* stats bar */}
        <div data-guide="play-stats" className="sticky top-0 z-10 -mx-4 px-4 py-3 bg-white/85 dark:bg-gray-950/85 backdrop-blur border-b border-black/5 dark:border-white/5 flex items-center justify-between gap-3 text-sm font-black">
          <div className="inline-flex rounded-full bg-black/5 dark:bg-white/10 p-1 text-xs" role="tablist" aria-label="Language">
            {(["python", "javascript"] as Lang[]).map((l) => (
              <button key={l} role="tab" aria-selected={lang === l} onClick={() => pick(l)} className={`px-3 py-1.5 rounded-full font-bold transition ${lang === l ? "bg-gradient-to-r from-violet-500 to-fuchsia-600 text-white shadow" : "text-gray-500 dark:text-gray-400"}`}>
                {l === "python" ? "🐍 Python" : "🟨 JavaScript"}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3 sm:gap-4">
            <span className="text-orange-500" title="Day streak">🔥 {ready ? progress.streak : 0}</span>
            <span className="text-amber-500" title="Stars">★ {totalStars}/{ALL_LEVELS.length * 3}</span>
            <span className="text-pink-500" title="Treasure chests opened">🎁 {ready ? chestsOpened : 0}/{CHESTS.length}</span>
            <span className="text-violet-500" title="XP">⚡ {ready ? progress.xp : 0}</span>
          </div>
        </div>

        <header data-guide="play-start" className="text-center pt-8 pb-4">
          <h1 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white tracking-tight">
            Code <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">Quest</span>
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2 text-sm max-w-md mx-auto">
            Fight monsters, build a game, and solve real problems with real {langName}. Three realms, one ninja.
          </p>
          {step?.kind === "level" && (
            <Link href={`/play/quest/${lang}/${step.level.id}`} className="inline-block mt-5 px-6 py-3 rounded-2xl font-black text-sm text-white bg-gradient-to-r from-emerald-500 to-teal-500 shadow-lg shadow-emerald-500/25 hover:brightness-110 transition">
              {cleared === 0 ? "▶ Start the adventure" : `▶ Continue: ${step.level.title}`}
            </Link>
          )}
          {step?.kind === "chest" && (
            <>
              <Link href={`/play/treasure/${lang}/${step.chest.id}`} className="inline-block mt-5 px-6 py-3 rounded-2xl font-black text-sm text-white bg-gradient-to-r from-emerald-500 to-teal-500 shadow-lg shadow-emerald-500/25 hover:brightness-110 transition">
                {chestsOpened === 0 && cleared === 0 ? "▶ Start here: learn the basics" : `▶ Next lesson: ${step.chest.concept}`}
              </Link>
              <p className="mt-2 text-[11px] text-gray-500 dark:text-gray-400">Lessons come first, then the game puts them to work.</p>
            </>
          )}
          {ready && allDone && <p className="mt-5 text-sm font-black text-amber-500">🏆 Every realm cleared! Replay any level for more stars.</p>}
          {ready && nextChest && step?.kind !== "chest" && (
            <div className="mt-3">
              <Link href={`/play/treasure/${lang}/${nextChest.id}`} className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-black text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 transition">
                <PixelChest tier={nextChest.tier} className="w-6" /> A chest is waiting: {nextChest.title}
              </Link>
            </div>
          )}
        </header>

        {ready && (
          <div className="mt-2 flex items-center justify-center gap-2 text-[11px] text-gray-500 dark:text-gray-400">
            <span>🌱 → 🔥 → 💀 The path gets harder as you level up.</span>
            <button onClick={() => setSkipBasics(!progress.skipBasics)} className="underline underline-offset-2 hover:text-gray-900 dark:hover:text-white">
              {progress.skipBasics ? "Lessons are optional (turn lock back on)" : "Already coding? Unlock everything"}
            </button>
          </div>
        )}

        {/* treasure room */}
        <section className="mt-4 rounded-3xl bg-gradient-to-b from-amber-500/10 to-transparent border border-black/5 dark:border-white/10 p-5" aria-label="Treasure room">
          <div className="flex items-end justify-between">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Treasure room</div>
              <h2 className="text-lg font-black text-gray-900 dark:text-white">🎁 Lesson chests</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">Open a chest to learn a concept, prove it in a coding workspace, then pass the quiz.</p>
            </div>
            <div className="text-xs font-bold text-pink-500">{chestsOpened}/{CHESTS.length}</div>
          </div>
          <div data-testid="play-cheat-first" data-guide="play-cheat" className="mt-3 flex flex-wrap items-center gap-3 rounded-2xl border border-violet-500/30 bg-violet-500/10 px-4 py-3">
            <span className="text-2xl" aria-hidden>📋</span>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-black text-gray-900 dark:text-white">Start with the {lang === "python" ? "Python" : "JavaScript"} cheat sheet <span className="ml-1 text-[9px] font-black uppercase tracking-widest text-violet-600 dark:text-violet-300">Start here</span></div>
              <p className="text-[11px] text-gray-600 dark:text-gray-400">Every chest begins with the part of the cheat sheet it needs, so nothing is a surprise.</p>
            </div>
            <Link href={`/cheatsheet/${lang}?start=1&next=${encodeURIComponent("/play")}`} className="rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2 text-xs font-black text-white hover:brightness-110">🧭 Walk me through it</Link>
          </div>
          {DIFFICULTIES.map((d) => (
            <div key={d} className="mt-4">
              <div className={`inline-block px-2.5 py-0.5 rounded-full border text-[10px] font-black uppercase tracking-widest ${DIFFICULTY_CLASS[d]}`}>{DIFFICULTY_EMOJI[d]} {DIFFICULTY_LABEL[d]}</div>
              <ul className="mt-3 grid grid-cols-5 gap-3">
                {CHESTS.filter((c) => c.level === d).map((c) => {
                  const blockers = ready ? chestLock(progress, lang, c) : [];
                  const open = ready && blockers.length === 0;
                  const got = chestStars(c.id);
                  const inner = (
                    <div className="flex flex-col items-center gap-1">
                      <div className={`relative ${open && got === 0 ? "vp-chest-bob" : ""}`}>
                        <PixelChest tier={c.tier} open={got > 0} locked={!open} className="w-14 drop-shadow-lg" />
                        {!open && <span className="absolute -bottom-1 -right-1 text-xs">🔒</span>}
                        {got > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-400 text-white text-[9px] flex items-center justify-center shadow">✓</span>}
                      </div>
                      <div className="text-[10px] font-bold text-gray-700 dark:text-gray-200 text-center leading-tight">{c.concept}</div>
                      <div className="text-[10px] tracking-widest" aria-label={`${got} of 3 stars`}>
                        {open ? [1, 2, 3].map((n) => <span key={n} className={n <= got ? "text-amber-400" : "text-gray-300 dark:text-gray-700"}>★</span>) : <span className="text-gray-400 tracking-normal text-center block leading-tight">after {blockers[0]?.concept}</span>}
                      </div>
                    </div>
                  );
                  return (
                    <li key={c.id}>
                      {open ? <Link href={`/play/treasure/${lang}/${c.id}`} className="block hover:scale-105 transition-transform" aria-label={`Open ${c.title}`}>{inner}</Link> : <div className="opacity-60 cursor-not-allowed" title={`Open ${blockers.map((b) => b.title).join(" and ")} first`}>{inner}</div>}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </section>

        {/* realms */}
        {REALMS.map((r) => {
          const levels = levelsOf(r.track);
          const realmStars = levels.reduce((n, l) => n + starsOf(l.id), 0);
          const complete = levels.every((l) => starsOf(l.id) > 0);
          return (
            <section key={r.track} className={`mt-6 rounded-3xl bg-gradient-to-b ${r.grad} border border-black/5 dark:border-white/10 p-5`} aria-label={r.title}>
              <div className="flex items-end justify-between">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-widest text-gray-400">{r.skill}</div>
                  <h2 className="text-lg font-black text-gray-900 dark:text-white">{r.emoji} {r.title}</h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400 max-w-sm">{r.blurb}</p>
                </div>
                <div className="text-xs font-bold text-amber-500 whitespace-nowrap">★ {realmStars}/{levels.length * 3}</div>
              </div>

              <ol className="mt-5 space-y-5">
                {levels.map((l, i) => {
                  const stars = starsOf(l.id);
                  const lock = ready ? levelLock(progress, lang, l) : ({ kind: "level" } as const);
                  const unlocked = lock.kind === "none";
                  const learnFirst = lock.kind === "chests" ? lock.missing[0] : null;
                  const offset = [0, 56, 0, -56][i % 4];
                  const node = (
                    <div className="flex flex-col items-center gap-1.5" style={{ transform: `translateX(${offset}px)` }}>
                      <div className={`relative w-16 h-16 rounded-full flex items-center justify-center text-xl font-black text-white bg-gradient-to-br ${unlocked ? r.node : "from-gray-400 to-gray-500 dark:from-gray-600 dark:to-gray-700"} shadow-lg ring-4 ${unlocked ? r.ring : "ring-transparent"} ${unlocked && stars === 0 ? "animate-pulse" : ""}`}>
                        {unlocked ? l.n : "🔒"}
                        {stars > 0 && <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-amber-400 text-white text-[11px] flex items-center justify-center shadow">✓</span>}
                      </div>
                      <div className="text-xs font-bold text-gray-800 dark:text-gray-100 text-center max-w-[140px]">{l.title}</div>
                      <div className="text-[10px] text-gray-500 dark:text-gray-400">{l.concept}</div>
                      <span className={`px-1.5 py-px rounded-full border text-[9px] font-black uppercase tracking-wider ${DIFFICULTY_CLASS[l.level]}`}>{DIFFICULTY_EMOJI[l.level]} {DIFFICULTY_LABEL[l.level]}</span>
                      {learnFirst && <div className="text-[10px] font-bold text-amber-600 dark:text-amber-400 text-center">📖 Learn first: {learnFirst.concept}</div>}
                      <div className="text-sm tracking-widest" aria-label={`${stars} of 3 stars`}>
                        {[1, 2, 3].map((n) => <span key={n} className={n <= stars ? "text-amber-400" : "text-gray-300 dark:text-gray-700"}>★</span>)}
                      </div>
                    </div>
                  );
                  const act = l.act ? ACTS.find((a) => a.id === l.act) : undefined;
                  const actStart = !!act && !levels.some((x) => x.act === l.act && x.n < l.n);
                  return (
                    <Fragment key={l.id}>
                      {actStart && act && (
                        <li className="pt-2" aria-label={`Act ${act.id}: ${act.title}`}>
                          <div className="mx-auto max-w-xs text-center rounded-2xl border border-black/10 dark:border-white/10 bg-white/60 dark:bg-white/[0.04] px-3 py-2">
                            <div className="text-[10px] font-bold uppercase tracking-widest text-violet-500">Act {act.id} · {DIFFICULTY_EMOJI[act.level]} {DIFFICULTY_LABEL[act.level]}</div>
                            <div className="text-sm font-black text-gray-900 dark:text-white">{act.title}</div>
                            <div className="text-[11px] text-gray-500 dark:text-gray-400">{act.blurb}</div>
                          </div>
                        </li>
                      )}
                      <li className="flex justify-center">
                        {unlocked ? <Link href={`/play/quest/${lang}/${l.id}`} className="hover:scale-105 transition-transform" aria-label={`${r.title} level ${l.n}: ${l.title}`}>{node}</Link>
                          : learnFirst ? <Link href={`/play/quest/${lang}/${l.id}`} className="opacity-80 hover:opacity-100 transition" aria-label={`${l.title} is locked: learn ${learnFirst.concept} first`}>{node}</Link>
                          : <div className="opacity-60 cursor-not-allowed" title="Finish the previous level first">{node}</div>}
                      </li>
                    </Fragment>
                  );
                })}
                <li className="flex justify-center">
                  <div className={`flex flex-col items-center gap-1 ${complete ? "" : "opacity-50"}`}>
                    <div className="w-14 h-14 rounded-2xl rotate-45 bg-gradient-to-br from-amber-300 to-orange-500 flex items-center justify-center shadow-lg">
                      <span className="-rotate-45 text-2xl">{complete ? "🏆" : "🎁"}</span>
                    </div>
                    <div className="text-[11px] font-bold text-gray-600 dark:text-gray-300 mt-2">{complete ? `${r.title} cleared!` : "Realm reward"}</div>
                  </div>
                </li>
              </ol>
            </section>
          );
        })}

        {/* game lab */}
        <Link href="/play/lab" className="mt-8 block rounded-3xl p-6 bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white shadow-xl hover:brightness-110 transition">
          <div className="text-[10px] font-bold uppercase tracking-widest text-white/70">Free play</div>
          <div className="text-xl font-black mt-1">🎮 Game Lab: remix and build real games</div>
          <p className="text-sm text-white/80 mt-1">Seven real games you can edit, in {langName} with live graphics: drag sliders, add sprites and sound, finish missions, share your remix.</p>
          <div className="text-xs font-bold mt-3">Open Game Lab →</div>
        </Link>
      </main>
    </div>
  );
}
