// Runs lesson code and challenge solutions for real, so nothing we ship is unverified.
// JS runs under node, Python under python3.11 (Pyodide is 3.12; none of this uses 3.12-only syntax).
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const PY = process.env.PYTHON_BIN || "/opt/homebrew/bin/python3.11";
const tmp = mkdtempSync(join(tmpdir(), "vp-verify-"));
process.on("exit", () => { try { rmSync(tmp, { recursive: true, force: true }); } catch {} });

// Snippets that need a browser, the network, a filesystem or a human; they are checked by eye, not executed.
const JS_SKIP = /\b(document|window|localStorage|sessionStorage|fetch|require|import\s|export\s|XMLHttpRequest|alert|prompt|navigator|addEventListener|location\.)\b|process\./;
const PY_SKIP = /\b(input\(|requests|urllib|open\(|socket|http\.|os\.|sys\.exit|import\s+(os|sys|random|time|datetime))|__file__|API_KEY|api_key/;

export function shouldSkip(lang, code) {
  return (lang === "python" ? PY_SKIP : JS_SKIP).test(code);
}

function run(cmd, args, input) {
  const r = spawnSync(cmd, args, { encoding: "utf8", timeout: 8000, input, maxBuffer: 4 * 1024 * 1024 });
  if (r.error) return { ok: false, out: "", err: r.error.code === "ETIMEDOUT" ? "timed out (infinite loop?)" : String(r.error) };
  return { ok: r.status === 0, out: r.stdout, err: (r.stderr || "").trim().split("\n").slice(-3).join(" | ") };
}

/** Execute a snippet; returns {ok, skipped, err}. */
export function runSnippet(lang, code) {
  if (shouldSkip(lang, code)) return { ok: true, skipped: true, err: "" };
  const file = join(tmp, lang === "python" ? "s.py" : "s.mjs");
  writeFileSync(file, code);
  const r = lang === "python" ? run(PY, ["-I", file]) : run("node", [file]);
  return { ok: r.ok, skipped: false, err: r.err };
}

/** Run `entry(...input)` for each input the way the app's runner does and return the stringified outputs. */
export function callSolution(lang, code, inputs, entry = "solution") {
  const file = join(tmp, lang === "python" ? "c.py" : "c.mjs");
  if (lang === "python") {
    writeFileSync(file, `${code}\n\nimport json as _j\n_res=[]\nfor _i in ${JSON.stringify(inputs)}:\n    try:\n        _res.append({"o": str(eval("${entry}(" + _i + ")"))})\n    except Exception as e:\n        _res.append({"e": str(e)})\nprint("@@" + _j.dumps(_res))\n`);
  } else {
    const src = String(code).replace(/^[ \t]*export[ \t]+(?=(default[ \t]+)?(function|const|let|var|class)\b)/gm, "");
    writeFileSync(file, `${src}\n;const __inputs=${JSON.stringify(inputs)};const __res=[];\nfor(const i of __inputs){try{const a=(0,eval)("["+i+"]");const o=${entry}.apply(null,a);__res.push({o:o===undefined?"undefined":typeof o==="string"?o:JSON.stringify(o)})}catch(e){__res.push({e:String(e&&e.message||e)})}}\nconsole.log("@@"+JSON.stringify(__res));\n`);
  }
  const r = lang === "python" ? run(PY, ["-I", file]) : run("node", [file]);
  const line = (r.out || "").split("\n").find((l) => l.startsWith("@@"));
  if (!line) return { ok: false, err: r.err || "no output", results: [] };
  return { ok: true, err: "", results: JSON.parse(line.slice(2)) };
}

/** Check a generated or existing challenge: the reference solution must pass every case and the starter must not. */
export function verifyChallenge(ch) {
  const problems = [];
  const lang = ch.language;
  const cases = (ch.testCases || []).filter((t) => typeof t.input === "string" && t.input.trim() !== "");
  if (!/\bsolution\b/.test(ch.starterCode || "")) problems.push("starterCode has no `solution` function");
  if (cases.length < 3) problems.push(`needs at least 3 gradable test cases (has ${cases.length})`);
  if (ch.solutionCode) {
    const sol = callSolution(lang, ch.solutionCode, cases.map((c) => c.input));
    if (!sol.ok) problems.push("solution crashed: " + sol.err);
    else cases.forEach((c, i) => {
      const got = sol.results[i];
      if (got.e) problems.push(`case ${c.id}: solution threw: ${got.e}`);
      else if (got.o.trim() !== String(c.expected).trim()) problems.push(`case ${c.id}: expected ${JSON.stringify(c.expected)} but solution gave ${JSON.stringify(got.o)}`);
    });
  } else problems.push("no solutionCode to verify against");
  const st = callSolution(lang, ch.starterCode, cases.map((c) => c.input));
  if (st.ok && cases.length && st.results.every((g, i) => g.o !== undefined && g.o.trim() === String(cases[i].expected).trim()))
    problems.push("starterCode already passes every test");
  return problems;
}

export function verifyQuiz(q) {
  const problems = [];
  (q.questions || []).forEach((x, i) => {
    if (!x.question || !Array.isArray(x.options) || x.options.length !== 4) problems.push(`q${i + 1}: needs exactly 4 options`);
    else if (!Number.isInteger(x.correct) || x.correct < 0 || x.correct > 3) problems.push(`q${i + 1}: correct index out of range`);
    else if (new Set(x.options.map((o) => String(o).trim())).size !== 4) problems.push(`q${i + 1}: duplicate options`);
    if (!x.explanation || x.explanation.length < 20) problems.push(`q${i + 1}: weak explanation`);
  });
  return problems;
}
