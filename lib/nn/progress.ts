"use client";

// Which neural-network labs the learner has passed (3 of 3 on the check). Lives in this browser, like the rest of the AI Roadmap.
import { useCallback, useEffect, useState } from "react";

export const NN_KEY = "vp-nn-v1";

export function readNnPassed(): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(NN_KEY) || "{}") as { passed?: unknown };
    return Array.isArray(raw.passed) ? raw.passed.filter((x): x is string => typeof x === "string") : [];
  } catch { return []; }
}

export function useNnProgress() {
  const [passed, setPassed] = useState<Set<string>>(() => new Set());
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setPassed(new Set(readNnPassed()));
    setReady(true);
    const onStorage = (e: StorageEvent) => { if (e.key === NN_KEY) setPassed(new Set(readNnPassed())); };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  const markPassed = useCallback((id: string) => {
    const cur = new Set(readNnPassed());
    cur.add(id);
    try { localStorage.setItem(NN_KEY, JSON.stringify({ passed: [...cur] })); } catch { /* private mode */ }
    setPassed(cur);
  }, []);
  return { passed, ready, markPassed };
}
