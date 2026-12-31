// Runs a generated coding question in the same sandbox the learner will use, to compute the expected outputs from the
// reference solution and to make sure the starter code does not already pass. Nothing generated is shown unchecked.
import { run } from "@/lib/practice/grade";
import { functionNames, isUsableCode } from "./validate";
import type { ProveCode } from "./types";

export async function validateCodeItem(item: ProveCode): Promise<ProveCode | null> {
  if (!item.reference) return null;
  const entry = functionNames(item.starterCode, item.language)[0];
  if (!entry) return null;
  try {
    const ref = await run(item.language, item.reference, { entry, inputs: item.inputs });
    if (ref.error || ref.calls.length !== item.inputs.length || ref.calls.some((c) => c.error || c.output == null)) return null;
    const testCases = item.inputs.map((input, i) => ({ id: `t${i + 1}`, description: `${entry}(${input})`, input, expected: (ref.calls[i].output as string).trim() }));
    const usable: ProveCode = { ...item, testCases };
    if (!isUsableCode(usable)) return null;
    // the starter must not already solve it (otherwise the question proves nothing)
    const start = await run(item.language, item.starterCode, { entry, inputs: item.inputs });
    const allPass = !start.error && start.calls.length === testCases.length && start.calls.every((c, i) => c.error == null && (c.output ?? "").trim() === testCases[i].expected);
    if (allPass) return null;
    // and the cases should not all give the same answer (a constant function would pass)
    if (new Set(testCases.map((t) => t.expected)).size < 2) return null;
    return usable;
  } catch {
    return null;
  }
}
