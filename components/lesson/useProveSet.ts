"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Lesson } from "@/lib/content/types";
import { buildFallbackSet } from "@/lib/proveit/fallback";
import { validateCodeItem } from "@/lib/proveit/runtime";
import { hashString } from "@/lib/proveit/score";
import { fetchSiblings, lessonText } from "@/lib/proveit/siblings";
import { loadSet, saveSet } from "@/lib/proveit/storage";
import { isProveRunnable, type ProveCode, type ProveMC, type ProveSet } from "@/lib/proveit/types";

export interface ProveState {
  status: "loading" | "ready" | "empty";
  set: ProveSet | null;
  /** The coding questions are checked in the sandbox in the background while the learner answers the multiple choice. */
  codeState: "checking" | "ready" | "none";
}

async function callApi(body: Record<string, unknown>): Promise<{ mc: ProveMC[]; code: ProveCode[] } | null> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 50_000);
  try {
    const res = await fetch("/api/prove-it", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: ctl.signal });
    if (!res.ok) return null;
    const data = await res.json();
    return Array.isArray(data?.mc) ? { mc: data.mc, code: Array.isArray(data.code) ? data.code : [] } : null;
  } catch { return null; } finally { clearTimeout(timer); }
}

/** Gets the Prove it check for a lesson: cached, else generated from the lesson, else built from the unit's own nodes. */
export function useProveSet(lesson: Lesson | null, langSlug: string | null, unitTitle: string, enabled: boolean): ProveState {
  const [state, setState] = useState<ProveState>({ status: "loading", set: null, codeState: "checking" });
  const lessonId = lesson?.id;

  useEffect(() => {
    if (!enabled || !lesson) return;
    let alive = true;
    const set = (s: ProveState) => { if (alive) setState(s); };
    const runnable = isProveRunnable(langSlug);
    const hash = hashString(lesson.title + JSON.stringify(lesson.content_json));

    (async () => {
      set({ status: "loading", set: null, codeState: "checking" });
      const cached = loadSet(lesson.id, hash);
      if (cached) return set({ status: "ready", set: cached, codeState: cached.code.length ? "ready" : "none" });

      const fallback = async (): Promise<ProveSet> => {
        let nodes: Awaited<ReturnType<typeof fetchSiblings>> = [];
        try { nodes = await fetchSiblings(createClient(), lesson.unit_id, langSlug); } catch { /* offline: empty fallback */ }
        return buildFallbackSet(lesson, hash, nodes, runnable);
      };

      const base = { lessonId: lesson.id, hash, title: lesson.title, unitTitle, language: langSlug ?? "", content: lessonText(lesson.content_json) };
      const first = langSlug && base.content.length >= 40 ? await callApi(base) : null;
      if (!alive) return;
      if (!first) {
        const fb = await fallback();
        if (!alive) return;
        return set(fb.mc.length >= 2 ? { status: "ready", set: fb, codeState: fb.code.length ? "ready" : "none" } : { status: "empty", set: null, codeState: "none" });
      }

      // The questions can start right away; the coding questions are checked in the sandbox while they are answered.
      const pending: ProveSet = { lessonId: lesson.id, hash, source: "ai", mc: first.mc, code: [], validated: false };
      set({ status: "ready", set: pending, codeState: runnable ? "checking" : "none" });
      if (!runnable) { const done = { ...pending, validated: true }; saveSet(done); return; }

      const good: ProveCode[] = [];
      const take = async (items: ProveCode[]) => {
        for (const it of items) {
          if (good.length >= 2) break;
          if (good.some((g) => g.description === it.description)) continue;
          // the language is the lesson's, whatever the payload says; the sandbox must never guess
          const v = await validateCodeItem({ ...it, language: langSlug as ProveCode["language"], inputs: Array.isArray(it.inputs) ? it.inputs : [], testCases: [] });
          if (v) good.push({ ...v, id: `c${good.length + 1}` });
        }
      };
      await take(first.code);
      if (good.length < 2 && alive) { const second = await callApi({ ...base, attempt: 2 }); if (second) await take(second.code); }
      let source: ProveSet["source"] = "ai";
      if (good.length < 2 && alive) {
        const fb = await fallback();
        for (const c of fb.code) if (good.length < 2) good.push({ ...c, id: `c${good.length + 1}` });
        if (good.length && fb.code.length) source = good.some((g) => g.reference) ? "ai" : "unit";
      }
      if (!alive) return;
      const finalSet: ProveSet = { ...pending, source, code: good, validated: true };
      if (good.some((g) => g.reference)) saveSet(finalSet); // only cache runs that were actually generated and verified
      set({ status: "ready", set: finalSet, codeState: good.length ? "ready" : "none" });
    })();
    return () => { alive = false; };
    // the lesson object is rebuilt by the page; its id and language identify the check
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId, langSlug, enabled]);

  return state;
}
