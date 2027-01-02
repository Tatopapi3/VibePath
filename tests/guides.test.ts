import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { useTutorStore, type Guide } from "@/lib/tutor/store";
import * as pageGuides from "@/lib/tutor/pageGuides";
import { buildSheetGuide, sectionDetail } from "@/components/cheatsheet/CheatSheetView";
import { CHEATSHEETS } from "@/lib/cheatsheets";

const make = (n: number, hooks: Partial<Guide> = {}): Guide => ({ id: "g", title: "G", steps: Array.from({ length: n }, (_, i) => ({ id: `s${i}`, say: [`step ${i}`] })), ...hooks });

describe("tutor guide engine", () => {
  beforeEach(() => useTutorStore.setState({ guide: null, stepIndex: 0, open: false, pageGuide: null }));

  it("starting opens the tutor on the first step and calls onStep", () => {
    const onStep = vi.fn();
    useTutorStore.getState().startGuide(make(3, { onStep }));
    const s = useTutorStore.getState();
    expect(s.open).toBe(true);
    expect(s.stepIndex).toBe(0);
    expect(onStep).toHaveBeenCalledWith(0, expect.objectContaining({ id: "s0" }));
  });

  it("next and back move through the steps and stay inside the range", () => {
    const st = useTutorStore.getState();
    st.startGuide(make(3));
    st.prevStep();
    expect(useTutorStore.getState().stepIndex).toBe(0);
    st.nextStep(); st.nextStep();
    expect(useTutorStore.getState().stepIndex).toBe(2);
    st.goStep(99);
    expect(useTutorStore.getState().stepIndex).toBe(2);
    st.goStep(-4);
    expect(useTutorStore.getState().stepIndex).toBe(0);
  });

  it("finishing the last step ends the guide and calls onDone; ending early does not", () => {
    const onDone = vi.fn();
    const st = useTutorStore.getState();
    st.startGuide(make(2, { onDone }));
    st.nextStep();
    expect(onDone).not.toHaveBeenCalled();
    st.nextStep();
    expect(useTutorStore.getState().guide).toBeNull();
    expect(onDone).toHaveBeenCalledTimes(1);
    st.startGuide(make(2, { onDone }));
    st.endGuide(false);
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("can start in the middle (the 'explain this section' buttons)", () => {
    useTutorStore.getState().startGuide(make(5), 3);
    expect(useTutorStore.getState().stepIndex).toBe(3);
  });
});

describe("page guides", () => {
  const guides = Object.entries(pageGuides).filter(([, v]) => (v as Guide)?.steps) as [string, Guide][];

  it("there is a guide for every major section", () => {
    const ids = guides.map(([, g]) => g.id);
    for (const id of ["build-start", "build-done", "practice", "journey", "play", "quest-level", "treasure-chest", "game-lab", "roadmap-index", "nn-overview", "nn-lab", "roadmap-track", "roadmap-day", "cheatsheet-index", "projects", "prove-it", "philosophy", "sandbox"]) expect(ids, id).toContain(id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("every step speaks in short, plain messages", () => {
    for (const [name, g] of guides) {
      expect(g.steps.length, name).toBeGreaterThanOrEqual(2);
      expect(new Set(g.steps.map((s) => s.id)).size, name).toBe(g.steps.length);
      for (const s of g.steps) {
        expect(s.say.length, `${name}/${s.id}`).toBeGreaterThanOrEqual(1);
        expect(s.say.length, `${name}/${s.id}`).toBeLessThanOrEqual(3);
        for (const m of s.say) { expect(m.length, `${name}/${s.id}: ${m}`).toBeGreaterThan(20); expect(m.length, `${name}/${s.id}`).toBeLessThanOrEqual(420); }
      }
    }
  });

  it("every highlighted element actually exists in the page code (no step points at nothing)", () => {
    const files: string[] = [];
    const walk = (dir: string) => { for (const f of readdirSync(dir)) { if (f === "node_modules" || f.startsWith(".")) continue; const p = join(dir, f); if (statSync(p).isDirectory()) walk(p); else if (/\.(tsx|ts)$/.test(f)) files.push(p); } };
    for (const d of ["app", "components"]) walk(join(process.cwd(), d));
    const src = files.filter((f) => !f.endsWith("pageGuides.ts")).map((f) => readFileSync(f, "utf8")).join("\n");
    for (const [name, g] of guides) for (const s of g.steps) {
      if (!s.selector) continue;
      const attr = s.selector.match(/^\[(data-(?:guide|tour))="([\w-]+)"\]$/);
      if (attr) expect(src.includes(`${attr[1]}="${attr[2]}"`), `${name}/${s.id}: ${s.selector}`).toBe(true);
      const aria = s.selector.match(/^(?:section|ol)\[aria-label="([^"]+)"\]$/) ?? s.selector.match(/^\[aria-label="([^"]+)"\]$/);
      if (aria) expect(src.includes(aria[1]), `${name}/${s.id}: ${s.selector}`).toBe(true);
    }
  });
});

describe("cheat sheet walkthroughs", () => {
  for (const sheet of CHEATSHEETS) {
    it(`${sheet.slug}: one stop for the welcome, every section, and the finish`, () => {
      const g = buildSheetGuide(sheet);
      expect(g.id).toBe(`cheatsheet-${sheet.slug}`);
      expect(g.steps.length).toBe(sheet.sections.length + 2);
      expect(g.steps[0].say).toEqual(sheet.tutorIntro);
      sheet.sections.forEach((sec, i) => {
        const step = g.steps[i + 1];
        expect(step.selector).toBe(`#${sec.id}`);
        expect(step.say).toEqual(sec.tutor);
        expect(step.context?.detail).toContain(sec.tables[0].rows[0].code.split("\n")[0]);
      });
      expect(g.steps[g.steps.length - 1].cta?.href).toBe(`/learn?lang=${sheet.slug}`);
    });
  }

  it("coming back from a lesson points the finish at that lesson", () => {
    const g = buildSheetGuide(CHEATSHEETS[0], { backTo: "/lesson/abc" });
    expect(g.steps[g.steps.length - 1].cta).toEqual({ label: "Back to my lesson", href: "/lesson/abc" });
  });

  it("the tutor is told what is on screen, rows and descriptions together", () => {
    const sec = CHEATSHEETS[0].sections[0];
    const d = sectionDetail(CHEATSHEETS[0], sec);
    expect(d).toContain(sec.title);
    expect(d).toContain(sec.tables[0].rows[0].desc);
  });
});
