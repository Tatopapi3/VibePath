// Shape and safety checks for a Prove-it set. Pure functions, no I/O: used by the API route on what the model sent,
// by the client on what comes back, and by the tests. The model is never trusted: strings are bounded, option lists
// must be well formed, and code may not reach outside the sandbox.
import type { ProveCode, ProveLang, ProveMC } from "./types";

export const MAX_Q = 400;
export const MAX_OPT = 200;
export const MAX_CODE = 1800;

const FORBIDDEN: Record<ProveLang, RegExp> = {
  python: /\b(import\s+(os|sys|subprocess|socket|shutil|pathlib|requests|urllib|ctypes)|__import__|open\s*\(|eval\s*\(|exec\s*\(|compile\s*\(|input\s*\(|globals\s*\(|getattr\s*\()/,
  javascript: /\b(require\s*\(|import\s*\(|process\.|fetch\s*\(|XMLHttpRequest|WebSocket|eval\s*\(|Function\s*\(|globalThis|window\.|document\.|localStorage|setTimeout|setInterval|while\s*\(\s*true\s*\))/,
};

const str = (v: unknown, max: number): string | null => (typeof v === "string" && v.trim() && v.length <= max ? v.trim() : null);
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

export function normalizeMC(raw: unknown): ProveMC | null {
  if (!isObj(raw)) return null;
  const question = str(raw.question, MAX_Q);
  const explanation = str(raw.explanation, 600);
  if (!question || !explanation) return null;
  if (!Array.isArray(raw.options) || raw.options.length !== 4) return null;
  const options = raw.options.map((o) => str(o, MAX_OPT));
  if (options.some((o) => o == null)) return null;
  const opts = options as string[];
  if (new Set(opts.map((o) => o.toLowerCase())).size !== 4) return null;
  const correct = raw.correct;
  if (typeof correct !== "number" || !Number.isInteger(correct) || correct < 0 || correct > 3) return null;
  const code = raw.code == null || raw.code === "" ? undefined : str(raw.code, MAX_CODE);
  if (raw.code != null && raw.code !== "" && !code) return null;
  return { question, options: opts, correct, explanation, ...(code ? { code } : {}) };
}

/** Names of functions defined in starter code. */
export function functionNames(code: string, language: ProveLang): string[] {
  const re = language === "python" ? /^[ \t]*def[ \t]+([A-Za-z_]\w*)\s*\(/gm : /(?:^|\n)[ \t]*(?:export[ \t]+)?function[ \t]+([A-Za-z_$][\w$]*)\s*\(/g;
  const names: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(code))) names.push(m[1]);
  return names;
}

export function normalizeCode(raw: unknown, language: ProveLang, id: string): ProveCode | null {
  if (!isObj(raw)) return null;
  const description = str(raw.description, 200);
  const instructions = str(raw.instructions, 700);
  const starterCode = str(raw.starterCode, MAX_CODE);
  const reference = str(raw.reference, MAX_CODE);
  if (!description || !instructions || !starterCode || !reference) return null;
  if (FORBIDDEN[language].test(starterCode) || FORBIDDEN[language].test(reference)) return null;
  const starterFns = functionNames(starterCode, language);
  const refFns = functionNames(reference, language);
  // exactly one entry function, with the same name in the starter and the reference
  if (starterFns.length !== 1 || !refFns.includes(starterFns[0])) return null;
  if (!Array.isArray(raw.inputs) || raw.inputs.length < 2 || raw.inputs.length > 6) return null;
  const inputs = raw.inputs.map((i) => str(i, 120));
  if (inputs.some((i) => i == null)) return null;
  const hints = (Array.isArray(raw.hints) ? raw.hints : []).map((h) => str(h, 220)).filter((h): h is string => !!h).slice(0, 3);
  if (hints.length === 0) return null;
  return { id, description, instructions, starterCode, language, inputs: inputs as string[], testCases: [], hints, reference };
}

export interface NormalizedSet { mc: ProveMC[]; code: ProveCode[]; dropped: number }

/** Keep whatever is valid. The set is usable when there are at least 3 questions (and, for runnable languages, the caller decides about code). */
export function normalizeAiSet(raw: unknown, language: string, runnable: boolean): { ok: true; set: NormalizedSet } | { ok: false; error: string } {
  if (!isObj(raw)) return { ok: false, error: "empty" };
  const mcRaw = Array.isArray(raw.mc) ? raw.mc : [];
  const mc = mcRaw.map(normalizeMC).filter((q): q is ProveMC => !!q).slice(0, runnable ? 4 : 5);
  let dropped = mcRaw.length - mc.length;
  const codeRaw = Array.isArray(raw.code) ? raw.code : [];
  const lang = language as ProveLang;
  const code = runnable ? codeRaw.map((c, i) => normalizeCode(c, lang, `c${i + 1}`)).filter((c): c is ProveCode => !!c).slice(0, 2) : [];
  dropped += runnable ? Math.max(0, codeRaw.length - code.length) : 0;
  if (mc.length < 3) return { ok: false, error: "not enough valid questions" };
  return { ok: true, set: { mc, code, dropped } };
}

/** A coding item is only shown once its reference solution ran cleanly on every input and the starter does not already pass. */
export function isUsableCode(item: ProveCode): boolean {
  return item.testCases.length >= 2 && item.testCases.every((t) => t.expected.trim() !== "" && t.expected !== "undefined" && !/Error|Traceback/i.test(t.expected));
}
