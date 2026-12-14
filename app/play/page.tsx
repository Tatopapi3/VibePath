"use client";

import { Fragment, useEffect, useState } from "react";
import Link from "next/link";
import ThemeToggle from "@/components/ui/ThemeToggle";
import PixelChest from "@/components/play/PixelChest";
import { CHESTS, chestsAfter } from "@/lib/play/chests";
import { LEVELS, WORLDS, type Lang } from "@/lib/play/levels";
import { chestKey, isUnlocked, starKey, usePlayProgress } from "@/lib/play/progress";
import { useTutorContext } from "@/lib/tutor/useTutorContext";

const WORLD_STYLE: Record<string, { bg: string; node: string; ring: string }> = {
  snow: { bg: "from-sky-500/15 to-indigo-500/5", node: "from-sky-400 to-blue-600", ring: "ring-sky-400/40" },
  forest: { bg: "from-emerald-500/15 to-lime-500/5", node: "from-emerald-400 to-green-600", ring: "ring-emerald-400/40" },
  cave: { bg: "from-fuchsia-500/15 to-violet-500/5", node: "from-fuchsia-400 to-violet-600", ring: "ring-fuchsia-400/40" },
};

export default function PlayHome() {
  const { progress, ready } = usePlayProgress();
  const [lang, setLang] = useState<Lang>("python");
  useTutorContext("play", "Code Quest map");

  useEffect(() => {
    try { const s = localStorage.getItem("vp-play-lang"); if (s === "python" || s === "javascript") setLang(s); } catch { /* ignore */ }
  }, []);
  const pick = (l: Lang) => { setLang(l); try { localStorage.setItem("vp-play-lang", l); } catch { /* ignore */ } };

  const totalStars = LEVELS.reduce((n, l) => n + (progress.stars[starKey(lang, l.id)] ?? 0), 0);
  const done = LEVELS.filter((l) => (progress.stars[starKey(lang, l.id)] ?? 0) > 0).length;
  const chestsOpened = CHESTS.filter((c) => (progress.chests[chestKey(lang, c.id)] ?? 0) > 0).length;
  const nextChest = CHESTS.find((c) => isUnlocked(progress, lang, c.after) && (progress.chests[chestKey(lang, c.id)] ?? 0) === 0);
  const nextLevel = LEVELS.find((l) => (progress.stars[starKey(lang, l.id)] ?? 0) === 0) ?? LEVELS[LEVELS.length - 1];

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <nav className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-black/5 dark:border-white/5">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center text-sm font-bold text-white">V</div>
          <span className="font-bold text-gray-900 dark:text-white tracking-tight">VibePath</span>
        </Link>
        <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
          <Link href="/learn" className="hover:text-gray-900 dark:hover:text-white">Learn</Link>
          <Link href="/practice" className="hover:text-gray-900 dark:hover:text-white">Practice</Link>
          <ThemeToggle />
        </div>
      </nav>

      <main className="max-w-2xl mx-auto px-4 pb-24">
        {/* stats bar */}
        <div className="sticky top-0 z-10 -mx-4 px-4 py-3 bg-white/85 dark:bg-gray-950/85 backdrop-blur border-b border-black/5 dark:border-white/5 flex items-center justify-between gap-3 text-sm font-black">
          <div className="inline-flex rounded-full bg-black/5 dark:bg-white/10 p-1 text-xs" role="tablist" aria-label="Language">
            {(["python", "javascript"] as Lang[]).map((l) => (
              <button key={l} role="tab" aria-selected={lang === l} onClick={() => pick(l)} className={`px-3 py-1.5 rounded-full font-bold transition ${lang === l ? "bg-gradient-to-r from-violet-500 to-fuchsia-600 text-white shadow" : "text-gray-500 dark:text-gray-400"}`}>
                {l === "python" ? "🐍 Python" : "🟨 JavaScript"}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-4">
            <span className="text-orange-500" title="Day streak">🔥 {ready ? progress.streak : 0}</span>
            <span className="text-amber-500" title="Stars">★ {totalStars}/{LEVELS.length * 3}</span>
            <span className="text-pink-500" title="Treasure chests opened">🎁 {ready ? chestsOpened : 0}/{CHESTS.length}</span>
            <span className="text-violet-500" title="XP">⚡ {ready ? progress.xp : 0}</span>
          </div>
        </div>

        <header className="text-center pt-8 pb-6">
          <h1 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white tracking-tight">
            Code <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">Quest</span>
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2 text-sm max-w-md mx-auto">
            Help Kai the ninja find the way home by writing real {lang === "python" ? "Python" : "JavaScript"}. Every level teaches one idea.
          </p>
          <Link href={`/play/${lang}/${nextLevel.id}`} className="inline-block mt-5 px-6 py-3 rounded-2xl font-black text-sm text-white bg-gradient-to-r from-emerald-500 to-teal-500 shadow-lg shadow-emerald-500/25 hover:brightness-110 transition">
            {done === 0 ? "▶ Start the adventure" : done === LEVELS.length ? "↻ Replay a level" : `▶ Continue: ${nextLevel.title}`}
          </Link>
          {ready && nextChest && (
            <div className="mt-4">
              <Link href={`/play/treasure/${lang}/${nextChest.id}`} className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-black text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 transition">
                <PixelChest tier={nextChest.tier} className="w-6" /> A chest is waiting: {nextChest.title}
              </Link>
            </div>
          )}
        </header>

        {/* path */}
        {WORLDS.map((w) => {
          const st = WORLD_STYLE[w.biome];
          const levels = LEVELS.filter((l) => l.world === w.id);
          const worldStars = levels.reduce((n, l) => n + (progress.stars[starKey(lang, l.id)] ?? 0), 0);
          const complete = levels.every((l) => (progress.stars[starKey(lang, l.id)] ?? 0) > 0);
          return (
            <section key={w.id} className={`mt-6 rounded-3xl bg-gradient-to-b ${st.bg} border border-black/5 dark:border-white/10 p-5`}>
              <div className="flex items-end justify-between">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-widest text-gray-400">World {w.id}</div>
                  <h2 className="text-lg font-black text-gray-900 dark:text-white">{w.title}</h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{w.blurb}</p>
                </div>
                <div className="text-xs font-bold text-amber-500">★ {worldStars}/{levels.length * 3}</div>
              </div>

              <ol className="mt-5 space-y-5">
                {levels.map((l, i) => {
                  const stars = progress.stars[starKey(lang, l.id)] ?? 0;
                  const unlocked = ready && isUnlocked(progress, lang, l.id);
                  const offset = [0, 56, 0, -56][i % 4];
                  const node = (
                    <div className="flex flex-col items-center gap-1.5" style={{ transform: `translateX(${offset}px)` }}>
                      <div className={`relative w-16 h-16 rounded-full flex items-center justify-center text-xl font-black text-white bg-gradient-to-br ${unlocked ? st.node : "from-gray-400 to-gray-500 dark:from-gray-600 dark:to-gray-700"} shadow-lg ring-4 ${unlocked ? st.ring : "ring-transparent"} ${unlocked && stars === 0 ? "animate-pulse" : ""}`}>
                        {unlocked ? l.id : "🔒"}
                        {stars > 0 && <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-amber-400 text-white text-[11px] flex items-center justify-center shadow">✓</span>}
                      </div>
                      <div className="text-xs font-bold text-gray-800 dark:text-gray-100 text-center">{l.title}</div>
                      <div className="text-[10px] text-gray-500 dark:text-gray-400">{l.concept}</div>
                      <div className="text-sm tracking-widest" aria-label={`${stars} of 3 stars`}>
                        {[1, 2, 3].map((n) => <span key={n} className={n <= stars ? "text-amber-400" : "text-gray-300 dark:text-gray-700"}>★</span>)}
                      </div>
                    </div>
                  );
                  return (
                    <Fragment key={l.id}>
                      <li className="flex justify-center">
                        {unlocked ? <Link href={`/play/${lang}/${l.id}`} className="hover:scale-105 transition-transform">{node}</Link> : <div className="opacity-60 cursor-not-allowed" title="Finish the previous level first">{node}</div>}
                      </li>
                      {chestsAfter(l.id).map((c) => {
                        const open = ready && (progress.stars[starKey(lang, c.after)] ?? 0) > 0;
                        const got = progress.chests[chestKey(lang, c.id)] ?? 0;
                        const inner = (
                          <div className="flex flex-col items-center gap-1">
                            <div className={`relative ${open && got === 0 ? "vp-chest-bob" : ""}`}>
                              <PixelChest tier={c.tier} open={got > 0} locked={!open} className="w-20 drop-shadow-lg" />
                              {!open && <span className="absolute -bottom-1 -right-1 text-base">🔒</span>}
                              {got > 0 && <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-amber-400 text-white text-[11px] flex items-center justify-center shadow">✓</span>}
                            </div>
                            <div className="text-xs font-bold text-gray-800 dark:text-gray-100 text-center">{c.title}</div>
                            <div className="text-[10px] text-gray-500 dark:text-gray-400">{c.concept}</div>
                            <div className="text-sm tracking-widest" aria-label={`${got} of 3 stars`}>
                              {[1, 2, 3].map((n) => <span key={n} className={n <= got ? "text-amber-400" : "text-gray-300 dark:text-gray-700"}>★</span>)}
                            </div>
                          </div>
                        );
                        return (
                          <li key={`chest-${c.id}`} className="flex justify-center">
                            {open ? <Link href={`/play/treasure/${lang}/${c.id}`} className="hover:scale-105 transition-transform" aria-label={`Open ${c.title}`}>{inner}</Link> : <div className="opacity-60 cursor-not-allowed" title={`Clear level ${c.after} to unlock`}>{inner}</div>}
                          </li>
                        );
                      })}
                    </Fragment>
                  );
                })}
                <li className="flex justify-center">
                  <div className={`flex flex-col items-center gap-1 ${complete ? "" : "opacity-50"}`}>
                    <div className="w-14 h-14 rounded-2xl rotate-45 bg-gradient-to-br from-amber-300 to-orange-500 flex items-center justify-center shadow-lg">
                      <span className="-rotate-45 text-2xl">{complete ? "🏆" : "🎁"}</span>
                    </div>
                    <div className="text-[11px] font-bold text-gray-600 dark:text-gray-300 mt-2">{complete ? `${w.title} cleared!` : "Checkpoint"}</div>
                  </div>
                </li>
              </ol>
            </section>
          );
        })}

        {/* game lab */}
        <Link href="/play/lab" className="mt-8 block rounded-3xl p-6 bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white shadow-xl hover:brightness-110 transition">
          <div className="text-[10px] font-bold uppercase tracking-widest text-white/70">Unlocks after you learn the basics (or just dive in)</div>
          <div className="text-xl font-black mt-1">🎮 Game Lab: build your own games</div>
          <p className="text-sm text-white/80 mt-1">Edit a real, running game in {lang === "python" ? "Python" : "JavaScript"}: change the rules, the speed, the score, and watch it update.</p>
          <div className="text-xs font-bold mt-3">Open Game Lab →</div>
        </Link>
      </main>
    </div>
  );
}
