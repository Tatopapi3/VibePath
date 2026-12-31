"use client";

import { useEffect, useRef } from "react";

/** Calls `fn` on every animation frame while `running`, and stops when the tab is hidden or the component goes away. */
export function useFrameLoop(fn: () => void, running: boolean) {
  const ref = useRef(fn);
  useEffect(() => { ref.current = fn; });
  useEffect(() => {
    if (!running) return;
    let id = 0;
    const tick = () => { if (!document.hidden) ref.current(); id = requestAnimationFrame(tick); };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [running]);
}
