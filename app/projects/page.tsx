"use client";

import Link from "next/link";
import ThemeToggle from "@/components/ui/ThemeToggle";
import GuideButton from "@/components/tutor/GuideButton";
import ProjectsView from "@/components/projects/ProjectsView";
import { useProjectRepo, useImportSettled } from "@/lib/projects/useProjectRepo";
import { useGuide } from "@/lib/tutor/useGuide";
import { useTutorContext } from "@/lib/tutor/useTutorContext";
import { PROJECTS_GUIDE } from "@/lib/tutor/pageGuides";

export default function ProjectsPage() {
  const state = useProjectRepo();
  const settled = useImportSettled();
  useTutorContext("learn", "My Projects");
  useGuide(PROJECTS_GUIDE, { auto: state.status === "ready", maxAuto: 1, delayMs: 1200 });
  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <nav className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-black/5 dark:border-white/5 sticky top-0 z-20 bg-white/90 dark:bg-gray-950/90 backdrop-blur-sm">
        <div className="flex items-center gap-2 text-sm">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center text-xs font-bold text-white">V</div>
            <span className="font-bold text-gray-900 dark:text-white">VibePath</span>
          </Link>
          <span className="text-gray-300 dark:text-gray-700">/</span>
          <span className="text-gray-700 dark:text-gray-200 font-semibold">My Projects</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/build" className="hidden sm:block text-xs text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white font-medium">Builder</Link>
          <Link href="/learn/my-app" className="hidden sm:block text-xs text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white font-medium">My lessons</Link>
          <GuideButton />
          <ThemeToggle />
        </div>
      </nav>
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 pb-24">
        <h1 className="text-3xl font-black text-gray-900 dark:text-white">My Projects</h1>
        <p className="mt-1 mb-6 text-sm text-gray-500 dark:text-gray-400">Every app you build, with all its versions. Open one to keep improving it.</p>
        {state.status === "demo" && (
          <div className="rounded-2xl border border-black/10 dark:border-white/10 p-6 text-sm text-gray-700 dark:text-gray-300">
            The demo has no projects library; the app you are building stays in this tab. You can still <b>Download .html</b> or <b>Copy a share link</b> in the builder. <Link href="/build" className="text-violet-600 dark:text-violet-400 underline">Back to the builder</Link>.
          </div>
        )}
        {(state.status === "loading" || (state.status === "ready" && !settled)) && <div className="h-72 rounded-2xl bg-black/5 dark:bg-white/5 animate-pulse" role="status" aria-label="Loading" />}
        {state.status === "ready" && settled && <ProjectsView repo={state.repo} userId={state.user?.id ?? null} />}
      </main>
    </div>
  );
}
