// The auth callback and login page accept a `next` destination. Only same-site relative paths are allowed,
// otherwise a crafted link could send a freshly signed-in user to another site (open redirect).
export function safeNext(raw: string | null | undefined, fallback = "/learn"): string {
  if (!raw) return fallback;
  let v = raw.trim();
  try { v = decodeURIComponent(v); } catch { return fallback; }
  if (v.length > 512) return fallback;
  if (!v.startsWith("/")) return fallback;
  if (v.startsWith("//") || v.startsWith("/\\")) return fallback; // protocol-relative
  if (/[\u0000-\u001f\u007f\\]/.test(v)) return fallback; // control chars, backslashes
  if (/^\/[a-z][a-z0-9+.-]*:/i.test(v)) return fallback; // "/javascript:..." style tricks
  if (v.startsWith("/auth/") || v === "/login") return fallback; // never bounce back into the auth flow
  return v;
}
