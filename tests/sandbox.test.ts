import { describe, expect, it } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import vm from "node:vm";
import { STARTERS, applyBreak, startersFor } from "@/lib/sandbox/starters";
import { buildWebDoc, userJsLine } from "@/lib/sandbox/webdoc";
import { SQL_PY_SRC, parseSqlOutput } from "@/lib/sandbox/sql";
import { MAX_FRAMES, replayFrames } from "@/lib/sandbox/replay";
import { MAX_PADS, cleanPads, deletePad, loadPads, savePad, writePads, PADS_KEY } from "@/lib/sandbox/pads";
import { decodeSandbox, encodeSandbox, shareFromHash } from "@/lib/sandbox/share";
import { explainSandboxError } from "@/lib/sandbox/help";
import { LANG_FILES } from "@/lib/sandbox/types";

const hasPython = spawnSync("python3", ["--version"]).status === 0;
const py = (code: string) => spawnSync("python3", ["-I", "-c", code], { encoding: "utf8", timeout: 20000 });
const runPy = (src: string) => py(src);
const runSqlPy = (script: string) => {
  const r = py(`${SQL_PY_SRC}\nimport sys\nprint(vp_run_sql(sys.stdin.read()))`.replace("sys.stdin.read()", JSON.stringify(script)));
  expect(r.status, r.stderr).toBe(0);
  return parseSqlOutput(r.stdout.trim());
};
const jsSyntaxOk = (src: string) => { try { new vm.Script(src); return true; } catch { return false; } };

describe("starters", () => {
  it("there are several for every tab, with things to try and ways to break them", () => {
    for (const lang of ["web", "python", "sql"] as const) {
      expect(startersFor(lang).length, lang).toBeGreaterThanOrEqual(2);
    }
    expect(new Set(STARTERS.map((s) => s.id)).size).toBe(STARTERS.length);
    for (const s of STARTERS) {
      expect(s.whatToTry.length, s.id).toBeGreaterThanOrEqual(2);
      expect(s.breakIt.length, s.id).toBeGreaterThanOrEqual(2);
      for (const k of LANG_FILES[s.lang]) expect((s.files[k] ?? "").trim().length, `${s.id}/${k}`).toBeGreaterThan(20);
      expect(new Set(s.breakIt.map((b) => b.id)).size, s.id).toBe(s.breakIt.length);
    }
  });

  it("every 'break it' change applies to its starter and really changes it", () => {
    for (const s of STARTERS) for (const b of s.breakIt) {
      const out = applyBreak(s.files, b);
      expect(out, `${s.id}/${b.id}`).not.toBeNull();
      expect(out![b.file]).not.toBe(s.files[b.file]);
      expect(b.expect.length).toBeGreaterThan(30);
    }
  });

  it("applyBreak says no when the learner already edited that text away", () => {
    const s = STARTERS[0];
    expect(applyBreak({ ...s.files, [s.breakIt[0].file]: "// all gone" }, s.breakIt[0])).toBeNull();
  });

  it("the JavaScript in every web starter is valid, and 'syntax' breaks really stop it being readable", () => {
    for (const s of startersFor("web")) {
      expect(jsSyntaxOk(s.files.js ?? ""), s.id).toBe(true);
      for (const b of s.breakIt.filter((x) => x.file === "js")) {
        const broken = applyBreak(s.files, b)!.js!;
        if (b.kind === "syntax") expect(jsSyntaxOk(broken), `${s.id}/${b.id}`).toBe(false);
        else expect(jsSyntaxOk(broken), `${s.id}/${b.id}`).toBe(true);
      }
    }
  });
});

