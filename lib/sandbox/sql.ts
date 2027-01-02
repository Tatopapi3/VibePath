// SQL in the Sandbox runs on SQLite, through the Python runtime the lessons already load (Pyodide ships Python's sqlite3).
// SQL_PY_SRC is plain Python so tests/sandbox.test.ts can run it with a real python3 and prove it does what it says.
import { loadPyodideOnce } from "@/lib/practice/runners";

export const SQL_PY_SRC = `
import sqlite3, json

def _vp_statements(script):
    buf = ""
    for ch in script:
        buf += ch
        if ch == ";" and sqlite3.complete_statement(buf):
            if buf.strip().strip(";").strip():
                yield buf.strip()
            buf = ""
    if buf.strip():
        yield buf.strip()

def vp_run_sql(script, max_rows=200):
    con = sqlite3.connect(":memory:")
    out = []
    for stmt in _vp_statements(script):
        try:
            cur = con.execute(stmt)
            if cur.description:
                rows = cur.fetchmany(max_rows + 1)
                out.append({"kind": "table", "sql": stmt, "cols": [d[0] for d in cur.description],
                            "rows": [list(r) for r in rows[:max_rows]], "more": len(rows) > max_rows})
            else:
                n = cur.rowcount
                head = stmt.split(None, 1)[0].upper()
                out.append({"kind": "note", "sql": stmt, "text": head + " done" + (" (" + str(n) + " row" + ("" if n == 1 else "s") + ")" if n is not None and n >= 0 else "")})
        except sqlite3.Error as e:
            out.append({"kind": "error", "sql": stmt, "text": str(e)})
            break
    con.close()
    return json.dumps(out)
`;

export type SqlPiece =
  | { kind: "table"; sql: string; cols: string[]; rows: (string | number | null)[][]; more: boolean }
  | { kind: "note"; sql: string; text: string }
  | { kind: "error"; sql: string; text: string };

export interface SqlRun { pieces: SqlPiece[]; error: string | null; failedSql: string | null }

export function parseSqlOutput(json: string): SqlRun {
  let pieces: SqlPiece[] = [];
  try { pieces = JSON.parse(json) as SqlPiece[]; } catch { return { pieces: [], error: "The SQL runner returned something unreadable.", failedSql: null }; }
  const bad = pieces.find((p) => p.kind === "error");
  return { pieces: pieces.filter((p) => p.kind !== "error"), error: bad ? bad.text : null, failedSql: bad ? bad.sql : null };
}

export const SQL_MAX_CHARS = 20000;

export async function runSql(script: string): Promise<SqlRun> {
  if (!script.trim()) return { pieces: [], error: null, failedSql: null };
  if (script.length > SQL_MAX_CHARS) return { pieces: [], error: "That is a lot of SQL for the sandbox. Keep it under 20,000 characters.", failedSql: null };
  try {
    const py = await loadPyodideOnce();
    await py.runPythonAsync("import pyodide_js\nawait pyodide_js.loadPackage('sqlite3')");
    await py.runPythonAsync(SQL_PY_SRC);
    py.globals.set("vp_sql_script", script);
    const out = await py.runPythonAsync("vp_run_sql(vp_sql_script)");
    return parseSqlOutput(String(out));
  } catch (e) {
    return { pieces: [], error: e instanceof Error ? e.message : String(e), failedSql: null };
  }
}
