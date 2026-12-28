// VibePath ships as two deployments of one codebase:
//   demo - no login; progress lives in this browser (the public sample).
//   full - Supabase accounts, progress saved to the account, projects, leagues, classrooms, billing.
// NEXT_PUBLIC_VP_MODE is inlined at build time, so the demo build carries none of the full-mode UI paths.
export type VpMode = "demo" | "full";

export function parseMode(raw: string | undefined | null): VpMode {
  return raw?.trim().toLowerCase() === "full" ? "full" : "demo";
}

export const MODE: VpMode = parseMode(process.env.NEXT_PUBLIC_VP_MODE);
export const isFull = () => MODE === "full";
export const isDemo = () => MODE === "demo";
