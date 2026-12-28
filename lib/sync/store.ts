import { create } from "zustand";

export type SyncState = "off" | "starting" | "needs-import" | "paused" | "syncing" | "saved" | "offline" | "error";

interface SyncStore {
  state: SyncState;
  lastSyncedAt: number | null;
  /** counts shown in the one-time "import progress from this device" step */
  importSummary: { label: string; count: number }[];
  /** set by the runner while it is waiting for the learner's answer */
  answerImport: ((accept: boolean) => void) | null;
  set: (p: Partial<Omit<SyncStore, "set">>) => void;
}

export const useSyncStore = create<SyncStore>((set) => ({ state: "off", lastSyncedAt: null, importSummary: [], answerImport: null, set: (p) => set(p) }));
