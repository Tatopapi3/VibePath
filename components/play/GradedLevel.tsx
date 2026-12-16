"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import CodePlayground from "@/components/practice/CodePlayground";
import GemDash from "./GemDash";
import { REFERENCE_HOOKS, HOOK_NAMES, type GameHooks } from "@/lib/play/gemdash";
import { FORGE_LEVELS, questChallenge, type GradedLevel as GradedLevelData, type Lang } from "@/lib/play/quest";
import { loadPyodideOnce } from "@/lib/practice/runners";

export const forgeKey = (lang: Lang, id: string) => `vp-forge-code:${lang}:${id}`;

const NO_MINE = Object.fromEntries(HOOK_NAMES.map((k) => [k, false])) as Record<keyof GameHooks, boolean>;

/** Turns every Forge function the student has already passed into a callable hook for the live game. */
async function buildHooks(lang: Lang): Promise<{ hooks: GameHooks; mine: Record<keyof GameHooks, boolean> }> {
  const hooks: GameHooks = { ...REFERENCE_HOOKS };
  const mine = { ...NO_MINE };
  for (const lv of FORGE_LEVELS) {
    let code: string | null = null;
    try { code = localStorage.getItem(forgeKey(lang, lv.id)); } catch { /* ignore */ }
    if (!code) continue;
    const name = lv.entry.javascript as keyof GameHooks;
    try {
      if (lang === "javascript") {
        const fn = new Function(`${code}\n;return ${lv.entry.javascript};`)() as (...a: unknown[]) => unknown;
        if (typeof fn !== "function") continue;
        (hooks as unknown as Record<string, unknown>)[name] = fn;
      } else {
        const py = await loadPyodideOnce();
        await py.runPythonAsync(code);
        const proxy = py.globals.get(lv.entry.python) as ((...a: unknown[]) => unknown) | undefined;
        if (typeof proxy !== "function") continue;
        // lists must become real Python lists on the way in, and come back as JS arrays
        (hooks as unknown as Record<string, unknown>)[name] = (...a: unknown[]) => {
          const args = a.map((x) => (Array.isArray(x) && py.toPy ? py.toPy(x) : x));
          try {
            const out = proxy(...args) as { toJs?: () => unknown; destroy?: () => void } | unknown;
            if (out && typeof (out as { toJs?: unknown }).toJs === "function") {
              const js = (out as { toJs: () => unknown }).toJs();
              (out as { destroy?: () => void }).destroy?.();
              return js;
            }
            return out;
          } finally {
            for (const x of args) (x as { destroy?: () => void } | null)?.destroy?.();
          }
        };
      }
      mine[name] = true;
    } catch { /* keep the built-in rule for this piece */ }
  }
  return { hooks, mine };
}

export default function GradedLevel({
  level,
  lang,
  onComplete,
}: {
  level: GradedLevelData;
  lang: Lang;
  onComplete: (stars: number) => number;
}) {
  const challenge = useMemo(() => questChallenge(level, lang), [level, lang]);
  const [passed, setPassed] = useState<{ stars: number; xp: number } | null>(null);
  const [peek, setPeek] = useState(false);
  const [version, setVersion] = useState(0);
  const [game, setGame] = useState<{ hooks: GameHooks; mine: Record<keyof GameHooks, boolean> } | null>(null);
  const [hookError, setHookError] = useState<string | null>(null);

  useEffect(() => { setPassed(null); setPeek(false); setHookError(null); }, [level.id, lang]);

  // the Forge keeps a live game next to the workspace
  useEffect(() => {
    if (level.track !== "forge") return;
    let alive = true;
    void buildHooks(lang).then((g) => { if (alive) setGame(g); });
    return () => { alive = false; };
  }, [level.track, lang, version]);

  const onPassed = useCallback((code: string) => {
    if (level.track === "forge") {
      try { localStorage.setItem(forgeKey(lang, level.id), code); } catch { /* ignore */ }
      setVersion((v) => v + 1);
    }
    const stars = peek ? 1 : 3;
    setPassed({ stars, xp: onComplete(stars) });
  }, [level, lang, peek, onComplete]);

  return (
    <div className="space-y-6">
      {level.usedIn && (
        <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-3 text-xs text-emerald-700 dark:text-emerald-300">
          <b>Where this is used in real life:</b> {level.usedIn}
        </div>
      )}
      <CodePlayground
        embedded
        onExit={() => {}}
        onPassed={onPassed}
        challenges={[{ id: `${level.id}-${lang}`, title: level.title, langSlug: lang, langName: lang === "python" ? "Python" : "JavaScript", langColor: lang === "python" ? "#3b82f6" : "#eab308", language: lang, content: challenge }]}
      />
      <div className="flex flex-wrap items-center gap-3 -mt-3">
        <button onClick={() => setPeek((v) => !v)} className="text-xs font-medium text-gray-500 hover:text-gray-900 dark:hover:text-white">{peek ? "Hide solution" : "Stuck? Peek at a solution (costs stars)"}</button>
      </div>
      {peek && <pre className="rounded-xl bg-gray-900 text-gray-100 text-[12px] leading-relaxed p-3 overflow-x-auto font-mono border border-white/10 -mt-3">{level.solution[lang]}</pre>}
      {passed && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 vp-pop">
          <div className="font-black text-emerald-700 dark:text-emerald-300">
            {level.track === "forge" ? "Your code is now part of the game! " : "Job done! "}{"★".repeat(passed.stars)}{"☆".repeat(3 - passed.stars)}{passed.xp > 0 ? ` +${passed.xp} XP` : ""}
          </div>
          {passed.stars < 3 && <p className="text-xs text-emerald-800/80 dark:text-emerald-200/80 mt-1">Solve it without peeking for all 3 stars.</p>}
        </div>
      )}

      {level.track === "forge" && (
        <section className="rounded-3xl border border-sky-500/20 bg-gradient-to-b from-sky-500/10 to-transparent p-5">
          <h2 className="text-lg font-black text-gray-900 dark:text-white">🎮 Gem Dash, running on your code</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 mb-4">Pass a level and its rule inside this game is replaced with the function you wrote. Play it, or let the bot play.</p>
          {game ? <GemDash hooks={game.hooks} mine={game.mine} onHookError={(m) => setHookError(m)} /> : <p className="text-xs text-gray-400">Loading the game…</p>}
          {hookError && <div className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200">One of your functions failed while the game was running ({hookError}). The game used the built-in rule instead. Check that function with different inputs.</div>}
        </section>
      )}
    </div>
  );
}
