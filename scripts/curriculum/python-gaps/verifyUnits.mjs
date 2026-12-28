// Executes everything in the new Python units: lesson snippets, quiz claims, challenge solutions and starters.
// Runs under every interpreter listed in PYTHONS (3.9 is the oldest we care about; Pyodide ships 3.12).
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

export const PYTHONS = (process.env.PYTHON_BINS || "python3,/opt/homebrew/bin/python3.11").split(",").filter((p) => p === "python3" || existsSync(p));

function py(bin, code, stdin = "") {
  const r = spawnSync(bin, ["-I", "-c", code], { encoding: "utf8", timeout: 10000, input: stdin, maxBuffer: 4 << 20 });
  if (r.error) return { ok: false, out: "", err: r.error.code === "ETIMEDOUT" ? "timed out" : String(r.error) };
  return { ok: r.status === 0, out: r.stdout, err: (r.stderr || "").trim().split("\n").slice(-3).join(" | ") };
}

const CALL = (code, inputs, entry) => `${code}
import json as _j
_res = []
for _i in ${JSON.stringify(inputs)}:
    try:
        _res.append({"o": str(eval("${entry}(" + _i + ")"))})
    except BaseException as _e:
        _res.append({"e": type(_e).__name__ + ": " + str(_e)})
print("@@" + _j.dumps(_res))
`;

export function verifyUnit(unit) {
  const problems = [];
  const add = (where, msg) => problems.push(`${unit.title} / ${where}: ${msg}`);
  const seenTitles = new Set();
  for (const n of unit.nodes) {
    if (seenTitles.has(n.title)) add(n.title, "duplicate node title in the unit");
    seenTitles.add(n.title);
    if (n.type === "lesson") {
      if (n.cards.length < 2 || n.cards.length > 5) add(n.title, `lesson should have 2-5 cards (has ${n.cards.length})`);
      for (const c of n.cards) {
        if (!c.body || c.body.length < 40) add(`${n.title} / ${c.title}`, "card body too thin");
        if (c.code && c.language === "python" && !c._noRun) for (const bin of PYTHONS) {
          const r = py(bin, c.code, c._stdin || "");
          if (!r.ok) add(`${n.title} / ${c.title}`, `snippet failed on ${bin}: ${r.err}`);
        }
      }
    } else if (n.type === "quiz") {
      if (n.questions.length < 4 || n.questions.length > 5) add(n.title, `quiz needs 4-5 questions (has ${n.questions.length})`);
      const slots = new Set(n.questions.map((q) => q.correct));
      if (slots.size < 3) add(n.title, `correct answers use only ${slots.size} different positions`);
      n.questions.forEach((q, i) => {
        const w = `${n.title} / q${i + 1}`;
        if (q.options.length !== 4 || new Set(q.options.map((o) => o.trim())).size !== 4) add(w, "needs 4 distinct options");
        if (!(q.correct >= 0 && q.correct < 4)) add(w, "correct index out of range");
        if (!q.explanation || q.explanation.length < 25) add(w, "weak explanation");
        if (q.check) for (const bin of PYTHONS) {
          const r = py(bin, q.check);
          if (!r.ok) add(w, `check crashed on ${bin}: ${r.err}`);
          else if (r.out.trim() !== q.options[q.correct].trim()) add(w, `check printed ${JSON.stringify(r.out.trim())} on ${bin}, marked answer is ${JSON.stringify(q.options[q.correct])}`);
        }
      });
    } else if (n.type === "challenge") {
      const w = n.title;
      if (n.testCases.length < 4) add(w, `needs >= 4 test cases (has ${n.testCases.length})`);
      if (!/def\s+solution\s*\(/.test(n.starterCode)) add(w, "starter has no solution()");
      if (n.hints.length < 2) add(w, "needs 2 hints");
      for (const bin of PYTHONS) {
        const inputs = n.testCases.map((t) => t.input);
        const sol = py(bin, CALL(n.solutionCode, inputs, "solution"));
        const line = sol.out.split("\n").find((l) => l.startsWith("@@"));
        if (!line) { add(w, `solution crashed on ${bin}: ${sol.err}`); continue; }
        const res = JSON.parse(line.slice(2));
        n.testCases.forEach((t, i) => {
          if (res[i].e) add(w, `case ${t.id}: solution threw ${res[i].e} (${bin})`);
          else if (res[i].o.trim() !== String(t.expected).trim()) add(w, `case ${t.id} (${t.description}): expected ${JSON.stringify(t.expected)} but solution gave ${JSON.stringify(res[i].o)} (${bin})`);
        });
        const st = py(bin, CALL(n.starterCode, inputs, "solution"));
        const sline = st.out.split("\n").find((l) => l.startsWith("@@"));
        if (sline) {
          const sres = JSON.parse(sline.slice(2));
          const passes = sres.filter((g, i) => g.o !== undefined && g.o.trim() === String(n.testCases[i].expected).trim()).length;
          if (passes === n.testCases.length) add(w, "starter already passes every test");
          if (passes > Math.ceil(n.testCases.length / 2)) add(w, `starter passes ${passes}/${n.testCases.length} tests: too close to the answer`);
        }
      }
      const exps = n.testCases.map((t) => t.expected);
      if (new Set(exps).size < 2) add(w, "all expected outputs are identical (a constant would pass)");
    }
  }
  return problems;
}
