import type { LocalIO } from "@/lib/sync/specs";

/** localStorage as a LocalIO, tolerant of private mode and a full disk. */
export const browserIO: LocalIO = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { throw new Error("storage full"); } },
  keys: () => { try { return Object.keys(localStorage); } catch { return []; } },
};
