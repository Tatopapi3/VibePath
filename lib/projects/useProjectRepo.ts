"use client";

import { useEffect, useMemo, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { isFull } from "@/lib/mode";
import { useUser } from "@/lib/auth/useUser";
import { useSyncStore } from "@/lib/sync/store";
import { browserIO } from "./browserIO";
import { collectDeviceProjects, importDeviceProjects, projectsImportedKey } from "./device";
import { createLocalRepo } from "./local";
import { createRemoteRepo } from "./remote";
import type { ProjectRepo } from "./types";

export type RepoState =
  | { status: "demo" }                                   // the demo has no projects library
  | { status: "loading" }
  | { status: "ready"; repo: ProjectRepo; user: User | null };  // user === null: guest, projects stay in this browser

/**
 * Picks where projects live: the account when signed in, this browser for a guest, nowhere in the demo.
 * Signed-in learners who already accepted the device import before projects existed get their built apps moved into
 * My Projects once (they agreed to upload those apps already; "Not now" learners are never imported silently).
 */
export function useProjectRepo(): RepoState {
  const { user, ready } = useUser();
  const userId = user?.id;
  const repo = useMemo<ProjectRepo | null>(() => {
    if (!isFull() || !ready) return null;
    return userId ? createRemoteRepo(createClient()) : createLocalRepo(browserIO);
  }, [ready, userId]);

  useEffect(() => {
    if (!isFull() || !repo || repo.kind !== "account" || !userId) return;
    let flag = false;
    try { flag = localStorage.getItem(projectsImportedKey(userId)) === "1"; } catch { /* treat as not done */ }
    let consented = false;
    try { consented = localStorage.getItem(`vp-sync-imported:${userId}`) === "1"; } catch { /* no */ }
    if (flag || !consented) return;
    let alive = true;
    (async () => {
      try {
        const res = await importDeviceProjects(repo, await collectDeviceProjects(browserIO));
        if (alive && !res.limitReached) localStorage.setItem(projectsImportedKey(userId), "1");
      } catch { /* retried on the next visit */ }
    })();
    return () => { alive = false; };
  }, [repo, userId]);

  if (!isFull()) return { status: "demo" };
  if (!repo) return { status: "loading" };
  return { status: "ready", repo, user: user ?? null };
}

/** True once the sync runner has finished its import question (so the library does not race the "keep your progress?" prompt). */
export function useImportSettled(): boolean {
  const s = useSyncStore((st) => st.state);
  return s !== "needs-import" && s !== "starting";
}
