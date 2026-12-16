// Code Quest progress lives in this browser (same no-login model as the rest of VibePath).
import { useCallback, useEffect, useState } from "react";
import { XP_PER_STAR, type Lang } from "./quest";
import { XP_PER_CHEST_STAR } from "./chests";

const KEY = "vp-play-v1";

export interface PlayProgress {
  stars: Record<string, number>; // "python:duel-3" -> 1..3
  xp: number;
  streak: number;
  lastDay: string; // YYYY-MM-DD
  labDone: string[];
  /** "python:3" -> 2..3 stars once a treasure chest is opened (lesson, code and quiz done). */
  chests: Record<string, number>;
  /** "Already coding?" - ignores the lesson-chest prerequisites. */
  skipBasics: boolean;
}

const EMPTY: PlayProgress = { stars: {}, xp: 0, streak: 0, lastDay: "", labDone: [], chests: {}, skipBasics: false };

const today = () => new Date().toISOString().slice(0, 10);
const yesterday = () => new Date(Date.now() - 86400000).toISOString().slice(0, 10);

function read(): PlayProgress {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...EMPTY };
    return { ...EMPTY, ...(JSON.parse(raw) as Partial<PlayProgress>) };
  } catch {
    return { ...EMPTY };
  }
}

export const starKey = (lang: Lang, id: string | number) => `${lang}:${id}`;
export const chestKey = (lang: Lang, id: number) => `${lang}:${id}`;

export function usePlayProgress() {
  const [progress, setProgress] = useState<PlayProgress>(EMPTY);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setProgress(read());
    setReady(true);
  }, []);

  const save = useCallback((next: PlayProgress) => {
    setProgress(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* private mode: progress just won't persist */
    }
  }, []);

  /** Records a finished level; returns the XP earned (only for new stars). */
  const complete = useCallback(
    (lang: Lang, id: string | number, stars: number): number => {
      const cur = read();
      const k = starKey(lang, id);
      const before = cur.stars[k] ?? 0;
      const gained = Math.max(0, stars - before) * XP_PER_STAR + (before === 0 ? XP_PER_STAR : 0);
      const day = today();
      const streak = cur.lastDay === day ? cur.streak : cur.lastDay === yesterday() ? cur.streak + 1 : 1;
      save({ ...cur, stars: { ...cur.stars, [k]: Math.max(before, stars) }, xp: cur.xp + gained, streak, lastDay: day });
      return gained;
    },
    [save]
  );

  /** Records an opened chest; returns the XP earned (only for new stars). */
  const completeChest = useCallback(
    (lang: Lang, id: number, stars: number): number => {
      const cur = read();
      const k = chestKey(lang, id);
      const before = cur.chests[k] ?? 0;
      const gained = Math.max(0, stars - before) * XP_PER_CHEST_STAR + (before === 0 ? XP_PER_CHEST_STAR : 0);
      const day = today();
      const streak = cur.lastDay === day ? cur.streak : cur.lastDay === yesterday() ? cur.streak + 1 : 1;
      save({ ...cur, chests: { ...cur.chests, [k]: Math.max(before, stars) }, xp: cur.xp + gained, streak, lastDay: day });
      return gained;
    },
    [save]
  );

  const markLab = useCallback(
    (id: string, xp = 15) => {
      const cur = read();
      if (cur.labDone.includes(id)) return;
      save({ ...cur, labDone: [...cur.labDone, id], xp: cur.xp + xp });
    },
    [save]
  );

  const setSkipBasics = useCallback(
    (skip: boolean) => {
      save({ ...read(), skipBasics: skip });
    },
    [save]
  );

  return { progress, ready, complete, completeChest, markLab, setSkipBasics };
}
