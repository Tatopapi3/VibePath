"use client";

import { useTutorStore } from "@/lib/tutor/store";

/** "🧭 Guide": have the tutor walk me through this page (replaces the old "?" tour button). */
export default function GuideButton() {
  const pageGuide = useTutorStore((s) => s.pageGuide);
  const startGuide = useTutorStore((s) => s.startGuide);
  if (!pageGuide) return null;
  return (
    <button
      type="button"
      onClick={() => startGuide(pageGuide)}
      title="Have the tutor walk you through this page"
      aria-label="Have the tutor walk you through this page"
      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-violet-600 dark:text-violet-300 hover:bg-violet-500/10 transition-colors"
    >🧭 <span className="hidden sm:inline">Guide</span></button>
  );
}
