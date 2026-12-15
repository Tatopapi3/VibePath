#!/usr/bin/env python3
"""Shared helpers for building lib/play/chests.json.

Content modules (chests_beginner.py, chests_medium_hard.py, chests_quizzes.py, chests_meta.py) each expose
`apply(chests)` which mutates the in-memory list. build_chests.py runs them in order, verifies EVERYTHING by
executing it (solutions vs tests, starters must fail, quiz snippets must print the marked answer) and only then
writes chests.json. Every module must be idempotent (safe to run twice).
"""
import json, os, re, subprocess, sys, tempfile, textwrap

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "lib", "play", "chests.json")
QUIZ_SIZE = {"beginner": 3, "medium": 4, "hard": 5}


def S(t):
    return textwrap.dedent(t).strip("\n")


def Q(q, options, answer, why, code=None):
    d = {"q": q, "options": options, "answer": answer, "why": why}
    if code:
        d["code"] = S(code)
    return d


def T(d, pi, po, ji=None, jo=None):
    """A graded test: description, python input/expected, js input/expected (default: same as python)."""
    return {"d": d, "py": {"i": pi, "o": po}, "js": {"i": ji if ji is not None else pi, "o": jo if jo is not None else po}}


def load():
    with open(OUT) as f:
        return json.load(f)


def save(chests):
    with open(OUT, "w") as f:
        json.dump(chests, f, indent=1, ensure_ascii=False)
        f.write("\n")


def upsert(chests, entries):
    """Insert or replace chests by id."""
    for e in entries:
        for i, c in enumerate(chests):
            if c["id"] == e["id"]:
                # keep fields owned by chests_meta.py if the new entry doesn't set them
                for k in ("needs", "order"):
                    if k in c and k not in e:
                        e[k] = c[k]
                chests[i] = e
                break
        else:
            chests.append(e)
    chests.sort(key=lambda c: c["id"])


def extend_quiz(chests, chest_id, py_questions, js_questions):
    """Append extra quiz questions to an existing chest (idempotent: skips a question whose text+code already exists)."""
    c = next(c for c in chests if c["id"] == chest_id)
    for lang, qs in (("python", py_questions), ("javascript", js_questions)):
        have = {(q["q"], q.get("code", "")) for q in c[lang]["quiz"]}
        for q in qs:
            if (q["q"], q.get("code", "")) not in have:
                c[lang]["quiz"].append(q)


def _run(cmd, src, suffix):
    with tempfile.NamedTemporaryFile("w", suffix=suffix, delete=False) as f:
        f.write(src)
        path = f.name
    try:
        r = subprocess.run(cmd + [path], capture_output=True, text=True, timeout=20)
        return r.returncode, r.stdout, r.stderr
    finally:
        os.unlink(path)


def verify(chests):
    """Executes everything. Returns a list of problems (empty = all good)."""
    problems = []
    pat = r"(?:def|function)\s+(\w+)\s*\("
    ids = [c["id"] for c in chests]
    if len(set(ids)) != len(ids):
        problems.append(("duplicate ids",))
    for c in chests:
        cid = c["id"]
        if c.get("level") not in QUIZ_SIZE:
            problems.append((cid, "missing/invalid level", c.get("level")))
            continue
        if len(c["tests"]) < 3:
            problems.append((cid, "needs >= 3 tests"))
        for lang in ("python", "javascript"):
            L = c[lang]
            for k in ("lesson", "instructions", "starter", "solution", "hints", "quiz"):
                if not L.get(k):
                    problems.append((cid, lang, "missing", k))
            if len(L["quiz"]) != QUIZ_SIZE[c["level"]]:
                problems.append((cid, lang, f"quiz must have {QUIZ_SIZE[c['level']]} questions for a {c['level']} chest, has {len(L['quiz'])}"))
            key = "py" if lang == "python" else "js"
            m1, m2 = re.search(pat, L["starter"]), re.search(pat, L["solution"])
            if not (m1 and m2):
                problems.append((cid, lang, "no entry function"))
                continue
            en1, en2 = m1.group(1), m2.group(1)
            if en1 != en2:
                problems.append((cid, lang, "entry mismatch", en1, en2))
            def call(src, en, inp):
                if lang == "python":
                    return _run([sys.executable], src + f"\nprint(str({en}({inp})))\n", ".py")
                return _run(["node"], src + f"\nconst __o = {en}({inp});\nconsole.log(typeof __o === 'string' ? __o : JSON.stringify(__o));\n", ".js")
            for t in c["tests"]:
                rc, out, err = call(L["solution"], en2, t[key]["i"])
                if rc != 0 or out.strip() != t[key]["o"]:
                    problems.append((cid, lang, "solution fails test", t["d"], t[key]["o"], out.strip(), err[-200:]))
            fails = sum(1 for t in c["tests"] if (lambda r: r[0] != 0 or r[1].strip() != t[key]["o"])(call(L["starter"], en1, t[key]["i"])))
            if fails == 0:
                problems.append((cid, lang, "starter already passes every test"))
            for qi, q in enumerate(L["quiz"]):
                if not (0 <= q["answer"] < len(q["options"]) and len(q["options"]) >= 3):
                    problems.append((cid, lang, qi, "bad answer index / <3 options"))
                if len(set(q["options"])) != len(q["options"]):
                    problems.append((cid, lang, qi, "duplicate options"))
                if "code" in q:
                    rc, out, err = _run([sys.executable] if lang == "python" else ["node"], q["code"], ".py" if lang == "python" else ".js")
                    if rc != 0 or out.strip() != q["options"][q["answer"]]:
                        problems.append((cid, lang, "quiz snippet", qi, q["options"][q["answer"]], out.strip(), err[-200:]))
    return problems
