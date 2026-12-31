"use client";

import { useRouter } from "next/navigation";
import { backTarget } from "@/lib/nav/history";

/**
 * "← Back" for every section. It returns to the page you came from; if you landed here directly (a shared link, a new
 * tab) it goes to the parent page instead, so it never throws you out of VibePath.
 */
export default function BackButton({ fallback, label = "Back", className = "" }: { fallback: string; label?: string; className?: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      data-testid="back-button"
      data-fallback={fallback}
      onClick={() => {
        const t = backTarget(fallback);
        if (t.mode === "history") router.back();
        else router.push(fallback);
      }}
      aria-label={label === "Back" ? "Go back" : `Back to ${label}`}
      className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-gray-600 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/10 hover:text-gray-900 dark:hover:text-white transition-colors ${className}`}
    >
      <span aria-hidden>←</span> {label}
    </button>
  );
}
