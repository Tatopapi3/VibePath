// Beginner -> Medium -> Hard: every chest, level and act is tagged so the game gets harder as you level up.
export type Difficulty = "beginner" | "medium" | "hard";

export const DIFFICULTIES: Difficulty[] = ["beginner", "medium", "hard"];

export const DIFFICULTY_LABEL: Record<Difficulty, string> = { beginner: "Beginner", medium: "Medium", hard: "Hard" };

export const DIFFICULTY_EMOJI: Record<Difficulty, string> = { beginner: "🌱", medium: "🔥", hard: "💀" };

/** Tailwind classes for the small badge. */
export const DIFFICULTY_CLASS: Record<Difficulty, string> = {
  beginner: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30",
  medium: "bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30",
  hard: "bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/30",
};

/** Quiz length grows with difficulty; you may always miss one question. */
export const QUIZ_LENGTH: Record<Difficulty, number> = { beginner: 3, medium: 4, hard: 5 };
