"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import type { CheatSheet } from "@/lib/cheatsheets/types";
import SheetNav from "./SheetNav";
import CheatSheetView from "./CheatSheetView";

function Inner({ sheet }: { sheet: CheatSheet }) {
  const sp = useSearchParams();
  const embed = sp.get("embed") === "1";
  const start = sp.get("start") === "1";
  const nextRaw = sp.get("next") ?? "";
  // only ever send people back into a lesson of ours
  const next = /^\/lesson\/[\w-]+$/.test(nextRaw) ? nextRaw : null;
  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      {!embed && <SheetNav trail={[{ label: sheet.title }]} />}
      <CheatSheetView sheet={sheet} embed={embed} forceStart={start} backTo={next} />
    </div>
  );
}

export default function SheetPage({ sheet }: { sheet: CheatSheet }) {
  return <Suspense fallback={null}><Inner sheet={sheet} /></Suspense>;
}
