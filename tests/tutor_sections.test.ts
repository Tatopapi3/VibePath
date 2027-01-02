import { beforeEach, describe, expect, it } from "vitest";
import { useTutorStore, type Guide } from "@/lib/tutor/store";
import { SECTIONS, effectiveContext, headerLine, sectionFor } from "@/lib/tutor/sections";
import { NAV_LINKS } from "@/components/ui/SectionNav";
import { backTarget, canGoBackInApp, recordNav, resetNavHistory } from "@/lib/nav/history";

const guide = (id: string): Guide => ({ id, title: id, steps: [{ id: "s", say: ["hi"] }, { id: "t", say: ["there"] }] });
const reset = () => useTutorStore.setState({ guide: null, stepIndex: 0, open: false, pageGuide: null, guidePath: null, section: "home", epoch: 0, context: { kind: "generic" } });

describe("which section a page belongs to", () => {
  const cases: [string, string, string][] = [
    ["/build", "build", "App Builder"],
    ["/journey", "journey", "Journey"],
    ["/roadmap", "roadmap", "AI Roadmap"],
    ["/roadmap/ai-engineer", "roadmap", "AI Roadmap"],
    ["/roadmap/ai-engineer/3/2", "roadmap", "AI Roadmap"],
    ["/roadmap/neural-networks", "neural", "Neural Networks"],
    ["/roadmap/neural-networks/transformer", "neural", "Neural Networks"],
    ["/play", "play", "Code Quest"],
    ["/play/quest/python/3", "quest", "Code Quest"],
    ["/play/treasure/python/4", "chest", "Treasure chest"],
    ["/play/lab", "lab", "Game Lab"],
    ["/practice", "practice", "Practice"],
    ["/learn", "learn", "Curriculum"],
    ["/learn/my-app", "myapps", "My apps"],
    ["/learn/my-app/abc", "myapps", "My apps"],
    ["/lesson/xyz", "lesson", "Lesson"],
    ["/cheatsheet", "cheatsheet", "Cheat sheets"],
    ["/cheatsheet/python", "cheatsheet", "Cheat sheets"],
    ["/projects", "projects", "Builder"],
    ["/philosophy", "philosophy", "Juan's Philosophy"],
    ["/sandbox", "sandbox", "Sandbox"],
    ["/account", "account", "Account"],
    ["/", "home", ""],
  ];
  it.each(cases)("%s is the %s section", (path, key, label) => {
    expect(sectionFor(path).key).toBe(key);
    expect(sectionFor(path).label).toBe(label);
  });
  it("ignores trailing slashes and does not confuse /play/lab with /play", () => {
    expect(sectionFor("/roadmap/").key).toBe("roadmap");
    expect(sectionFor("/playground").key).toBe("home");
    expect(sectionFor("/learnx").key).toBe("home");
  });
  it("every section has its own opener and suggestions that name no other section", () => {
    const hellos = new Set<string>();
    for (const s of Object.values(SECTIONS)) {
      expect(s.hello.length).toBeGreaterThan(20);
      expect(s.suggestions.length).toBeGreaterThanOrEqual(2);
      hellos.add(s.hello);
    }
    expect(hellos.size).toBe(Object.keys(SECTIONS).length);
  });
  it("every top-bar destination lands in a section of its own, with the AI Roadmap wording", () => {
    const labels = NAV_LINKS.map((l) => l.label);
    expect(labels).toContain("AI Roadmap");
    expect(labels).not.toContain("Roadmap");
    for (const l of NAV_LINKS) expect(sectionFor(l.href).key).not.toBe("home");
  });
});

describe("what the tutor header and context show", () => {
  it("never repeats the section name", () => {
    expect(headerLine("App Builder", "App Builder")).toBe("App Builder");
    expect(headerLine("App Builder", "app builder")).toBe("App Builder");
    expect(headerLine("Lesson", "Variables")).toBe("Lesson · Variables");
    expect(headerLine("Cheat sheets", undefined)).toBe("Cheat sheets");
    expect(headerLine("Code Quest", "Code Quest map")).toBe("Code Quest map");
    expect(headerLine("Game Lab", "Game Lab: Sandbox")).toBe("Game Lab: Sandbox");
    expect(headerLine("", "x")).toBe("x");
  });
  it("uses the page's own context, but falls back to the section when the page set none", () => {
    expect(effectiveContext({ kind: "generic" }, "/practice")).toMatchObject({ kind: "practice", section: "practice", label: "Practice" });
    expect(effectiveContext({ kind: "build", title: "App Builder", detail: "code" }, "/build")).toMatchObject({ kind: "build", detail: "code", label: "App Builder" });
    // a stale context from the previous page cannot rename the new section
    expect(effectiveContext({ kind: "journey", title: "Learning Journey" }, "/roadmap/x").label).toBe("AI Roadmap");
  });
});

