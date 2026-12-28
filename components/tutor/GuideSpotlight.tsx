"use client";

import { useEffect } from "react";
import { useTutorStore } from "@/lib/tutor/store";

/** Highlights (and scrolls to) whatever the current walkthrough step is talking about. */
export default function GuideSpotlight() {
  const guide = useTutorStore((s) => s.guide);
  const i = useTutorStore((s) => s.stepIndex);
  const selector = guide?.steps[i]?.selector;

  useEffect(() => {
    if (!selector) return;
    let el: Element | null = null;
    let tries = 0;
    // the target may still be rendering when the step starts: look for it for about 2 seconds
    const find = () => {
      el = document.querySelector(selector);
      if (el) {
        el.setAttribute("data-guide-target", "true");
        el.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
      } else if (tries++ < 20) timer = window.setTimeout(find, 100);
    };
    let timer = window.setTimeout(find, 60);
    return () => {
      window.clearTimeout(timer);
      el?.removeAttribute("data-guide-target");
    };
  }, [selector, guide]);

  return null;
}
