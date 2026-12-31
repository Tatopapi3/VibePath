"use client";

import Link from "next/link";
import ProjectsHome from "@/components/projects/ProjectsHome";
import { useProjectRepo, useImportSettled } from "@/lib/projects/useProjectRepo";
import { displayName } from "@/lib/auth/useUser";
import { useGuide } from "@/lib/tutor/useGuide";
import { useTutorContext } from "@/lib/tutor/useTutorContext";
import { PROJECTS_GUIDE } from "@/lib/tutor/pageGuides";
import SectionNav from "@/components/ui/SectionNav";

export default function ProjectsPage() {
  const state = useProjectRepo();
  const settled = useImportSettled();
  const ready = state.status === "ready" && settled;
  useTutorContext("learn", "Builder");
  useGuide(PROJECTS_GUIDE, { auto: ready, maxAuto: 1, delayMs: 1200 });
  return (
    <div className="h-screen flex flex-col bg-white dark:bg-gray-950">
      <SectionNav current="projects" section="Builder" sticky={false} back={{ href: "/", label: "Home" }} actions={<Link href="/learn/my-app" className="hidden sm:block text-xs text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white font-medium">My lessons</Link>} />
      {!ready && <div className="mx-auto mt-10 h-72 w-full max-w-4xl rounded-2xl bg-black/5 dark:bg-white/5 animate-pulse" role="status" aria-label="Loading" />}
      {state.status === "ready" && settled && <ProjectsHome repo={state.repo} userId={state.user?.id ?? null} name={displayName(state.user)} />}
    </div>
  );
}
