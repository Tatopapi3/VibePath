"use client";

import { useCallback, useState } from "react";
import { cheatSheetHandled, useCheatProgress } from "./progress";
import { sheetFor } from "./registry";

const LATER = "vp-sheet-later:";

/**
 * Decides whether to offer the cheat sheet before a lesson: only if the language has one and the learner has neither
 * been walked through it nor chosen to skip it. "Look at it later" hides it for the rest of this browser session.
 */
export function useSheetGate(slug: string | undefined | null) {
  const { progress, ready, markSkipped } = useCheatProgress();
  const [later, setLater] = useState(() => {
    try { return !!slug && sessionStorage.getItem(LATER + slug) === "1"; } catch { return false; }
  });
  const sheet = sheetFor(slug);
  const show = !!sheet && ready && !later && !cheatSheetHandled(progress, sheet.slug);
  const postpone = useCallback(() => {
    try { if (slug) sessionStorage.setItem(LATER + slug, "1"); } catch { /* ignore */ }
    setLater(true);
  }, [slug]);
  const skip = useCallback(() => { if (slug) markSkipped(slug); }, [slug, markSkipped]);
  return { sheet, show, postpone, skip, ready };
}
