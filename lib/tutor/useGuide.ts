"use client";

import { useEffect } from "react";
import { useTutorStore, type Guide } from "./store";

const SEEN = "vp-guide-seen:";
const OFF = "vp-guides-off";

/** How many times a guide has started by itself on this device. */
export const guideSeen = (id: string) => {
  try { return Number(localStorage.getItem(SEEN + id) || "0"); } catch { return 0; }
};
export const guidesTurnedOff = () => {
  try { return localStorage.getItem(OFF) === "1"; } catch { return false; }
};
export const turnGuidesOff = (off: boolean) => {
  try { if (off) localStorage.setItem(OFF, "1"); else localStorage.removeItem(OFF); } catch { /* ignore */ }
};
export const markGuideSeen = (id: string, n = 99) => {
  try { localStorage.setItem(SEEN + id, String(n)); } catch { /* ignore */ }
};

/**
 * Offer a walkthrough for the current page. It is always available from the tutor ("Walk me through this page"),
 * and with `auto` it also starts by itself the first couple of times someone opens the page.
 */
export function useGuide(guide: Guide | null, opts: { auto?: boolean; maxAuto?: number; delayMs?: number; ready?: boolean } = {}) {
  const setPageGuide = useTutorStore((s) => s.setPageGuide);
  const startGuide = useTutorStore((s) => s.startGuide);
  const { auto = false, maxAuto = 2, delayMs = 900, ready = true } = opts;
  const id = guide?.id;

  useEffect(() => {
    setPageGuide(guide);
    return () => setPageGuide(null);
    // the guide object is rebuilt on every render by callers; its id identifies it
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, setPageGuide]);

  useEffect(() => {
    if (!guide || !auto || !ready || guidesTurnedOff()) return;
    const seen = guideSeen(guide.id);
    if (seen >= maxAuto) return;
    const t = setTimeout(() => {
      if (useTutorStore.getState().guide) return; // another walkthrough is already running
      markGuideSeen(guide.id, seen + 1);
      startGuide(guide);
    }, delayMs);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, auto, ready]);
}
