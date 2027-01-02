// Shared types for the beginner Sandbox workspace (/sandbox): three tabs, each with a few small files.
export type SandboxLang = "web" | "python" | "sql";
export type FileKey = "html" | "css" | "js" | "code";
export type Files = Partial<Record<FileKey, string>>;

/** Which files each tab has, in the order a learner meets them (and the order the replay builds them). */
export const LANG_FILES: Record<SandboxLang, FileKey[]> = {
  web: ["html", "css", "js"],
  python: ["code"],
  sql: ["code"],
};

export const FILE_LABEL: Record<FileKey, string> = { html: "index.html", css: "style.css", js: "script.js", code: "" };
export const LANG_LABEL: Record<SandboxLang, string> = { web: "Web page", python: "Python", sql: "SQL" };

/** The tab's language name as used by the cheat-sheet registry and the Learn page (?lang=). */
export const SHEET_SLUGS: Record<SandboxLang, { slug: string; label: string }[]> = {
  web: [{ slug: "html", label: "HTML" }, { slug: "css", label: "CSS" }, { slug: "javascript", label: "JavaScript" }],
  python: [{ slug: "python", label: "Python" }],
  sql: [{ slug: "sql", label: "SQL" }],
};

export type BreakKind = "syntax" | "runtime" | "silent";

export interface BreakIt {
  id: string;
  title: string;
  /** Which file the change is made in. */
  file: FileKey;
  /** Exact text to find in the starter, and what to put there instead. */
  find: string;
  replace: string;
  /** syntax: the code can't even be read. runtime: it starts, then fails. silent: no error at all, just the wrong result. */
  kind: BreakKind;
  /** What the learner should see, in plain words. */
  expect: string;
}

export interface Starter {
  id: string;
  lang: SandboxLang;
  title: string;
  emoji: string;
  blurb: string;
  files: Files;
  whatToTry: string[];
  breakIt: BreakIt[];
}

export const emptyFiles = (lang: SandboxLang): Files => Object.fromEntries(LANG_FILES[lang].map((k) => [k, ""])) as Files;
