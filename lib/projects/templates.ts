// Starter templates for the projects home: ready-made ideas that start a build with one click. The five original example
// prompts are included, so the builder's sidebar and the home page never drift apart.
import { EXAMPLE_PROMPTS } from "@/lib/prompts";

export interface Template { id: string; title: string; emoji: string; category: "Productivity" | "Learning" | "Fun" | "Money" | "Showcase"; blurb: string; prompt: string }

const FROM_EXAMPLES: Template[] = [
  { id: "todo", title: "Todo list", emoji: "✅", category: "Productivity", blurb: "Categories and priority levels", prompt: EXAMPLE_PROMPTS[0] },
  { id: "habits", title: "Habit tracker", emoji: "🔥", category: "Productivity", blurb: "Weekly checklist with streaks", prompt: EXAMPLE_PROMPTS[1] },
  { id: "notes", title: "Notes with tags", emoji: "📝", category: "Productivity", blurb: "Colour-coded tags and search", prompt: EXAMPLE_PROMPTS[2] },
  { id: "budget", title: "Budget dashboard", emoji: "💰", category: "Money", blurb: "Spending pie chart", prompt: EXAMPLE_PROMPTS[3] },
  { id: "flashcards", title: "Flashcard quiz", emoji: "🧠", category: "Learning", blurb: "Score screen and shuffle", prompt: EXAMPLE_PROMPTS[4] },
];

export const TEMPLATES: Template[] = [
  ...FROM_EXAMPLES,
  { id: "pomodoro", title: "Focus timer", emoji: "⏱️", category: "Productivity", blurb: "25-minute focus sessions", prompt: "A pomodoro focus timer with 25 minute work sessions, 5 minute breaks, a session counter and a soft chime when time is up" },
  { id: "splitter", title: "Bill splitter", emoji: "🍕", category: "Money", blurb: "Split a bill with tip", prompt: "A bill splitter where I enter the total, choose a tip percentage and the number of people, and see what each person pays" },
  { id: "memory", title: "Memory match game", emoji: "🃏", category: "Fun", blurb: "Flip cards, find pairs", prompt: "A memory card matching game with emoji cards, a move counter, a best score and a play again button" },
  { id: "quiz-maker", title: "Trivia quiz", emoji: "❓", category: "Learning", blurb: "Multiple choice with a score", prompt: "A trivia quiz with 8 multiple choice questions about space, instant feedback after each answer and a results screen" },
  { id: "portfolio", title: "Portfolio page", emoji: "🎨", category: "Showcase", blurb: "A clean one-page site", prompt: "A one page personal portfolio with an about section, three project cards, a skills list and a contact form" },
  { id: "recipes", title: "Recipe book", emoji: "🍳", category: "Productivity", blurb: "Save and search recipes", prompt: "A recipe book where I can add recipes with ingredients and steps, tag them, and search by ingredient" },
];

/** The URL that starts a build from an idea. `mode=plan` opens the PRD-first questions with the idea already filled in. */
export function buildHref(idea: string, mode: "build" | "plan" = "build"): string {
  const text = idea.trim().slice(0, 1500);
  return `/build?idea=${encodeURIComponent(text)}${mode === "plan" ? "&mode=plan" : ""}`;
}

/** Reads what buildHref wrote. Anything unexpected is ignored, so a hand-edited link cannot do more than prefill a text box. */
export function parseBuildParams(search: string): { idea: string; mode: "build" | "plan" } | null {
  const p = new URLSearchParams(search);
  const idea = (p.get("idea") ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, 1500);
  if (!idea) return null;
  return { idea, mode: p.get("mode") === "plan" ? "plan" : "build" };
}
