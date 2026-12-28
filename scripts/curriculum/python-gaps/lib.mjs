// Tiny constructors for the node types, so unit files read like the lessons they are.
export const L = (title, cards) => ({
  type: "lesson",
  title,
  cards: cards.map(([t, body, code, extra = {}]) => ({ title: t, body, ...(code ? { code } : {}), language: extra.language || "python", ...(extra.run === false ? { _noRun: true } : {}), ...(extra.stdin ? { _stdin: extra.stdin } : {}) })),
});

/** tests: [input, expected, description] ; input is the argument list as Python source, expected is str(solution(...)). */
export const C = ({ title, description, instructions, starter, solution, hints, tests }) => ({
  type: "challenge",
  title,
  description,
  instructions,
  starterCode: starter.endsWith("\n") ? starter : starter + "\n",
  solutionCode: solution.endsWith("\n") ? solution : solution + "\n",
  hints,
  language: "python",
  testCases: tests.map(([input, expected, d], i) => ({ id: String(i + 1), input, expected, description: d })),
});

/** questions: { question, options, correct, explanation, check? } ; `check` is Python that prints the text of the correct option (verified, then removed). */
export const Q = (title, questions) => ({ type: "quiz", title, questions });

export const REWARD = { lesson: [15, 5], quiz: [20, 8], challenge: [30, 12] };
