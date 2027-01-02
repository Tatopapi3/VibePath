// Share links for the Sandbox: the whole program travels in the URL hash (nothing is stored on a server),
// using the same compress-and-base64 helpers as Game Lab share links.
import { fromB64, pipe, toB64 } from "@/lib/play/labtools";
import type { Files, SandboxLang } from "./types";

export interface SharedSandbox { v: 1; lang: SandboxLang; files: Files }
export const MAX_SHARED_CHARS = 60000;

export async function encodeSandbox(s: SharedSandbox): Promise<string> {
  const raw = new TextEncoder().encode(JSON.stringify(s));
  let bytes: Uint8Array = raw;
  let tag = "r";
  if (typeof CompressionStream !== "undefined") { bytes = await pipe(raw, new CompressionStream("deflate-raw")); tag = "z"; }
  return tag + toB64(bytes);
}

export async function decodeSandbox(str: string): Promise<SharedSandbox | null> {
  try {
    let bytes: Uint8Array = fromB64(str.slice(1));
    if (str[0] === "z") bytes = await pipe(bytes, new DecompressionStream("deflate-raw"));
    const s = JSON.parse(new TextDecoder().decode(bytes)) as SharedSandbox;
    if (s.v !== 1 || (s.lang !== "web" && s.lang !== "python" && s.lang !== "sql") || !s.files || typeof s.files !== "object") return null;
    const files: Files = {};
    let total = 0;
    for (const k of ["html", "css", "js", "code"] as const) { const v = (s.files as Record<string, unknown>)[k]; if (typeof v === "string") { files[k] = v; total += v.length; } }
    if (total > MAX_SHARED_CHARS) return null;
    return { v: 1, lang: s.lang, files };
  } catch { return null; }
}

/** "#s=..." in a URL hash, or null. */
export const shareFromHash = (hash: string) => { const m = /^#s=([A-Za-z0-9_-]+)$/.exec(hash); return m ? m[1] : null; };
