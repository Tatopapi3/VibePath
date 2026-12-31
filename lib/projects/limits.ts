// How many projects a learner may keep. One number, used by the browser repo (demo and guests), the UI meter and the dialogs.
// The account build enforces the same number in the database: supabase/migrations/20261231000300_free_plan_project_limit.sql
// (a test keeps the two in sync). Milestone 5 (billing) will make this plan-aware.
export const FREE_PROJECT_LIMIT = 3;

export interface Usage { used: number; limit: number; remaining: number; atCap: boolean; pct: number }

export function usageOf(used: number, limit: number = FREE_PROJECT_LIMIT): Usage {
  const u = Math.max(0, Math.floor(used));
  return { used: u, limit, remaining: Math.max(0, limit - u), atCap: u >= limit, pct: limit > 0 ? Math.min(100, Math.round((u / limit) * 100)) : 100 };
}

export const usageLabel = (u: Usage) => `${u.used} of ${u.limit} project${u.limit === 1 ? "" : "s"}`;

export const limitMessage = (limit: number = FREE_PROJECT_LIMIT) =>
  `The free plan keeps up to ${limit} projects. Delete one you no longer need to start a new one.`;
