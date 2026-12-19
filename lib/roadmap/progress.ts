"use client";

// Roadmap progress lives in this browser (same no-login model as Code Quest).
import { useCallback, useEffect, useState } from "react";

const KEY = "vp-roadmap-v1";

function read(): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "{}") as { done?: unknown };
    return Array.isArray(raw.done) ? raw.done.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function useRoadmapProgress() {
  const [done, setDone] = useState<Set<string>>(() => new Set());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setDone(new Set(read()));
    setReady(true);
    const onStorage = (e: StorageEvent) => { if (e.key === KEY) setDone(new Set(read())); };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const toggle = useCallback((key: string) => {
    const cur = new Set(read());
    if (cur.has(key)) cur.delete(key); else cur.add(key);
    try { localStorage.setItem(KEY, JSON.stringify({ done: [...cur] })); } catch { /* private mode */ }
    setDone(cur);
  }, []);

  return { done, ready, toggle };
}
