// Python script runner for the Game Lab (Pyodide, guarded against infinite loops).
import { loadPyodideOnce } from "@/lib/practice/runners";

function friendlyPythonError(raw: string): string {
  const lines = raw.trim().split("\n").filter(Boolean);
  const last = lines[lines.length - 1] ?? raw;
  const lineNo = [...raw.matchAll(/<your code>", line (\d+)/g)].pop()?.[1];
  const msg = last.replace(/^(\w+\.)*(\w+Error|Exception|_TooLong):\s*/, (_m, _p, name) => (name === "_TooLong" ? "" : `${name}: `));
  return lineNo ? `Line ${lineNo}: ${msg}` : msg;
}

/** Run a plain Python script (Game Lab) and capture what it prints. Guarded against infinite loops. */
export async function runPyScript(code: string): Promise<{ output: string; error: string | null }> {
  let py;
  try {
    py = await loadPyodideOnce();
  } catch (err) {
    return { output: "", error: err instanceof Error ? err.message : String(err) };
  }
  const out: string[] = [];
  py.setStdout({ batched: (s) => out.push(s) });
  py.setStderr({ batched: (s) => out.push(s) });
  try {
    await py.runPythonAsync(`
import sys
class _TooLong(Exception):
    pass
_n = 0
def _g(frame, event, arg):
    global _n
    _n += 1
    if _n > 400000:
        raise _TooLong("Your program ran for too long - check for a loop that never ends.")
    return _g
def _go(src):
    sys.settrace(_g)
    try:
        exec(compile(src, "<your code>", "exec"), {"__name__": "__main__"})
    finally:
        sys.settrace(None)
`);
    py.globals.set("_lab_src", code);
    await py.runPythonAsync("_go(_lab_src)");
    return { output: out.join("\n"), error: null };
  } catch (err) {
    return { output: out.join("\n"), error: friendlyPythonError(err instanceof Error ? err.message : String(err)) };
  }
}
