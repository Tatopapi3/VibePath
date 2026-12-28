// Pure checks for the "delete my account" server action. Deleting is irreversible, so it needs:
//  - the feature switched on by the owner (VP_ALLOW_ACCOUNT_DELETE=1),
//  - the user to retype their email,
//  - a recent sign-in (re-authentication), so a stolen idle session can't wipe an account.
export const REAUTH_WINDOW_MS = 10 * 60 * 1000;

export type DeleteCheck = { ok: true } | { ok: false; reason: "disabled" | "no-user" | "email-mismatch" | "stale-session" };

export function validateDelete(input: {
  enabled: boolean;
  userEmail: string | null | undefined;
  typedEmail: string | null | undefined;
  lastSignInAt: string | null | undefined;
  now?: number;
}): DeleteCheck {
  if (!input.enabled) return { ok: false, reason: "disabled" };
  if (!input.userEmail) return { ok: false, reason: "no-user" };
  if ((input.typedEmail ?? "").trim().toLowerCase() !== input.userEmail.trim().toLowerCase()) return { ok: false, reason: "email-mismatch" };
  const t = input.lastSignInAt ? Date.parse(input.lastSignInAt) : NaN;
  const now = input.now ?? Date.now();
  if (!Number.isFinite(t) || now - t > REAUTH_WINDOW_MS || t > now + 60_000) return { ok: false, reason: "stale-session" };
  return { ok: true };
}

export const DELETE_MESSAGES: Record<Exclude<DeleteCheck, { ok: true }>["reason"], string> = {
  disabled: "Account deletion isn't switched on for this deployment yet. Email the site owner and they can remove it for you.",
  "no-user": "You need to be signed in.",
  "email-mismatch": "That email doesn't match your account.",
  "stale-session": "For safety, sign in again and then delete within 10 minutes.",
};
