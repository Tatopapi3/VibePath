"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { isFull } from "@/lib/mode";
import { useUser } from "@/lib/auth/useUser";
import { getDeviceId } from "@/lib/deviceId";
import { fingerprint, summarizeLocal, syncOnce } from "@/lib/sync/engine";
import { fetchDeviceLessons, importDeviceLessons, supabaseRemote } from "@/lib/sync/remote";
import type { LocalIO } from "@/lib/sync/specs";
import { useSyncStore } from "@/lib/sync/store";
import ImportPrompt from "@/components/auth/ImportPrompt";
import { collectDeviceProjects, importDeviceProjects, projectsImportedKey } from "@/lib/projects/device";
import { createLocalRepo } from "@/lib/projects/local";
import { createRemoteRepo } from "@/lib/projects/remote";

const browserIO: LocalIO = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode / quota */ } },
  keys: () => { try { return Object.keys(localStorage); } catch { return []; } },
};

/** Mounted once in the root layout. Does nothing in the demo or when signed out. */
export default function SyncRunner() {
  if (!isFull()) return null;
  return <Runner />;
}

function Runner() {
  const { user, ready } = useUser();
  const userId = user?.id;

  useEffect(() => {
    const store = useSyncStore.getState();
    if (!ready) return;
    if (!userId) { store.set({ state: "off", answerImport: null, importSummary: [] }); return; }

    const supabase = createClient();
    const remote = supabaseRemote(supabase, userId);
    const importedKey = `vp-sync-imported:${userId}`;
    let stopped = false;
    let inFlight = false;
    let lastFp = "";
    let lastRun = 0;
    let debounce: ReturnType<typeof setTimeout> | undefined;
    const timers: ReturnType<typeof setInterval>[] = [];
    const set = useSyncStore.getState().set;

    async function run() {
      if (stopped || inFlight) return;
      if (typeof navigator !== "undefined" && !navigator.onLine) { set({ state: "offline" }); return; }
      inFlight = true;
      set({ state: "syncing" });
      try {
        await syncOnce(remote, browserIO);
        lastFp = fingerprint(browserIO);
        lastRun = Date.now();
        if (!stopped) set({ state: "saved", lastSyncedAt: lastRun });
      } catch {
        if (!stopped) set({ state: navigator.onLine ? "error" : "offline" });
      } finally { inFlight = false; }
    }

    function begin() {
      void run();
      // Same-tab writes to localStorage fire no event, so compare a cheap fingerprint every few seconds.
      timers.push(setInterval(() => { if (!stopped && !inFlight && fingerprint(browserIO) !== lastFp) { clearTimeout(debounce); debounce = setTimeout(() => void run(), 1500); } }, 5000));
      const refresh = () => { if (document.visibilityState === "visible" && Date.now() - lastRun > 30_000) void run(); };
      document.addEventListener("visibilitychange", refresh);
      window.addEventListener("online", run);
      window.addEventListener("focus", refresh);
      cleanups.push(() => { document.removeEventListener("visibilitychange", refresh); window.removeEventListener("online", run); window.removeEventListener("focus", refresh); });
    }
    const cleanups: (() => void)[] = [];

    (async () => {
      set({ state: "starting" });
      let already = false;
      try { already = localStorage.getItem(importedKey) === "1"; } catch { /* treat as not imported */ }
      if (!already) {
        const lessons = await fetchDeviceLessons(supabase, getDeviceId());
        const summary = summarizeLocal(browserIO);
        if (lessons.length) summary.unshift({ label: "lessons completed", count: lessons.length });
        const savedProjects = (await createLocalRepo(browserIO).list()).length;
        if (savedProjects) summary.push({ label: "projects saved on this device", count: savedProjects });
        if (stopped) return;
        if (summary.length > 0) {
          const accepted = await new Promise<boolean>((resolve) => set({ state: "needs-import", importSummary: summary, answerImport: resolve }));
          set({ answerImport: null, importSummary: [] });
          if (stopped) return;
          if (!accepted) { set({ state: "paused" }); return; } // asked again next visit; nothing is changed or deleted
          try { await importDeviceLessons(supabase, userId!, lessons); } catch { /* lessons can be imported on the next sign-in; the rest still syncs */ }
          try {
            const res = await importDeviceProjects(createRemoteRepo(supabase), await collectDeviceProjects(browserIO));
            if (!res.limitReached) localStorage.setItem(projectsImportedKey(userId!), "1");
          } catch { /* projects are retried the next time My Projects opens */ }
        }
        try { localStorage.setItem(importedKey, "1"); } catch { /* ignore */ }
      }
      if (!stopped) begin();
    })();

    return () => { stopped = true; clearTimeout(debounce); timers.forEach(clearInterval); cleanups.forEach((f) => f()); useSyncStore.getState().answerImport?.(false); };
  }, [ready, userId]);

  return <ImportPrompt />;
}
