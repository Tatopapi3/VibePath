"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useTutorStore } from "@/lib/tutor/store";
import TutorWidget from "./TutorWidget";
import GuideSpotlight from "./GuideSpotlight";

// The tutor rides along with the learning + building surfaces, not the
// marketing landing page.
const ROUTES = ["/build", "/learn", "/lesson", "/practice", "/journey", "/roadmap", "/cheatsheet", "/play", "/projects", "/philosophy", "/sandbox"];

export default function TutorMount() {
  const pathname = usePathname();
  // the cheat-sheet drawer shows the sheet in an iframe: the page around it already has the tutor
  const [framed, setFramed] = useState(false);
  useEffect(() => { try { setFramed(window.self !== window.top); } catch { setFramed(true); } }, []);
  const enterRoute = useTutorStore((s) => s.enterRoute);
  // Switching sections (Journey, AI Roadmap, Play, Practice, Learn, builder...) must not carry the last page's walkthrough or chat over.
  useEffect(() => { enterRoute(pathname); }, [pathname, enterRoute]);
  const show = ROUTES.some((r) => pathname === r || pathname.startsWith(r + "/"));
  if (!show || framed) return null;
  return (
    <>
      <GuideSpotlight />
      <TutorWidget />
    </>
  );
}
