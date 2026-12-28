export const isEmail = (s: string) => s.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());

export type AuthFailure = "rate-limited" | "invalid-email" | "network" | "generic";

/** Maps Supabase auth errors to something a learner can act on. */
export function classifyAuthError(err: { status?: number; message?: string; code?: string } | null | undefined): AuthFailure {
  if (!err) return "generic";
  const m = (err.message ?? "").toLowerCase();
  if (err.status === 429 || err.code === "over_email_send_rate_limit" || m.includes("rate limit") || m.includes("too many")) return "rate-limited";
  if (m.includes("invalid") && m.includes("email")) return "invalid-email";
  if (m.includes("fetch") || m.includes("network") || err.status === 0) return "network";
  return "generic";
}

export const AUTH_FAILURE_TEXT: Record<AuthFailure, string> = {
  "rate-limited": "Too many emails requested. Wait a minute and try again, or use Google or GitHub.",
  "invalid-email": "That doesn't look like a valid email address.",
  network: "Can't reach the sign-in service. Check your connection and try again.",
  generic: "Something went wrong signing you in. Try again, or use a different method.",
};