describe.skipIf(!hasPython)("Python starters run for real", () => {
  const pyStarters = startersFor("python");
  it("each starter runs without an error", () => {
    for (const s of pyStarters) { const r = runPy(s.files.code!); expect(r.status, `${s.id}: ${r.stderr}`).toBe(0); expect(r.stdout.length).toBeGreaterThan(5); }
  });
  it("each non-silent 'break it' fails with an error, and the error is one the help text understands", () => {
    for (const s of pyStarters) for (const b of s.breakIt) {
      const r = runPy(applyBreak(s.files, b)!.code!);
      if (b.kind === "silent") { expect(r.status, `${s.id}/${b.id}`).toBe(0); continue; }
      expect(r.status, `${s.id}/${b.id} should fail`).not.toBe(0);
      const msg = r.stderr.trim().split("\n").pop()!;
      expect(explainSandboxError("python", msg)?.name, `${s.id}/${b.id}: ${msg}`).toBeTruthy();
    }
  });
});

describe.skipIf(!hasPython)("SQL starters run for real (the same Python code the browser runs)", () => {
  const sqlStarters = startersFor("sql");
  it("each starter runs and ends in a result table", () => {
    for (const s of sqlStarters) {
      const r = runSqlPy(s.files.code!);
      expect(r.error, s.id).toBeNull();
      const last = r.pieces[r.pieces.length - 1];
      expect(last.kind).toBe("table");
    }
  });
  it("the pets query answers what the text says", () => {
    const r = runSqlPy(startersFor("sql")[0].files.code!);
    const t = r.pieces[r.pieces.length - 1];
    if (t.kind !== "table") throw new Error("no table");
    expect(t.cols).toEqual(["name", "age"]);
    expect(t.rows).toEqual([["Nova", 7], ["Mochi", 3]]);
  });
  it("each non-silent 'break it' stops with an error that the help text recognises; silent ones still run", () => {
    for (const s of sqlStarters) for (const b of s.breakIt) {
      const r = runSqlPy(applyBreak(s.files, b)!.code!);
      if (b.kind === "silent") { expect(r.error, `${s.id}/${b.id}`).toBeNull(); continue; }
      expect(r.error, `${s.id}/${b.id}`).toBeTruthy();
      const h = explainSandboxError("sql", r.error);
      expect(h?.name, `${s.id}/${b.id}: ${r.error}`).toBeTruthy();
      expect(h!.name, `${s.id}/${b.id}: ${r.error}`).not.toBe("The database stopped");
    }
  });
  it("the silent GROUP BY break changes the answer instead of failing", () => {
    const s = sqlStarters[1];
    const good = runSqlPy(s.files.code!).pieces.at(-1)!;
    const bad = runSqlPy(applyBreak(s.files, s.breakIt.find((b) => b.kind === "silent")!)!.code!).pieces.at(-1)!;
    if (good.kind !== "table" || bad.kind !== "table") throw new Error("no table");
    expect(good.rows.length).toBe(3);
    expect(bad.rows.length).toBe(1);
  });
  it("splits statements properly: semicolons inside text and a trigger body do not end a statement early", () => {
    const r = runSqlPy("CREATE TABLE t (a TEXT);\nINSERT INTO t VALUES ('x;y');\nSELECT a FROM t;");
    expect(r.error).toBeNull();
    const t = r.pieces.at(-1)!;
    if (t.kind !== "table") throw new Error("no table");
    expect(t.rows).toEqual([["x;y"]]);
    const trig = runSqlPy("CREATE TABLE a (n INT); CREATE TABLE log (m TEXT);\nCREATE TRIGGER tr AFTER INSERT ON a BEGIN INSERT INTO log VALUES ('added'); END;\nINSERT INTO a VALUES (1);\nSELECT m FROM log;");
    expect(trig.error).toBeNull();
    const lt = trig.pieces.at(-1)!;
    if (lt.kind !== "table") throw new Error("no table");
    expect(lt.rows).toEqual([["added"]]);
  });
  it("an error stops at that statement but keeps what ran before it", () => {
    const r = runSqlPy("CREATE TABLE t (a INT);\nINSERT INTO t VALUES (1);\nSELECT * FROM nope;\nSELECT 1;");
    expect(r.error).toMatch(/no such table/);
    expect(r.failedSql).toMatch(/nope/);
    expect(r.pieces.length).toBe(2);
  });
  it("limits very long results", () => {
    const r = runSqlPy("WITH RECURSIVE c(x) AS (SELECT 1 UNION ALL SELECT x+1 FROM c WHERE x<500) SELECT x FROM c;");
    const t = r.pieces.at(-1)!;
    if (t.kind !== "table") throw new Error("no table");
    expect(t.rows.length).toBe(200);
    expect(t.more).toBe(true);
  });
});

