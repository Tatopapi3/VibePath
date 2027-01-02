import { describe, expect, it } from "vitest";
import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { AUTHOR, CLOSING, HERO, HOW_I_STARTED, PATH, PERSONAL, PLACEHOLDERS, START, WHY, personal } from "@/content/philosophy";
import { NAV_LINKS } from "@/components/ui/SectionNav";
import { SHEET_REGISTRY } from "@/lib/cheatsheets/registry";

const allText = JSON.stringify({ HERO, HOW_I_STARTED, PATH, WHY, START, CLOSING });

// which routes exist in the app (a page.tsx under app/)
function routes(): string[] {
  const out: string[] = [];
  const walk = (dir: string, prefix: string) => {
    for (const f of readdirSync(dir)) {
      const p = join(dir, f);
      if (statSync(p).isDirectory()) { if (f !== "api") walk(p, prefix + "/" + f); }
      else if (f === "page.tsx") out.push(prefix || "/");
    }
  };
  walk(join(process.cwd(), "app"), "");
  return out;
}
const matches = (route: string, href: string) => {
  const path = href.split(/[?#]/)[0];
  const re = new RegExp("^" + route.replace(/\[[^\]]+\]/g, "[^/]+") + "$");
  return re.test(path);
};

describe("Juan's Philosophy content", () => {
  it("is his story, with the four steps in the order he gave", () => {
    expect(PATH.steps.map((s) => s.n)).toEqual([1, 2, 3, 4]);
    expect(PATH.steps[0].title).toMatch(/vibe/i);
    expect(PATH.steps[1].title).toMatch(/HTML, CSS and JavaScript/);
    expect(PATH.steps[2].title).toMatch(/Python and SQL/);
    expect(PATH.steps[3].title).toMatch(/own/i);
    expect(AUTHOR.role).toBe("AI Product Engineer");
    expect(allText).not.toMatch(/AI Developer/);
  });

  it("names no third-party companies or products", () => {
    for (const brand of ["replit", "lovable", "cursor", "chatgpt", "openai", "copilot", "codecademy", "mimo", "w3schools", "bolt", "v0"]) {
      expect(allText.toLowerCase(), brand).not.toMatch(new RegExp(`\\b${brand}\\b`));
    }
  });

  it("invents no biography: personal details are empty placeholders until Juan writes them", () => {
    expect(PERSONAL.length).toBeGreaterThanOrEqual(3);
    for (const p of PERSONAL) { expect(p.prompt.length, p.id).toBeGreaterThan(20); expect(p.where, p.id).toBeTruthy(); }
    expect(new Set(PERSONAL.map((p) => p.id)).size).toBe(PERSONAL.length);
    // nothing in the page text makes claims with dates, years or numbers about his past
    expect(allText).not.toMatch(/\b(19|20)\d\d\b/);
    expect(allText).not.toMatch(/\b\d+ (years|months|weeks)\b/i);
    expect(PLACEHOLDERS).toEqual(PERSONAL.filter((p) => !p.text.trim()).map((p) => p.id));
    expect(personal("does-not-exist")).toBe("");
  });

  it("covers the parts of an app: front end, API, back end, database, hosting", () => {
    expect(HOW_I_STARTED.parts.map((p) => p.id)).toEqual(["front", "api", "back", "data", "host"]);
    for (const p of HOW_I_STARTED.parts) { expect(p.what.length).toBeGreaterThan(20); expect(p.made.length).toBeGreaterThanOrEqual(3); }
  });

  it("every link on the page goes somewhere that exists", () => {
    const rs = routes();
    const hrefs = [...PATH.steps.flatMap((s) => s.links.map((l) => l.href)), START.primary.href, START.secondary.href];
    for (const h of hrefs) expect(rs.some((r) => matches(r, h)), h).toBe(true);
    for (const h of hrefs.filter((x) => x.startsWith("/cheatsheet/"))) expect(SHEET_REGISTRY.some((s) => `/cheatsheet/${s.slug}` === h), h).toBe(true);
    for (const h of hrefs.filter((x) => x.startsWith("/learn?lang="))) expect(SHEET_REGISTRY.some((s) => `/learn?lang=${s.slug}` === h), h).toBe(true);
  });

  it("is reachable from the top bar, and the sandbox from the philosophy, practice and landing pages", () => {
    expect(NAV_LINKS.some((l) => l.href === "/philosophy" && l.label === "Juan's Philosophy")).toBe(true);
    expect(existsSync(join(process.cwd(), "app/sandbox/page.tsx"))).toBe(true);
    expect(PATH.steps.flatMap((s) => s.links).some((l) => l.href === "/sandbox")).toBe(true);
  });

  it("uses the AI Roadmap wording and keeps 'a journey, not a shortcut' as the closing note", () => {
    expect(CLOSING.title).toMatch(/journey, not a shortcut/i);
    expect(allText).not.toMatch(/\bRoadmap\b(?<!AI Roadmap)/);
  });
});