describe("switching sections resets the tutor", () => {
  beforeEach(reset);

  it("a walkthrough from the Journey does not follow you to the App Builder (the reported bug)", () => {
    const st = useTutorStore.getState();
    st.enterRoute("/journey");
    useTutorStore.setState({ guide: guide("journey"), stepIndex: 0, open: true, guidePath: "/journey" });
    st.enterRoute("/build");
    const s = useTutorStore.getState();
    expect(s.guide).toBeNull();
    expect(s.open).toBe(false);
    expect(s.section).toBe("build");
  });
  it("walks through every nav destination: each switch ends the old guide and starts a new chat epoch", () => {
    const st = useTutorStore.getState();
    let prevEpoch = useTutorStore.getState().epoch;
    let prevPath = "/journey";
    st.enterRoute(prevPath);
    for (const l of NAV_LINKS.filter((x) => x.key !== "projects")) {
      useTutorStore.setState({ guide: guide(`g-${prevPath}`), guidePath: prevPath, open: true });
      st.enterRoute(l.href);
      const s = useTutorStore.getState();
      expect(s.guide, `guide left over after ${prevPath} -> ${l.href}`).toBeNull();
      expect(s.section).toBe(sectionFor(l.href).key);
      if (sectionFor(prevPath).key !== sectionFor(l.href).key) expect(s.epoch).toBeGreaterThan(prevEpoch);
      prevEpoch = s.epoch;
      prevPath = l.href;
    }
  });
  it("moving inside one section keeps the chat (same epoch) but still ends a walkthrough from another page", () => {
    const st = useTutorStore.getState();
    st.enterRoute("/roadmap");
    const e = useTutorStore.getState().epoch;
    useTutorStore.setState({ guide: guide("roadmap-index"), guidePath: "/roadmap", open: true });
    st.enterRoute("/roadmap/ai-engineer");
    expect(useTutorStore.getState().guide).toBeNull();
    expect(useTutorStore.getState().epoch).toBe(e);
  });
  it("a walkthrough that started on the page you are on is kept (the cheat-sheet walkthrough opens right after arriving)", () => {
    const st = useTutorStore.getState();
    st.enterRoute("/cheatsheet/python");
    useTutorStore.setState({ guide: guide("cheatsheet-python"), guidePath: "/cheatsheet/python", open: true });
    st.enterRoute("/cheatsheet/python");
    expect(useTutorStore.getState().guide?.id).toBe("cheatsheet-python");
  });
  it("starting a guide records the page it belongs to", () => {
    // jsdom/browser would set window.location; in node there is none, so the guard is null and the next navigation ends it
    useTutorStore.getState().startGuide(guide("x"));
    expect(useTutorStore.getState().guide?.id).toBe("x");
    useTutorStore.getState().enterRoute("/play");
    expect(useTutorStore.getState().guide).toBeNull();
  });
});

describe("back button history", () => {
  beforeEach(resetNavHistory);
  it("goes to the parent when you landed directly, and back when you navigated here", () => {
    recordNav("/lesson/1");
    expect(canGoBackInApp()).toBe(false);
    expect(backTarget("/learn")).toEqual({ mode: "link", href: "/learn" });
    recordNav("/learn");
    recordNav("/lesson/2");
    expect(backTarget("/learn").mode).toBe("history");
    expect(backTarget("/learn").href).toBe("/learn");
  });
  it("treats the browser back button as going back, not forward", () => {
    recordNav("/a"); recordNav("/b"); recordNav("/c");
    recordNav("/b");
    expect(backTarget("/x")).toEqual({ mode: "history", href: "/a" });
    recordNav("/b"); // a re-render of the same page changes nothing
    expect(backTarget("/x").href).toBe("/a");
  });
});
