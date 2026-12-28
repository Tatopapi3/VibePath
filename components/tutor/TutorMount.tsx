"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import TutorWidget from "./TutorWidget";
import GuideSpotlight from "./GuideSpotlight";

// The tutor rides along with the learning + building surfaces, not the
// marketing landing page.
const ROUTES = ["/build", "/learn", "/lesson", "/practice", "/journey", "/roadmap", "/cheatsheet", "/play"];

export default function TutorMount() {
  const pathname = usePathname();
  // the cheat-sheet drawer shows the sheet in an iframe: the page around it already has the tutor
  const [framed, setFramed] = useState(false);
  useEffect(() => { try { setFramed(window.self !== window.top); } catch { setFramed(true); } }, []);
  const show = ROUTES.some((r) => pathname === r || pathname.startsWith(r + "/"));
  if (!show || framed) return null;
  return (
    <>
      <GuideSpotlight />
      <TutorWidget />
    </>
  );
}
