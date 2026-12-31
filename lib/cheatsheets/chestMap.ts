// Which cheat-sheet section teaches the same idea as each treasure chest, per language, so a chest can open the sheet
// right at the part it needs. Light on purpose (section ids only): the sheets themselves are large.
// tests/cheatsheets.test.ts checks that every chest concept is mapped and every id exists in the real sheet.
export const CHEST_SHEET_SECTION: Record<string, { python: string; javascript: string }> = {
  "Your first function": { python: "functions", javascript: "functions" },
  "Variables": { python: "basics", javascript: "basics" },
  "Strings": { python: "strings", javascript: "strings" },
  "Numbers & math": { python: "numbers", javascript: "operators" },
  "Data types": { python: "basics", javascript: "types" },
  "Characters & slicing": { python: "strings", javascript: "strings" },
  "Decisions (if / else)": { python: "control-flow", javascript: "control" },
  "Booleans & logic": { python: "control-flow", javascript: "operators" },
  "Reading errors & debugging": { python: "common-errors", javascript: "errors" },
  "Functions": { python: "functions", javascript: "functions" },
  "Lists / arrays": { python: "data-structures", javascript: "arrays" },
  "Loops": { python: "control-flow", javascript: "control" },
  "Dictionaries / objects": { python: "data-structures", javascript: "objects" },
  "Lists of dictionaries / objects": { python: "data-structures", javascript: "array-methods" },
  "Counting with dictionaries": { python: "data-structures", javascript: "maps-sets" },
  "Classes & objects": { python: "classes", javascript: "classes" },
  "Recursion": { python: "functions", javascript: "functions" },
  "Sorting & custom order": { python: "data-structures", javascript: "array-methods" },
  "Putting it all together": { python: "basics", javascript: "basics" },
};

export const chestSheetSection = (concept: string, lang: "python" | "javascript"): string | undefined => CHEST_SHEET_SECTION[concept]?.[lang];
