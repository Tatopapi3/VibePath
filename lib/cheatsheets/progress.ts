"use client";

// What the learner has seen of each cheat sheet. Lives in this browser, like the rest of the learning progress.
import { useCallback, useEffect, useState } from "react";

const KEY = "vp-cheats-v1";

export interface CheatProgress {
  /** slug -> section ids the learner has read or been walked through */
  seen: Record<string, string[]>;
  /** slug -> the tutor walkthrough was finished */
  walked: Record<string, boolean>;
  /** slug -> "I know this, skip the intro" */
  skipped: Record<string, boolean>;
}

const EMPTY: CheatProgress = { seen: {}, walked: {}, skipped: {} };

function read(): CheatProgress {
  try { return { ...EMPTY, ...(JSON.parse(localStorage.getItem(KEY) || "{}") as Partial<CheatProgress>) }; } catch { return { ...EMPTY }; }
}

/** True once the learner has done the walkthrough or chose to skip it (used to decide whether to offer it first). */
export const cheatSheetHandled = (p: CheatProgress, slug: string) => !!p.walked[slug] || !!p.skipped[slug] || (p.seen[slug]?.length ?? 0) >= 3;

export function useCheatProgress() {
  const [progress, setProgress] = useState<CheatProgress>(EMPTY);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setProgress(read());
    setReady(true);
    const onStorage = (e: StorageEvent) => { if (e.key === KEY) setProgress(read()); };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const save = useCallback((fn: (p: CheatProgress) => CheatProgress) => {
    const next = fn(read());
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode */ }
    setProgress(next);
  }, []);

  const markSeen = useCallback((slug: string, section: string) => save((p) => (p.seen[slug]?.includes(section) ? p : { ...p, seen: { ...p.seen, [slug]: [...(p.seen[slug] ?? []), section] } })), [save]);
  const markWalked = useCallback((slug: string) => save((p) => ({ ...p, walked: { ...p.walked, [slug]: true } })), [save]);
  const markSkipped = useCallback((slug: string) => save((p) => ({ ...p, skipped: { ...p.skipped, [slug]: true } })), [save]);
  return { progress, ready, markSeen, markWalked, markSkipped };
}
