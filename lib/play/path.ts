// The learning path: lessons first, then the game that practises them. Every chest and quest level names the
// chests it needs ("needs"), so a newcomer meets variables before functions and loops before the loop boss.
import { CHESTS, chestById, type Chest } from "./chests";
import { DIFFICULTIES } from "./difficulty";
import { ALL_LEVELS, REALMS, isLevelUnlocked, levelsOf, type Lang, type QuestLevel } from "./quest";
import { chestKey, type PlayProgress } from "./progress";

type Gate = Pick<PlayProgress, "stars" | "chests" | "skipBasics">;

export const chestOpened = (p: Gate, lang: Lang, id: number) => (p.chests[chestKey(lang, id)] ?? 0) > 0;

/** Chests still to open (only the direct prerequisites). Empty when "Already coding?" is on. */
export function missingChests(p: Gate, lang: Lang, needs: number[]): Chest[] {
  if (p.skipBasics) return [];
  return needs.filter((id) => !chestOpened(p, lang, id)).map((id) => chestById(id)!).filter(Boolean);
}

export type Lock = { kind: "none" } | { kind: "level" } | { kind: "chests"; missing: Chest[] };

/** Why a quest level is locked: the previous level, or lesson chests that teach what it uses. */
export function levelLock(p: Gate, lang: Lang, level: QuestLevel): Lock {
  if ((p.stars[`${lang}:${level.id}`] ?? 0) > 0) return { kind: "none" }; // never lock what you already cleared
  if (!isLevelUnlocked(p.stars, lang, level)) return { kind: "level" };
  const missing = missingChests(p, lang, level.needs);
  return missing.length ? { kind: "chests", missing } : { kind: "none" };
}

/** A chest is open once its prerequisite chests are. */
export function chestLock(p: Gate, lang: Lang, chest: Chest): Chest[] {
  if (chestOpened(p, lang, chest.id)) return [];
  return missingChests(p, lang, chest.needs);
}

export type NextStep = { kind: "chest"; chest: Chest } | { kind: "level"; level: QuestLevel } | null;

/** What to do next: the easiest unfinished level (beginner before medium before hard), or the lesson chest in its way. */
export function nextStep(p: Gate, lang: Lang): NextStep {
  const rank = (l: QuestLevel) => DIFFICULTIES.indexOf(l.level);
  const level = REALMS.flatMap((r) => levelsOf(r.track))
    .filter((l) => (p.stars[`${lang}:${l.id}`] ?? 0) === 0 && isLevelUnlocked(p.stars, lang, l))
    .sort((a, b) => rank(a) - rank(b))[0]; // stable: ties keep realm order, then level order
  if (!level) return null;
  const lock = levelLock(p, lang, level);
  if (lock.kind !== "chests") return { kind: "level", level };
  return { kind: "chest", chest: firstOpenable(p, lang, lock.missing[0]) };
}

/** Follows prerequisites down to a chest that can be opened right now. */
function firstOpenable(p: Gate, lang: Lang, chest: Chest): Chest {
  const blockers = chestLock(p, lang, chest);
  return blockers.length ? firstOpenable(p, lang, blockers[0]) : chest;
}

export const levelsCleared = (p: Gate, lang: Lang) => ALL_LEVELS.filter((l) => (p.stars[`${lang}:${l.id}`] ?? 0) > 0).length;
export const chestsOpenedCount = (p: Gate, lang: Lang) => CHESTS.filter((c) => chestOpened(p, lang, c.id)).length;
