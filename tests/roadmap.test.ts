import { describe, expect, it } from "vitest";
import { AI_ENGINEER_SUMMARY } from "@/lib/roadmap/summary";
import { DAY_LABELS, TRACKS, dayHref, getTrack, neighbours, phaseStyle, phasesOf, progressKey, studyDays } from "@/lib/roadmap/tracks";

const ai = getTrack("ai-engineer")!;

describe("roadmap data", () => {
  it("has a live AI Engineer track and a placeholder for AI Product Engineer", () => {
    expect(ai.status).toBe("live");
    const pe = getTrack("ai-product-engineer")!;
    expect(pe.status).toBe("coming-soon");
    expect(pe.weeks).toHaveLength(0);
    expect(new Set(TRACKS.map((t) => t.id)).size).toBe(TRACKS.length);
  });

  it("weeks are numbered 1..N, each has 7 days numbered 1..7, and every phase has a colour", () => {
    expect(ai.weeks.map((w) => w.week)).toEqual(ai.weeks.map((_, i) => i + 1));
    for (const w of ai.weeks) {
      expect(w.days.map((d) => d.day), `week ${w.week}`).toEqual([1, 2, 3, 4, 5, 6, 7]);
      expect(w.theme && w.goal && w.phase, `week ${w.week}`).toBeTruthy();
    }
    for (const p of phasesOf(ai)) expect(phaseStyle(p).dot, p).not.toBe("bg-gray-500");
    expect(DAY_LABELS).toHaveLength(7);
  });

  it("every study day has a title, a task and a real lesson; rest days are empty", () => {
    for (const w of ai.weeks)
      for (const d of w.days) {
        if (d.status === "rest") { expect(d.title).toBe(""); continue; }
        expect(d.title.length, `w${w.week}d${d.day}`).toBeGreaterThan(2);
        expect(d.description?.length ?? 0, `w${w.week}d${d.day} description`).toBeGreaterThan(10);
        expect(d.content?.length ?? 0, `w${w.week}d${d.day} content`).toBeGreaterThan(80);
      }
  });

  it("resource links are https, labelled and not repeated within a day", () => {
    for (const { week, day } of studyDays(ai)) {
      const urls = (day.resources ?? []).map((r) => r.url);
      for (const r of day.resources ?? []) {
        expect(r.url, `w${week.week}d${day.day}`).toMatch(/^https:\/\/[^\s]+$/);
        expect(r.label.length).toBeGreaterThan(2);
      }
      expect(new Set(urls).size, `w${week.week}d${day.day}`).toBe(urls.length);
    }
  });

  it("does not teach retired model IDs", () => {
    const all = JSON.stringify(ai.weeks);
    expect(all).not.toMatch(/claude-(sonnet|opus|haiku)-4/);
    expect(all).not.toMatch(/claude-3/);
  });

  it("the landing-page summary matches the real data", () => {
    const days = ai.weeks.flatMap((w) => w.days);
    expect(AI_ENGINEER_SUMMARY).toEqual({
      weeks: ai.weeks.length,
      phases: phasesOf(ai).length,
      lessons: days.filter((d) => d.status !== "rest").length,
      checkpoints: days.filter((d) => d.status === "checkpoint").length,
    });
  });
});

describe("roadmap navigation", () => {
  it("steps through every study day in order, with no gaps and no loops", () => {
    const list = studyDays(ai);
    let cur = list[0];
    let seen = 1;
    expect(neighbours(ai, cur.week.week, cur.day.day).prev).toBeNull();
    for (;;) {
      const nb = neighbours(ai, cur.week.week, cur.day.day);
      expect(nb.total).toBe(list.length);
      if (!nb.next) break;
      expect([nb.next.week.week, nb.next.day.day]).toEqual([list[seen].week.week, list[seen].day.day]);
      cur = nb.next;
      seen++;
    }
    expect(seen).toBe(list.length);
  });

  it("builds stable URLs and progress keys", () => {
    expect(dayHref("ai-engineer", 3, 2)).toBe("/roadmap/ai-engineer/3/2");
    expect(progressKey("ai-engineer", 3, 2)).toBe("ai-engineer:3:2");
    expect(neighbours(ai, 99, 1).index).toBe(-1);
  });
});
