export type AppLang = "html" | "css" | "javascript";

export interface AppQuizQuestion {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

export interface AppLesson {
  id: string;
  title: string;
  concept: string;
  language: AppLang;
  /** Copied verbatim from the learner's app (checked when the curriculum is created). */
  snippet: string;
  explanation: string;
  whyItMatters: string;
  tryIt: { task: string; hint: string };
  quiz: AppQuizQuestion[];
}

export interface AppCurriculum {
  title: string;
  summary: string;
  concepts: string[];
  lessons: AppLesson[];
}

export interface LessonProgress {
  done: boolean;
  score?: { correct: number; total: number };
}

export interface AppCurriculumRecord {
  id: string;
  createdAt: number;
  prompt: string;
  /** The full app, so every lesson can show it and let the learner change it. */
  code: string;
  curriculum: AppCurriculum;
  progress: Record<string, LessonProgress>;
}
