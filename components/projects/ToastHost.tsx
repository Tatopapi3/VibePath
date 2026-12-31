"use client";

import type { Toast } from "@/lib/projects/useProjectList";

export default function ToastHost({ toasts, onDismiss }: { toasts: Toast[]; onDismiss: (id: number) => void }) {
  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[95] flex flex-col gap-2 items-center" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} role="status" className="flex items-center gap-3 rounded-xl bg-gray-900 text-white dark:bg-white dark:text-gray-900 px-4 py-2.5 text-sm shadow-xl">
          <span>{t.text}</span>
          {t.undo && <button onClick={() => { t.undo?.(); onDismiss(t.id); }} className="font-black underline">Undo</button>}
        </div>
      ))}
    </div>
  );
}
