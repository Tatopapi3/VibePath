// A light list of which languages have a cheat sheet, safe to import from any page (the sheets themselves are large).
// tests/cheatsheets.test.ts checks this matches the real sheets.
export const SHEET_REGISTRY = [
  { slug: "python", title: "Python", emoji: "🐍" },
  { slug: "javascript", title: "JavaScript", emoji: "🟨" },
  { slug: "typescript", title: "TypeScript", emoji: "🔷" },
  { slug: "html", title: "HTML", emoji: "📄" },
  { slug: "css", title: "CSS", emoji: "🎨" },
  { slug: "sql", title: "SQL", emoji: "🗄️" },
  { slug: "react", title: "React", emoji: "⚛️" },
  { slug: "git", title: "Git", emoji: "🌿" },
] as const;

export const sheetFor = (slug: string | undefined | null) => SHEET_REGISTRY.find((s) => s.slug === slug);
