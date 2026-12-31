/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import vm from "node:vm";
import util from "node:util";
import * as acorn from "acorn";
import ts from "typescript";
import postcss from "postcss";
import { CHEATSHEETS, type CheatRow, type CheatSheet } from "@/lib/cheatsheets";
import { SHEET_REGISTRY } from "@/lib/cheatsheets/registry";

const MIN_ROWS: Record<string, number> = { python: 110, javascript: 100, typescript: 55, html: 55, css: 65, sql: 65, react: 50, git: 55 };
const LEVELS = ["beginner", "medium", "hard"];

const rowsOf = (s: CheatSheet) => s.sections.flatMap((sec) => sec.tables.flatMap((t) => t.rows.map((row) => ({ sec: sec.id, row }))));
const label = (s: CheatSheet, sec: string, r: CheatRow) => `${s.slug}/${sec}: ${r.code.split("\n")[0].slice(0, 60)}`;

// ---------- runners ----------
function pyBatch(jobs: any[]): Record<string, { ok: boolean; out?: string; err?: string }> {
  if (!jobs.length) return {};
  const out = execFileSync("python3", ["-I", join(process.cwd(), "tests/helpers/cheat_runner.py")], { input: JSON.stringify(jobs), timeout: 120000, maxBuffer: 1 << 26 }).toString();
  return JSON.parse(out);
}

function jsRun(program: string): string {
  const lines: string[] = [];
  const ctx = vm.createContext({ console: { log: (...a: unknown[]) => lines.push(util.format(...a)) }, setTimeout, clearTimeout, URL, URLSearchParams, structuredClone, Intl, JSON, Math, Date, Map, Set, Promise, Symbol });
  new vm.Script(program).runInContext(ctx, { timeout: 5000 });
  return lines.join("\n").trim();
}

function parseJs(code: string) {
  try { acorn.parse(code, { ecmaVersion: "latest", sourceType: "module", allowAwaitOutsideFunction: true, allowReturnOutsideFunction: true }); }
  catch { acorn.parse(code, { ecmaVersion: "latest", sourceType: "script", allowReturnOutsideFunction: true }); }
}

function parseTs(code: string, jsx: boolean) {
  const r = ts.transpileModule(code, { reportDiagnostics: true, fileName: jsx ? "row.tsx" : "row.ts", compilerOptions: { jsx: ts.JsxEmit.Preserve, target: ts.ScriptTarget.ES2022 } });
  const bad = (r.diagnostics ?? []).filter((d) => d.category === ts.DiagnosticCategory.Error);
  if (bad.length) throw new Error(bad.map((d) => ts.flattenDiagnosticMessageText(d.messageText, " ")).join("; "));
}

