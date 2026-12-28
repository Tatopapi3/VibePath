// "Copy a share link": the whole app travels in the URL hash (deflate + base64url). Nothing is stored on a server.
import { fromB64, pipe, toB64 } from "@/lib/play/labtools";

export const MAX_SHARE_CODE_CHARS = 120_000;
export const SHARE_PARAM = "app=";

export interface SharedApp { prompt: string; code: string }

const looksLikeApp = (code: string) => /<html[\s>]|<!doctype/i.test(code);

export async function encodeApp(app: SharedApp): Promise<{ ok: true; token: string } | { ok: false; error: string }> {
  if (!app.code.trim() || !looksLikeApp(app.code)) return { ok: false, error: "There is no app to share yet." };
  if (app.code.length > MAX_SHARE_CODE_CHARS) return { ok: false, error: "This app is too big for a link. Use Download .html instead." };
  const raw = new TextEncoder().encode(JSON.stringify({ v: 1, prompt: app.prompt.slice(0, 600), code: app.code }));
  if (typeof CompressionStream === "undefined") return { ok: true, token: "r" + toB64(raw) };
  return { ok: true, token: "z" + toB64(await pipe(raw, new CompressionStream("deflate-raw"))) };
}

export async function decodeApp(token: string): Promise<SharedApp | null> {
  try {
    if (!token || token.length > 400_000) return null;
    let bytes: Uint8Array = fromB64(token.slice(1));
    if (token[0] === "z") bytes = await pipe(bytes, new DecompressionStream("deflate-raw"));
    else if (token[0] !== "r") return null;
    const data = JSON.parse(new TextDecoder().decode(bytes)) as Record<string, unknown>;
    if (typeof data.code !== "string" || data.code.length > MAX_SHARE_CODE_CHARS || !looksLikeApp(data.code)) return null;
    return { prompt: typeof data.prompt === "string" ? data.prompt.slice(0, 600) : "A shared app", code: data.code };
  } catch {
    return null;
  }
}

/** Pulls the token out of `#app=...`, or null if the hash is something else. */
export function tokenFromHash(hash: string): string | null {
  const h = hash.replace(/^#/, "");
  return h.startsWith(SHARE_PARAM) && h.length > SHARE_PARAM.length ? h.slice(SHARE_PARAM.length) : null;
}

export const appFileName = (prompt: string) => (prompt.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "my-app") + ".html";
