"use client";

import { useGuide } from "@/lib/tutor/useGuide";
import { ROADMAP_DAY_GUIDE, ROADMAP_INDEX_GUIDE, ROADMAP_TRACK_GUIDE } from "@/lib/tutor/pageGuides";

const GUIDES = { index: ROADMAP_INDEX_GUIDE, track: ROADMAP_TRACK_GUIDE, day: ROADMAP_DAY_GUIDE } as const;

/** Offers the tutor walkthrough for a roadmap page (the pages themselves are server components). */
export default function RoadmapGuide({ kind }: { kind: keyof typeof GUIDES }) {
  useGuide(GUIDES[kind], { auto: true, maxAuto: kind === "day" ? 1 : 2, delayMs: 1500 });
  return null;
}