function parseCss(code: string) {
  const src = /\{/.test(code) || /^\s*@/.test(code) ? code : `.row { ${code} }`;
  postcss.parse(src);
}

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
function checkHtml(code: string) {
  const stack: string[] = [];
  for (const m of code.matchAll(/<(\/?)([a-zA-Z][\w-]*)([^>]*?)(\/?)>/g)) {
    const [, close, tag, , self] = m;
    const t = tag.toLowerCase();
    if (VOID.has(t) || self) continue;
    if (!close) stack.push(t);
    else {
      const top = stack.pop();
      if (top !== t) throw new Error(`</${t}> closes <${top ?? "nothing"}>`);
    }
  }
  if (stack.length) throw new Error(`<${stack[stack.length - 1]}> is never closed`);
  if (/<[a-zA-Z][^>]*$/.test(code.trim())) throw new Error("unterminated tag");
}

let gitCommands: Set<string> | null = null;
function checkGit(code: string) {
  if (!gitCommands) {
    const txt = execFileSync("git", ["help", "-a"]).toString();
    gitCommands = new Set([...txt.matchAll(/^\s{2,}([a-z][\w-]+)\s/gm)].map((m) => m[1]));
    for (const alias of ["switch", "restore"]) gitCommands.add(alias);
  }
  for (const line of code.split("\n").map((l) => l.trim()).filter(Boolean)) {
    if (line.startsWith("#")) continue;
    const m = line.match(/^git\s+(?:-[-\w=]+\s+)*([a-z][\w-]*)/);
    if (!m) throw new Error(`not a git command: ${line}`);
    if (!gitCommands.has(m[1])) throw new Error(`unknown git command: ${m[1]}`);
  }
}

// ---------- the checks ----------
describe("cheat sheet structure", () => {
  it("the light registry matches the real sheets (titles, emoji, order)", () => {
    expect(SHEET_REGISTRY.map((r) => [r.slug, r.title, r.emoji])).toEqual(CHEATSHEETS.map((c) => [c.slug, c.title, c.emoji]));
  });

  it("lists all eight languages in order, once each", () => {
    expect(CHEATSHEETS.map((s) => s.slug)).toEqual(["python", "javascript", "typescript", "html", "css", "sql", "react", "git"]);
  });

  for (const sheet of CHEATSHEETS) {
    describe(sheet.slug, () => {
      const written = sheet.sections.length > 0;
      it(`is written (${sheet.slug})`, () => { expect(written, `${sheet.slug} cheat sheet has no sections yet`).toBe(true); });
      if (!written) return;

      it("has an intro, tutor intro and sections with unique ids", () => {
        expect(sheet.intro.length).toBeGreaterThan(40);
        expect(sheet.tutorIntro.length).toBeGreaterThanOrEqual(2);
        expect(sheet.tutorIntro.length).toBeLessThanOrEqual(3);
        const ids = sheet.sections.map((s) => s.id);
        expect(new Set(ids).size).toBe(ids.length);
        for (const m of sheet.tutorIntro) expect(m.length, m).toBeLessThanOrEqual(420);
      });

      it("every section is complete and the sheet climbs from beginner to harder", () => {
        for (const sec of sheet.sections) {
          expect(LEVELS, sec.id).toContain(sec.level);
          expect(sec.title && sec.blurb, sec.id).toBeTruthy();
          expect(sec.tutor.length, `${sec.id} tutor messages`).toBeGreaterThanOrEqual(2);
          expect(sec.tutor.length, `${sec.id} tutor messages`).toBeLessThanOrEqual(4);
          for (const m of sec.tutor) { expect(m.length, `${sec.id}: ${m}`).toBeGreaterThan(30); expect(m.length, `${sec.id}: ${m}`).toBeLessThanOrEqual(420); }
          const n = sec.tables.reduce((a, t) => a + t.rows.length, 0);
          expect(n, `${sec.id} rows`).toBeGreaterThanOrEqual(5);
          if (sec.tryIt) { expect(sec.tryIt.code.length).toBeGreaterThan(3); expect(sec.tryIt.task.length).toBeGreaterThan(10); }
        }
        const rank = (l: string) => LEVELS.indexOf(l);
        const ranks = sheet.sections.map((s) => rank(s.level));
        expect(ranks, "sections should never get easier").toEqual([...ranks].sort((a, b) => a - b));
        expect(sheet.sections[0].level).toBe("beginner");
      });

      it(`has at least ${MIN_ROWS[sheet.slug]} examples`, () => {
        expect(rowsOf(sheet).length).toBeGreaterThanOrEqual(MIN_ROWS[sheet.slug]);
      });

      it("rows are tidy: short descriptions, short code, a reason when not runnable, no duplicates", () => {
        const seen = new Set<string>();
        for (const { sec, row } of rowsOf(sheet)) {
          const l = label(sheet, sec, row);
          expect(row.code.trim().length, l).toBeGreaterThan(0);
          expect(row.code.split("\n").length, `${l} (too many lines)`).toBeLessThanOrEqual(8);
          expect(row.desc.trim().length, l).toBeGreaterThan(2);
          expect(row.desc.length, `${l} (description too long)`).toBeLessThanOrEqual(80);
          if (!row.run) expect(row.noRun, `${l}: rows that don't run need a noRun reason`).toBeTruthy();
          const key = `${sec}|${row.code}`;
          expect(seen.has(key), `${l} (duplicate)`).toBe(false);
          seen.add(key);
        }
      });

      it("every example is valid, and every runnable example prints what it says", () => {
        const rows = rowsOf(sheet);
        const problems: string[] = [];
        if (sheet.runner === "python" || sheet.slug === "python") {
          const jobs = rows.map(({ sec, row }, i) => ({
            id: String(i), kind: row.run ? "py-run" : "py-parse",
            program: row.run ? `${row.run.setup ?? ""}\n${row.code}\n${row.run.show ? `print(${row.run.show})` : ""}` : row.code,
          }));
          const res = pyBatch(jobs);
          rows.forEach(({ sec, row }, i) => {
            const r = res[String(i)];
            if (!r?.ok) problems.push(`${label(sheet, sec, row)} -> ${r?.err}`);
            else if (row.run && r.out !== row.run.out.trim()) problems.push(`${label(sheet, sec, row)} printed ${JSON.stringify(r.out)}, sheet says ${JSON.stringify(row.run.out)}`);
          });
        } else if (sheet.slug === "javascript") {
          rows.forEach(({ sec, row }) => {
            try {
              if (row.run) {
                const out = jsRun(`${row.run.setup ?? ""}\n${row.code}\n${row.run.show ? `console.log(${row.run.show})` : ""}`);
                if (out !== row.run.out.trim()) problems.push(`${label(sheet, sec, row)} printed ${JSON.stringify(out)}, sheet says ${JSON.stringify(row.run.out)}`);
              } else parseJs(row.code);
            } catch (e: any) { problems.push(`${label(sheet, sec, row)} -> ${e.message}`); }
          });
        } else if (sheet.slug === "typescript" || sheet.slug === "react") {
          rows.forEach(({ sec, row }) => { try { parseTs(row.code, sheet.slug === "react"); } catch (e: any) { problems.push(`${label(sheet, sec, row)} -> ${e.message}`); } });
        } else if (sheet.slug === "css") {
          rows.forEach(({ sec, row }) => { try { parseCss(row.code); } catch (e: any) { problems.push(`${label(sheet, sec, row)} -> ${e.message}`); } });
        } else if (sheet.slug === "html") {
          rows.forEach(({ sec, row }) => { try { checkHtml(row.code); } catch (e: any) { problems.push(`${label(sheet, sec, row)} -> ${e.message}`); } });
        } else if (sheet.slug === "git") {
          rows.forEach(({ sec, row }) => { try { checkGit(row.code); } catch (e: any) { problems.push(`${label(sheet, sec, row)} -> ${e.message}`); } });
        } else if (sheet.slug === "sql") {
          expect(sheet.fixture, "SQL sheets need a fixture").toBeTruthy();
          const jobs = rows.map(({ row }, i) => ({
            id: String(i), kind: row.run ? "sql-run" : "sql-parse", fixture: sheet.fixture, setup: row.run?.setup, program: row.code,
          }));
          const res = pyBatch(jobs);
          rows.forEach(({ sec, row }, i) => {
            const r = res[String(i)];
            if (!r?.ok) problems.push(`${label(sheet, sec, row)} -> ${r?.err}`);
            else if (row.run && r.out !== row.run.out.trim()) problems.push(`${label(sheet, sec, row)} returned ${r.out}, sheet says ${row.run.out}`);
          });
        }
        expect(problems, problems.join("\n")).toEqual([]);
      }, 180000);
    });
  }
});

describe("treasure chests open the cheat sheet at the section they need", () => {
  it("every chest concept is mapped, to a section that exists in the Python and JavaScript sheets", async () => {
    const { CHESTS } = await import("@/lib/play/chests");
    const { CHEST_SHEET_SECTION } = await import("@/lib/cheatsheets/chestMap");
    const ids = (slug: string) => new Set(CHEATSHEETS.find((s) => s.slug === slug)!.sections.map((s) => s.id));
    const py = ids("python"), js = ids("javascript");
    const problems: string[] = [];
    for (const c of CHESTS) {
      const m = CHEST_SHEET_SECTION[c.concept];
      if (!m) { problems.push(`no sheet section for chest concept "${c.concept}"`); continue; }
      if (!py.has(m.python)) problems.push(`${c.concept}: python section "${m.python}" does not exist`);
      if (!js.has(m.javascript)) problems.push(`${c.concept}: javascript section "${m.javascript}" does not exist`);
    }
    expect(problems, problems.join("\n")).toEqual([]);
  });
});
