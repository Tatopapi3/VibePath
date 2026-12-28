"use client";

import { useSyncStore, type SyncState } from "@/lib/sync/store";

const TEXT: Partial<Record<SyncState, { t: string; c: string }>> = {
  syncing: { t: "Saving…", c: "text-gray-500" },
  saved: { t: "Saved to your account", c: "text-emerald-600 dark:text-emerald-400" },
  offline: { t: "Offline, will sync later", c: "text-amber-600 dark:text-amber-400" },
  error: { t: "Couldn't save, retrying", c: "text-red-600 dark:text-red-400" },
  paused: { t: "Not syncing yet", c: "text-amber-600 dark:text-amber-400" },
  "needs-import": { t: "Waiting on you", c: "text-amber-600 dark:text-amber-400" },
};

export default function SyncStatus() {
  const state = useSyncStore((s) => s.state);
  const t = TEXT[state];
  if (!t) return null;
  return <span role="status" aria-live="polite" className={`hidden md:inline text-xs ${t.c}`}>{t.t}</span>;
}
