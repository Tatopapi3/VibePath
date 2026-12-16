// Code Quest content: three realms.
//   duel  - Duel Arena: write the decision function Kai fights with
//   forge - Game Forge: write one piece of a playable game per level
//   shop  - Workshop: real-world functions that return values
// Content lives in quest.json (generated and execution-verified, see tests/quest.test.ts).
import raw from "./quest.json";
import type { ChallengeContent } from "@/lib/content/types";
import type { Biome, DuelCfg, MonsterKey } from "./duel";
import type { Difficulty } from "./difficulty";

export type Lang = "python" | "javascript";
export type Track = "duel" | "forge" | "shop";

export interface PerLang<T> {
  python: T;
  javascript: T;
}

export const XP_PER_STAR = 10;

export interface Act {
  id: number;
  title: string;
  biome: Biome;
  blurb: string;
  level: Difficulty;
}

export const ACTS: Act[] = [
  { id: 1, title: "Snow Trail", biome: "snow", blurb: "Return values, decisions and your first boss", level: "beginner" },
  { id: 2, title: "Frozen Forest", biome: "forest", blurb: "Constants, state, lists, loops and helpers", level: "medium" },
  { id: 3, title: "Crystal Caves", biome: "cave", blurb: "Dictionaries, memory and classes", level: "hard" },
];

export interface QuestTest {
  d: string;
  py: { i: string; o: string };
  js: { i: string; o: string };
}

export interface DialogueLine {
  /** Who is speaking: Kai, the sensei, or a monster (shown with its sprite). */
  who: "kai" | "sensei" | MonsterKey;
  text: string;
  /** Display name for monsters (defaults to a capitalised `who`). */
  name?: string;
}

interface QuestBase {
  id: string;
  track: Track;
  n: number;
  title: string;
  concept: string;
  story: string;
  goal: string;
  /** Name of the function the student writes, per language. */
  entry: PerLang<string>;
  lesson: PerLang<string>;
  starter: PerLang<string>;
  solution: PerLang<string>;
  hint: PerLang<string> | string[];
  /** Beginner, medium or hard. */
  level: Difficulty;
  /** Lesson chests that must be opened before this level (see lib/play/path.ts). */
  needs: number[];
  /** Duel Arena act (1-3). */
  act?: number;
  /** Short story scene shown beside the lesson. */
  dialogue?: DialogueLine[];
  /** A concrete experiment for the student to run ("change X and watch the log"). */
  tryIt?: string;
}

export interface DuelLevel extends QuestBase {
  track: "duel";
  cfg: DuelCfg;
  /** Turns for the 3-star bonus. */
  par: number;
  /** Fraction of max HP Kai must keep for the second star (default 0.5). */
  hpStar?: number;
  hint: PerLang<string>;
}

export interface GradedLevel extends QuestBase {
  track: "forge" | "shop";
  instructions: string;
  tests: QuestTest[];
  hint: string[];
  /** Forge only: which game rule this function drives. */
  effect?: "points" | "collision" | "speed" | "lives" | "spawn" | "column" | "combo" | "scores";
  /** Where this shows up in real software (Workshop and Forge). */
  usedIn?: string;
}

export type QuestLevel = DuelLevel | GradedLevel;

const data = raw as unknown as { duel: DuelLevel[]; forge: GradedLevel[]; shop: GradedLevel[] };
export const DUEL_LEVELS = data.duel;
export const FORGE_LEVELS = data.forge;
export const SHOP_LEVELS = data.shop;
export const ALL_LEVELS: QuestLevel[] = [...DUEL_LEVELS, ...FORGE_LEVELS, ...SHOP_LEVELS];

export const levelById = (id: string): QuestLevel | undefined => ALL_LEVELS.find((l) => l.id === id);
export const levelsOf = (t: Track): QuestLevel[] => ALL_LEVELS.filter((l) => l.track === t);

export interface Realm {
  track: Track;
  title: string;
  emoji: string;
  blurb: string;
  skill: string;
  grad: string;
  ring: string;
  node: string;
}

export const REALMS: Realm[] = [
  { track: "duel", title: "Duel Arena", emoji: "⚔️", blurb: "Fight monsters with code. You write the decisions, Kai does the fighting.", skill: "Decisions, booleans, loops", grad: "from-rose-500/15 to-orange-500/5", ring: "ring-rose-400/40", node: "from-rose-400 to-red-600" },
  { track: "forge", title: "Game Forge", emoji: "🛠️", blurb: "Build a real game one piece at a time, then play it with your own code.", skill: "Functions, math, game logic", grad: "from-sky-500/15 to-indigo-500/5", ring: "ring-sky-400/40", node: "from-sky-400 to-blue-600" },
  { track: "shop", title: "Workshop", emoji: "🧰", blurb: "Solve real-world problems: totals, forms, data cleaning, inventory.", skill: "Strings, lists, dictionaries", grad: "from-emerald-500/15 to-teal-500/5", ring: "ring-emerald-400/40", node: "from-emerald-400 to-green-600" },
];

/** Level n is unlocked once level n-1 of the same realm has at least one star. */
export function isLevelUnlocked(stars: Record<string, number>, lang: Lang, level: QuestLevel): boolean {
  if (level.n === 1) return true;
  const prev = levelsOf(level.track).find((l) => l.n === level.n - 1);
  return !prev || (stars[`${lang}:${prev.id}`] ?? 0) > 0;
}

export const questsCleared = (stars: Record<string, number>, lang: Lang) =>
  ALL_LEVELS.filter((l) => (stars[`${lang}:${l.id}`] ?? 0) > 0).length;

/** Builds the ChallengeContent the shared CodePlayground/grader understands. */
export function questChallenge(level: GradedLevel, lang: Lang): ChallengeContent {
  const key = lang === "python" ? "py" : "js";
  return {
    description: level.goal,
    instructions: level.instructions.replace(/`/g, ""),
    starterCode: level.starter[lang],
    language: lang,
    testCases: level.tests.map((t, i) => ({ id: `t${i + 1}`, description: t.d, input: t[key].i, expected: t[key].o })),
    hints: level.hint,
  };
}
