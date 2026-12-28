"use client";

import { useState } from "react";
import { appFileName, encodeApp } from "@/lib/builder/share";

/** Keep your app: download it as a file, or copy a link that carries the whole app. */
export default function ShareMenu({ code, prompt }: { code: string; prompt: string }) {
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const tell = (ok: boolean, text: string) => { setNote({ ok, text }); setTimeout(() => setNote(null), 4000); };

  function download() {
    const url = URL.createObjectURL(new Blob([code], { type: "text/html;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = appFileName(prompt);
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    tell(true, "Downloaded. Double-click the file to open your app anywhere.");
  }

  async function copyLink() {
    const enc = await encodeApp({ prompt, code });
    if (!enc.ok) return tell(false, enc.error);
    const url = `${location.origin}/build#app=${enc.token}`;
    try {
      await navigator.clipboard.writeText(url);
      tell(true, url.length > 8000 ? "Link copied. It is long, so some apps may cut it. Download is safer for big apps." : "Link copied! Whoever opens it sees your app first, read-only.");
    } catch {
      tell(false, "Couldn't copy automatically. Try Download .html instead.");
    }
  }

  return (
    <div className="flex items-center gap-1">
      {note && <span role="status" className={`hidden md:inline text-[11px] font-bold mr-1 max-w-[18rem] truncate ${note.ok ? "text-emerald-500" : "text-rose-500"}`} title={note.text}>{note.text}</span>}
      <button onClick={download} className="text-xs text-gray-500 hover:text-gray-900 dark:hover:text-white px-2.5 py-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5">⬇ Download .html</button>
      <button onClick={() => void copyLink()} className="text-xs text-gray-500 hover:text-gray-900 dark:hover:text-white px-2.5 py-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5">🔗 Copy a share link</button>
    </div>
  );
}
