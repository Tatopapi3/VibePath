// Small pure helpers for the Game Lab page: tweak sliders found in the code, share links, mission checks.
import type { LabMission } from "./labapi";

export interface LabSlider {
  /** 0-based line index in the code. */
  line: number;
  name: string;
  value: number;
  min: number;
  max: number;
  step: number;
}

// name = 4   // @slider 1 10      |   speed: 4,   // @slider 1 10      |   speed = 4  # @slider 1 10 0.5
const SLIDER = /([A-Za-z_$][\w$]*)\s*(?::|=)\s*(-?\d+(?:\.\d+)?)\s*[,;]?\s*(?:\/\/|#)\s*@slider\s+(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)(?:\s+(\d+(?:\.\d+)?))?/;

export function parseSliders(code: string): LabSlider[] {
  const out: LabSlider[] = [];
  code.split("\n").forEach((ln, i) => {
    const m = ln.match(SLIDER);
    if (!m) return;
    const min = Number(m[3]);
    const max = Number(m[4]);
    const decimals = (s: string) => (s.includes(".") ? s.split(".")[1].length : 0);
    const step = m[5] ? Number(m[5]) : decimals(m[2]) > 0 || decimals(m[3]) > 0 || decimals(m[4]) > 0 ? 0.1 : 1;
    out.push({ line: i, name: m[1], value: Number(m[2]), min: Math.min(min, max), max: Math.max(min, max), step });
  });
  return out;
}

/** Rewrites the number on a slider's line, leaving everything else (including the @slider comment) untouched. */
export function applySlider(code: string, slider: LabSlider, value: number): string {
  const lines = code.split("\n");
  const ln = lines[slider.line];
  if (ln === undefined) return code;
  lines[slider.line] = ln.replace(new RegExp(`(${slider.name}\\s*(?::|=)\\s*)(-?\\d+(?:\\.\\d+)?)`), `$1${Number.isInteger(slider.step) ? Math.round(value) : Number(value.toFixed(3))}`);
  return lines.join("\n");
}

/** Missions that tick themselves from what the engine reports. */
export function missionDone(m: LabMission, s: { score: number; lives: number; won: boolean; over: boolean; time: number; bestScore: number }): boolean {
  switch (m.check.kind) {
    case "score": return Math.max(s.score, s.bestScore) >= m.check.n;
    case "win": return s.won;
    case "survive": return s.time >= m.check.seconds;
    case "lives": return s.lives >= m.check.n;
    default: return false;
  }
}

// ---- share links: the whole program travels in the URL hash, nothing is stored on a server ----
/** base64url, built in chunks so large inputs (a whole generated app) do not overflow the call stack. */
export const toB64 = (bytes: Uint8Array) => {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
export const fromB64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

export async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const out = new Response(new Blob([bytes as BlobPart]).stream().pipeThrough(stream));
  return new Uint8Array(await out.arrayBuffer());
}

export interface SharedGame {
  game: string;
  lang: "python" | "javascript";
  code: string;
}

export async function encodeShare(g: SharedGame): Promise<string> {
  const raw = new TextEncoder().encode(JSON.stringify(g));
  let bytes: Uint8Array = raw;
  let tag = "r";
  if (typeof CompressionStream !== "undefined") {
    bytes = await pipe(raw, new CompressionStream("deflate-raw"));
    tag = "z";
  }
  return tag + toB64(bytes);
}

export async function decodeShare(s: string): Promise<SharedGame | null> {
  try {
    const tag = s[0];
    let bytes: Uint8Array = fromB64(s.slice(1));
    if (tag === "z") bytes = await pipe(bytes, new DecompressionStream("deflate-raw"));
    const g = JSON.parse(new TextDecoder().decode(bytes)) as SharedGame;
    if (typeof g.code !== "string" || (g.lang !== "python" && g.lang !== "javascript") || typeof g.game !== "string") return null;
    if (g.code.length > 60000) return null;
    return g;
  } catch {
    return null;
  }
}