describe("web preview document", () => {
  it("puts the CSS in a style tag and the JavaScript in a script, and keeps the HTML", () => {
    const { doc } = buildWebDoc({ html: "<h1>Hi</h1>", css: "h1{color:red}", js: "console.log(1)" });
    expect(doc).toContain("<h1>Hi</h1>");
    expect(doc).toMatch(/<style>\s*h1\{color:red\}\s*<\/style>/);
    expect(doc).toContain("console.log(1)");
    expect(doc).toContain("vp-sandbox");
  });
  it("cannot be broken out of by a closing script or style tag in the learner's code", () => {
    const { doc } = buildWebDoc({ html: "", css: "a{} </style><b>", js: "var s = '</script><i>'" });
    expect(doc.match(/<\/script>/g)!.length).toBe(doc.match(/<script>/g)!.length);
    expect(doc).not.toContain("</style><b>");
  });
  it("maps an error line in the page back to the learner's own JavaScript line", () => {
    const js = "let a = 1;\nlet b = 2;\nlet c = oops;\n";
    const { doc, jsLineOffset } = buildWebDoc({ html: "<p>x</p>\n<p>y</p>", css: "", js });
    const docLine = doc.split("\n").findIndex((l) => l.includes("let c = oops")) + 1;
    expect(userJsLine(docLine, jsLineOffset, 3)).toBe(3);
    expect(userJsLine(1, jsLineOffset, 3)).toBeNull();
    expect(userJsLine(null, jsLineOffset, 3)).toBeNull();
  });
  it("slips the pieces into a whole page when the learner wrote one", () => {
    const { doc } = buildWebDoc({ html: "<html><head><title>T</title></head><body><p>x</p></body></html>", css: "p{margin:0}", js: "var z=1" });
    expect(doc.match(/<html/g)!.length).toBe(1);
    expect(doc.indexOf("<style>")).toBeLessThan(doc.indexOf("<p>x</p>"));
    expect(doc.indexOf("var z=1")).toBeGreaterThan(doc.indexOf("<p>x</p>"));
  });
  it("every web starter builds a page", () => {
    for (const s of startersFor("web")) expect(buildWebDoc(s.files).doc.length).toBeGreaterThan(300);
  });
});

describe("replay", () => {
  it("adds one line at a time, files in order, ending on the exact code", () => {
    const s = startersFor("web")[0];
    const frames = replayFrames("web", s.files);
    expect(frames[0].files.html!.split("\n").filter(Boolean).length).toBe(1);
    expect(frames[frames.length - 1].files).toEqual(s.files);
    const order = frames.map((f) => f.building);
    expect(order.indexOf("css")).toBeGreaterThan(order.lastIndexOf("html"));
    expect(order.indexOf("js")).toBeGreaterThan(order.lastIndexOf("css"));
    for (let i = 1; i < frames.length; i++) {
      const a = Object.values(frames[i - 1].files).join("").length, b = Object.values(frames[i].files).join("").length;
      expect(b).toBeGreaterThanOrEqual(a);
    }
  });
  it("never produces more than MAX_FRAMES steps, however long the code is", () => {
    const long = Array.from({ length: 1000 }, (_, i) => `print(${i})`).join("\n");
    const f = replayFrames("python", { code: long });
    expect(f.length).toBeLessThanOrEqual(MAX_FRAMES + 1);
    expect(f[f.length - 1].files.code).toBe(long);
  });
  it("handles empty code", () => {
    const f = replayFrames("sql", { code: "" });
    expect(f.length).toBe(1);
  });
});

