"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { recordNav } from "@/lib/nav/history";

/** Records page changes for the Back buttons. Renders nothing. */
export default function NavTracker() {
  const pathname = usePathname();
  useEffect(() => { recordNav(pathname); }, [pathname]);
  return null;
}
