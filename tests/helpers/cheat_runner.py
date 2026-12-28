#!/usr/bin/env python3
"""Runs / parses cheat-sheet rows. stdin: JSON list of jobs; stdout: JSON {id: {ok, out, err}}.
job: {id, kind: "py-run"|"py-parse"|"sql-run"|"sql-parse", program, fixture?, setup?}"""
import ast, contextlib, io, json, signal, sqlite3, sys

def alarm(_s, _f): raise TimeoutError("took longer than 5 seconds")
signal.signal(signal.SIGALRM, alarm)

def run_py(program):
    buf = io.StringIO()
    ns = {"__name__": "__main__"}
    signal.alarm(5)
    try:
        with contextlib.redirect_stdout(buf):
            exec(compile(program, "<row>", "exec"), ns)
    finally:
        signal.alarm(0)
    return buf.getvalue().strip()

def jsonable(v):
    if isinstance(v, (bytes, bytearray)): return v.decode("utf-8", "replace")
    return v

def sql_db(fixture):
    db = sqlite3.connect(":memory:")
    if fixture: db.executescript(fixture)
    return db

out = {}
for job in json.load(sys.stdin):
    jid, kind = job["id"], job["kind"]
    try:
        if kind == "py-parse":
            ast.parse(job["program"]); out[jid] = {"ok": True}
        elif kind == "py-run":
            out[jid] = {"ok": True, "out": run_py(job["program"])}
        elif kind == "sql-run":
            db = sql_db(job.get("fixture"))
            if job.get("setup"): db.executescript(job["setup"])
            cur = None
            signal.alarm(5)
            try:
                for stmt in [s for s in job["program"].split(";") if s.strip()]:
                    cur = db.execute(stmt)
                rows = [[jsonable(c) for c in r] for r in cur.fetchall()] if cur is not None and cur.description else []
                # EXPLAIN QUERY PLAN's third column is an internal number that differs between SQLite versions: ignore it
                if job["program"].lstrip().upper().split(";")[-1].lstrip().startswith("EXPLAIN QUERY PLAN") or "EXPLAIN QUERY PLAN" in job["program"].upper().split(";")[-1]:
                    rows = [[c if i != 2 else 0 for i, c in enumerate(r)] for r in rows]
            finally:
                signal.alarm(0)
            out[jid] = {"ok": True, "out": json.dumps(rows, separators=(",", ":"))}
        elif kind == "sql-parse":
            db = sql_db(job.get("fixture"))
            for stmt in [s for s in job["program"].split(";") if s.strip()]:
                db.execute("EXPLAIN " + stmt)
            out[jid] = {"ok": True}
    except BaseException as e:
        out[jid] = {"ok": False, "err": type(e).__name__ + ": " + str(e)}
json.dump(out, sys.stdout)
