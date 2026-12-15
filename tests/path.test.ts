import { describe, expect, it } from "vitest";
import { CHESTS, chestById } from "@/lib/play/chests";
import { chestKey, type PlayProgress } from "@/lib/play/progress";
import { chestLock, levelLock, nextStep } from "@/lib/play/path";
import { ACTS, ALL_LEVELS, DUEL_LEVELS, REALMS, levelsOf, type Lang } from "@/lib/play/quest";
import { DIFFICULTIES } from "@/lib/play/difficulty";

const fresh = (over: Partial<PlayProgress> = {}): PlayProgress => ({ stars: {}, xp: 0, streak: 0, lastDay: "", labDone: [], chests: {}, skipBasics: false, ...over });
const lang: Lang = "python";

describe("learning path", () => {
  it("every level has a difficulty and prerequisites that exist; acts map to beginner/medium/hard", () => {
    for (const l of ALL_LEVELS) {
      expect(DIFFICULTIES, l.id).toContain(l.level);
      for (const n of l.needs) expect(chestById(n), `${l.id} needs chest ${n}`).toBeTruthy();
    }
    expect(ACTS.map((a) => a.level)).toEqual(["beginner", "medium", "hard"]);
  });

  it("a level is never rated easier than the lessons it needs, and realms never get easier as you go", () => {
    const rank = (d: string) => DIFFICULTIES.indexOf(d as (typeof DIFFICULTIES)[number]);
    for (const l of ALL_LEVELS) for (const n of l.needs) expect(rank(l.level), `${l.id} needs ${chestById(n)!.title}`).toBeGreaterThanOrEqual(rank(chestById(n)!.level));
    for (const r of REALMS) {
      const ranks = levelsOf(r.track).map((l) => rank(l.level));
      expect(ranks, r.title).toEqual([...ranks].sort((a, b) => a - b));
    }
    // the whole game spans all three tiers
    expect(new Set(ALL_LEVELS.map((l) => l.level)).size).toBe(3);
  });

  it("a brand-new player starts with the First Spell chest, not with functions in the Duel Arena", () => {
    const p = fresh();
    expect(levelLock(p, lang, DUEL_LEVELS[0]).kind).toBe("chests");
    expect(chestLock(p, lang, CHESTS[0])).toEqual([]);
    const step = nextStep(p, lang);
    expect(step?.kind).toBe("chest");
    expect(step?.kind === "chest" && step.chest.concept).toBe("Your first function");
  });

  it("opening the basics unlocks the first level; loops come only after the loops and lists chests", () => {
    const open = (ids: number[]) => fresh({ chests: Object.fromEntries(ids.map((i) => [chestKey(lang, i), 2])) });
    expect(levelLock(open([11, 1, 2]), lang, DUEL_LEVELS[0]).kind).toBe("none");
    expect(levelLock(open([11, 1]), lang, DUEL_LEVELS[0]).kind).toBe("chests");
    const loopLevel = DUEL_LEVELS.find((l) => l.concept === "Loops over lists")!;
    const done = fresh({ stars: Object.fromEntries(DUEL_LEVELS.filter((l) => l.n < loopLevel.n).map((l) => [`${lang}:${l.id}`, 3])) });
    const lock = levelLock(done, lang, loopLevel);
    expect(lock.kind).toBe("chests");
    expect(lock.kind === "chests" && lock.missing.map((c) => c.concept)).toEqual(["Lists / arrays", "Loops"]);
  });

  it("chests are per language", () => {
    const p = fresh({ chests: { [chestKey("javascript", 11)]: 3 } });
    expect(chestLock(p, "python", chestById(1)!).length).toBe(1);
    expect(chestLock(p, "javascript", chestById(1)!).length).toBe(0);
  });

  it("'Already coding?' ignores every chest prerequisite", () => {
    const p = fresh({ skipBasics: true });
    expect(levelLock(p, lang, DUEL_LEVELS[0]).kind).toBe("none");
    for (const c of CHESTS) expect(chestLock(p, lang, c)).toEqual([]);
    expect(nextStep(p, lang)?.kind).toBe("level");
  });

  it("levels you already cleared never lock again", () => {
    const p = fresh({ stars: { [`${lang}:duel-1`]: 2 } });
    expect(levelLock(p, lang, DUEL_LEVELS[0]).kind).toBe("none");
  });

  it("the whole path can be completed: following nextStep opens every chest it needs and clears every level", () => {
    let p = fresh();
    for (let guard = 0; guard < 200; guard++) {
      const step = nextStep(p, lang);
      if (!step) break;
      p = step.kind === "chest" ? { ...p, chests: { ...p.chests, [chestKey(lang, step.chest.id)]: 2 } } : { ...p, stars: { ...p.stars, [`${lang}:${step.level.id}`]: 3 } };
    }
    expect(nextStep(p, lang)).toBeNull();
    for (const r of REALMS) for (const l of levelsOf(r.track)) expect(p.stars[`${lang}:${l.id}`], l.id).toBe(3);
  });

  it("the easiest unfinished level always comes next, across realms (beginner before medium before hard)", () => {
    let p = fresh({ skipBasics: true });
    const order: string[] = [];
    for (let guard = 0; guard < 200; guard++) {
      const step = nextStep(p, lang);
      if (!step) break;
      if (step.kind !== "level") throw new Error("skipBasics should never ask for a chest");
      order.push(step.level.level);
      p = { ...p, stars: { ...p.stars, [`${lang}:${step.level.id}`]: 3 } };
    }
    const rank = (d: string) => DIFFICULTIES.indexOf(d as (typeof DIFFICULTIES)[number]);
    expect(order.map(rank)).toEqual(order.map(rank).sort((a, b) => a - b));
    expect(order).toHaveLength(ALL_LEVELS.length);
  });

  it("the path alternates lessons and games: no more than a few lessons in a row before a level", () => {
    let p = fresh();
    let streak = 0, worst = 0;
    for (let guard = 0; guard < 200; guard++) {
      const step = nextStep(p, lang);
      if (!step) break;
      if (step.kind === "chest") { streak++; worst = Math.max(worst, streak); p = { ...p, chests: { ...p.chests, [chestKey(lang, step.chest.id)]: 2 } }; }
      else { streak = 0; p = { ...p, stars: { ...p.stars, [`${lang}:${step.level.id}`]: 3 } }; }
    }
    expect(worst).toBeLessThanOrEqual(4);
  });
});
