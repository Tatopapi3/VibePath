// Plain-English help for errors in the Sandbox. JavaScript and Python reuse Game Lab's explanations; SQL has its own.
import { explainError, type ErrorHelp } from "@/lib/play/labbreak";
import type { SandboxLang } from "./types";

const SQL_HELP: [RegExp, ErrorHelp][] = [
  [/no such table/i, { name: "A table that doesn't exist", plain: "The query names a table the database has never heard of. Either it is misspelled, or the CREATE TABLE for it hasn't run yet (statements run top to bottom).", fix: "Compare the name in the message with your CREATE TABLE line, letter by letter. Make sure CREATE TABLE comes before anything that uses it." }],
  [/no such column/i, { name: "A column that doesn't exist", plain: "The query asks for a column the table doesn't have. It is usually a typo, or the column is in a different table.", fix: "Look at the table's CREATE TABLE line to see the exact column names, then fix the spelling. When two tables are joined, write table.column." }],
  [/values for .* columns|has \d+ columns but \d+ values|same number of terms/i, { name: "The wrong number of values", plain: "Each row you insert needs exactly one value for every column you listed, and this one has too many or too few.", fix: "Count the columns in the parentheses after the table name, then count the values in the row that the error points to." }],
  [/syntax error|incomplete input/i, { name: "SQL can't read that line", plain: "Something is in the wrong place: a missing comma, a missing closing bracket, a word in the wrong order, or a statement that never ended.", fix: "Look at the word the message says it is \"near\", and at the line just before it. Rows in a VALUES list need commas between them, and every statement ends with a semicolon." }],
  [/UNIQUE constraint failed|PRIMARY KEY/i, { name: "A value that has to be unique", plain: "You tried to add a second row with a value that must be different for every row, like an id.", fix: "Change the value, or leave the id out and let the database number the rows for you." }],
  [/NOT NULL constraint failed/i, { name: "A required value is missing", plain: "A column is marked as required, and this row left it empty.", fix: "Give that column a value in the row." }],
  [/ambiguous column/i, { name: "Two tables have that column", plain: "Both tables have a column with that name, so the database can't tell which one you mean.", fix: "Put the table name in front, like students.name." }],
];

export function explainSandboxError(lang: SandboxLang, message: string | null | undefined): ErrorHelp | null {
  if (!message) return null;
  if (lang === "sql") for (const [re, h] of SQL_HELP) if (re.test(message)) return h;
  if (lang === "sql") return { name: "The database stopped", plain: "SQL hit something it couldn't do and stopped at that statement. Everything above it ran.", fix: "Read the message, find the statement it belongs to, and check the names and commas in it." };
  return explainError(message);
}

/** Pyodide reports a whole traceback. Boil it down to the last line ("NameError: ...") and the line in the learner's code. */
export function parsePythonError(message: string): { short: string; line: number | null } {
  const lines = message.trim().split("\n").map((l) => l.trimEnd()).filter(Boolean);
  const short = lines[lines.length - 1] ?? message;
  const all = [...message.matchAll(/File "<exec>", line (\d+)/g)];
  const line = all.length ? Number(all[all.length - 1][1]) : null;
  return { short, line };
}

/** The 1-based line where a statement starts in the script (used to point at the SQL that failed). */
export function lineOfStatement(script: string, stmt: string | null): number | null {
  if (!stmt) return null;
  const at = script.indexOf(stmt);
  return at < 0 ? null : script.slice(0, at).split("\n").length;
}
