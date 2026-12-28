"use client";

import { useEffect, useState } from "react";
import { PREVIEW_STORAGE_SHIM, addCrossOriginToExternalScripts } from "@/lib/previewShim";

/** The learner's own app: an editable copy of its code beside a live, sandboxed preview. */
export default function LessonLab({ appCode, onCodeChange }: { appCode: string; onCodeChange: (code: string) => void }) {
  const [code, setCode] = useState(appCode);
  const [shown, setShown] = useState(appCode);

  // The preview follows the editor a moment after typing stops, so it does not reload on every keystroke.
  useEffect(() => {
    const t = setTimeout(() => { setShown(code); onCodeChange(code); }, 600);
    return () => clearTimeout(t);
  }, [code, onCodeChange]);

  return (
    <div className="grid lg:grid-cols-2 gap-3">
      <div className="min-w-0">
        <div className="flex items-center justify-between text-[11px] font-bold text-gray-500 dark:text-gray-400 mb-1">
          <span>Your app&apos;s code (edit it!)</span>
          <button onClick={() => setCode(appCode)} disabled={code === appCode} className="hover:text-violet-500 disabled:opacity-40">↺ Start over</button>
        </div>
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          spellCheck={false}
          aria-label="Edit your app's code"
          className="w-full h-80 rounded-xl bg-gray-950 text-emerald-100 border border-white/10 p-3 font-mono text-[12px] leading-[1.55] focus:outline-none focus:border-violet-400 resize-y"
        />
      </div>
      <div className="min-w-0">
        <div className="text-[11px] font-bold text-gray-500 dark:text-gray-400 mb-1">Live preview</div>
        <iframe
          title="Live preview of your app"
          srcDoc={PREVIEW_STORAGE_SHIM + addCrossOriginToExternalScripts(shown)}
          sandbox="allow-scripts"
          className="w-full h-80 rounded-xl border border-black/10 dark:border-white/10 bg-white"
        />
      </div>
    </div>
  );
}
