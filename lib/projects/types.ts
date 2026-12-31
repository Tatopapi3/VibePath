// My Projects (full build). A project is an app a learner built, with its version history, optional personal curriculum
// and an optional public share link. The same interface is backed by this browser (guests) or by the account (signed in).
import type { AppCurriculum, LessonProgress } from "@/lib/appcurriculum/types";

export type ProjectLang = "html" | "javascript" | "python";

export interface ProjectVersion { version: number; code: string; note: string; createdAt: number }

export interface ProjectSummary {
  id: string;
  title: string;
  prompt: string;
  language: ProjectLang;
  currentVersion: number;
  isPublic: boolean;
  shareSlug: string | null;
  hasCurriculum: boolean;
  /** sha-256 of prompt + code, set on imported projects so importing twice never duplicates */
  hash: string | null;
  createdAt: number;
  updatedAt: number;
  /** the current code, when the list already has it (this browser); otherwise load it with get() */
  code?: string;
}

export interface Project extends ProjectSummary {
  code: string;
  /** newest last, at most MAX_VERSIONS */
  versions: ProjectVersion[];
  curriculum: AppCurriculum | null;
  progress: Record<string, LessonProgress>;
}

export interface NewProject {
  title: string;
  prompt: string;
  language?: ProjectLang;
  code: string;
  note?: string;
  hash?: string | null;
  curriculum?: AppCurriculum | null;
  progress?: Record<string, LessonProgress>;
  createdAt?: number;
}

export type ProjectErrorCode = "conflict" | "limit" | "not_found" | "invalid" | "offline" | "unknown";
export class ProjectError extends Error {
  constructor(public code: ProjectErrorCode, message: string) { super(message); this.name = "ProjectError"; }
}

export interface ProjectRepo {
  /** "account" = saved to the signed-in account; "local" = saved in this browser only */
  readonly kind: "account" | "local";
  /** How many live projects this repo allows (the free plan). Shown in the usage meter; the account build also enforces it in the database. */
  readonly limit: number;
  /** Newest first, without deleted ones. */
  list(): Promise<ProjectSummary[]>;
  get(id: string): Promise<Project | null>;
  create(input: NewProject): Promise<Project>;
  /** Adds a version on top. `baseVersion` is the version the caller last saw; a stale value throws ProjectError("conflict"). */
  saveVersion(id: string, code: string, note: string, baseVersion: number | null): Promise<Project>;
  rename(id: string, title: string): Promise<void>;
  duplicate(id: string): Promise<Project>;
  /** Soft delete (undoable with restore). */
  remove(id: string): Promise<void>;
  restore(id: string): Promise<void>;
  /** Permanently removes projects soft-deleted more than `olderThanMs` ago. */
  purge(olderThanMs: number): Promise<void>;
  setSharing(id: string, on: boolean): Promise<ProjectSummary>;
  setCurriculum(id: string, curriculum: AppCurriculum | null): Promise<void>;
  setLessonProgress(id: string, lessonId: string, patch: Partial<LessonProgress>): Promise<Project | null>;
}

export const MAX_TITLE = 120;
export const MAX_PROMPT = 2000;
export const MAX_CODE = 300_000;
export const MAX_VERSIONS = 20;
