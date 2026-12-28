import { describe, it, expect } from "vitest";
import { parseMode } from "@/lib/mode";
import { safeNext } from "@/lib/auth/redirect";
import { validateDelete, REAUTH_WINDOW_MS } from "@/lib/auth/deleteAccount";
import { classifyAuthError, isEmail } from "@/lib/auth/email";

describe("mode", () => {
  it("defaults to the demo", () => {
    expect(parseMode(undefined)).toBe("demo");
    expect(parseMode("")).toBe("demo");
    expect(parseMode("production")).toBe("demo");
    expect(parseMode("full")).toBe("full");
    expect(parseMode(" FULL ")).toBe("full");
  });
});

describe("safeNext (open-redirect guard)", () => {
  it.each([
    ["/learn", "/learn"],
    ["/lesson/abc?x=1#top", "/lesson/abc?x=1#top"],
    ["/cheatsheet/python", "/cheatsheet/python"],
    [encodeURIComponent("/play/quest/python/3"), "/play/quest/python/3"],
  ])("keeps %s", (raw, out) => expect(safeNext(raw)).toBe(out));

  it.each([
    "https://evil.com", "http://evil.com/x", "//evil.com", "/\\evil.com", "\\\\evil.com", "javascript:alert(1)", "/javascript:alert(1)",
    "evil.com", "", "/%2F%2Fevil.com", "/a\nb", "/a\\b", "/auth/callback", "/login", "data:text/html,x",
  ])("rejects %j", (raw) => expect(safeNext(raw)).toBe("/learn"));

  it("handles null, malformed encoding and huge input", () => {
    expect(safeNext(null)).toBe("/learn");
    expect(safeNext("/%E0%A4%A")).toBe("/learn");
    expect(safeNext("/" + "a".repeat(600))).toBe("/learn");
    expect(safeNext(undefined, "/x")).toBe("/x");
  });
});

describe("account deletion validation", () => {
  const now = Date.parse("2026-12-28T12:00:00Z");
  const base = { enabled: true, userEmail: "ann@x.com", typedEmail: "Ann@X.com ", lastSignInAt: "2026-12-28T11:58:00Z", now };
  it("passes with a recent sign-in and the right email (case/space-insensitive)", () => expect(validateDelete(base)).toEqual({ ok: true }));
  it("is blocked when the owner has not enabled it", () => expect(validateDelete({ ...base, enabled: false })).toEqual({ ok: false, reason: "disabled" }));
  it("needs a user", () => expect(validateDelete({ ...base, userEmail: null })).toEqual({ ok: false, reason: "no-user" }));
  it("needs the typed email to match", () => {
    expect(validateDelete({ ...base, typedEmail: "bob@x.com" })).toEqual({ ok: false, reason: "email-mismatch" });
    expect(validateDelete({ ...base, typedEmail: "" })).toEqual({ ok: false, reason: "email-mismatch" });
    expect(validateDelete({ ...base, typedEmail: undefined })).toEqual({ ok: false, reason: "email-mismatch" });
  });
  it("needs a recent sign-in", () => {
    expect(validateDelete({ ...base, lastSignInAt: new Date(now - REAUTH_WINDOW_MS - 1).toISOString() })).toEqual({ ok: false, reason: "stale-session" });
    expect(validateDelete({ ...base, lastSignInAt: null })).toEqual({ ok: false, reason: "stale-session" });
    expect(validateDelete({ ...base, lastSignInAt: "garbage" })).toEqual({ ok: false, reason: "stale-session" });
    expect(validateDelete({ ...base, lastSignInAt: new Date(now + 3_600_000).toISOString() })).toEqual({ ok: false, reason: "stale-session" });
  });
});

describe("email helpers", () => {
  it("validates emails", () => {
    expect(isEmail("a@b.co")).toBe(true);
    for (const bad of ["", "a", "a@b", "a b@c.com", "@b.com", "a@b.", "a@".padEnd(300, "x") + ".com"]) expect(isEmail(bad)).toBe(false);
  });
  it("classifies sign-in errors", () => {
    expect(classifyAuthError({ status: 429, message: "email rate limit exceeded" })).toBe("rate-limited");
    expect(classifyAuthError({ code: "over_email_send_rate_limit" })).toBe("rate-limited");
    expect(classifyAuthError({ message: "Email address is invalid" })).toBe("invalid-email");
    expect(classifyAuthError({ message: "Failed to fetch" })).toBe("network");
    expect(classifyAuthError({ message: "boom" })).toBe("generic");
    expect(classifyAuthError(null)).toBe("generic");
  });
});