describe("scratchpads", () => {
  it("save, update by name and tab, and delete", () => {
    const a = savePad([], "My page", "web", { html: "<p>1</p>" }, 1, () => "a");
    if (!a.ok) throw new Error("not saved");
    const b = savePad(a.pads, "my PAGE", "web", { html: "<p>2</p>" }, 2, () => "b");
    if (!b.ok) throw new Error("not saved");
    expect(b.pads.length).toBe(1);
    expect(b.pad.id).toBe("a");
    expect(b.pad.files.html).toBe("<p>2</p>");
    const c = savePad(b.pads, "My page", "python", { code: "print(1)" }, 3, () => "c");
    if (!c.ok) throw new Error("not saved");
    expect(c.pads.length).toBe(2);
    expect(deletePad(c.pads, "a").map((p) => p.id)).toEqual(["c"]);
  });
  it("stops at 20 with a clear reason, and still lets you update an existing one", () => {
    let pads = [] as ReturnType<typeof cleanPads>;
    for (let i = 0; i < MAX_PADS; i++) { const r = savePad(pads, `pad ${i}`, "python", { code: "x" }, i, () => `id${i}`); if (!r.ok) throw new Error("early stop"); pads = r.pads; }
    expect(pads.length).toBe(MAX_PADS);
    const over = savePad(pads, "one more", "python", { code: "x" });
    expect(over).toEqual({ ok: false, reason: "full" });
    expect(savePad(pads, "pad 3", "python", { code: "y" }).ok).toBe(true);
  });
  it("rejects empty names and huge files", () => {
    expect(savePad([], "   ", "sql", { code: "x" })).toEqual({ ok: false, reason: "empty-name" });
    expect(savePad([], "big", "sql", { code: "x".repeat(60001) })).toEqual({ ok: false, reason: "too-big" });
  });
  it("survives corrupt storage", () => {
    const mem = new Map<string, string>();
    const store = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) };
    mem.set(PADS_KEY, "{not json");
    expect(loadPads(store)).toEqual([]);
    mem.set(PADS_KEY, JSON.stringify([{ id: 1 }, { id: "a", name: "ok", lang: "sql", files: { code: "select 1", evil: "x" }, updatedAt: 5 }, null]));
    const pads = loadPads(store);
    expect(pads.length).toBe(1);
    expect(pads[0].files).toEqual({ code: "select 1" });
    expect(writePads(store, pads)).toBe(true);
  });
});

describe("share links", () => {
  it("round-trip through the URL hash", async () => {
    const s = { v: 1 as const, lang: "web" as const, files: { html: "<p>héllo ✨</p>", css: "p{}", js: "" } };
    const enc = await encodeSandbox(s);
    expect(shareFromHash("#s=" + enc)).toBe(enc);
    expect(await decodeSandbox(enc)).toEqual({ v: 1, lang: "web", files: { html: "<p>héllo ✨</p>", css: "p{}", js: "" } });
  });
  it("rejects garbage, wrong shapes and oversized programs", async () => {
    expect(await decodeSandbox("zzzz")).toBeNull();
    expect(await decodeSandbox(await encodeSandbox({ v: 1, lang: "python", files: { code: "x".repeat(70000) } }))).toBeNull();
    expect(await decodeSandbox("r" + Buffer.from(JSON.stringify({ v: 1, lang: "ruby", files: {} })).toString("base64url"))).toBeNull();
    expect(shareFromHash("#other=1")).toBeNull();
  });
});

describe("error help", () => {
  it("explains common SQL, Python and JavaScript errors in plain words", () => {
    expect(explainSandboxError("sql", "no such table: pet")?.name).toBe("A table that doesn't exist");
    expect(explainSandboxError("sql", "near \"(\": syntax error")?.name).toMatch(/can't read/);
    expect(explainSandboxError("python", "NameError: name 'nam' is not defined")?.name).toMatch(/name that doesn't exist/);
    expect(explainSandboxError("web", "Uncaught TypeError: Cannot set properties of null (setting 'textContent')")?.name).toMatch(/empty/);
    expect(explainSandboxError("web", "")).toBeNull();
  });
  it("a harmless sanity check that python3 is on the path for the run-for-real tests", () => {
    if (hasPython) expect(execFileSync("python3", ["-c", "print(1+1)"]).toString().trim()).toBe("2");
  });
});
