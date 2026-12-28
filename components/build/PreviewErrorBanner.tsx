"use client";

/** Shown under the tab bar when the app throws while running in the preview. */
export default function PreviewErrorBanner({ message, onFix, onDismiss }: { message: string; onFix: () => void; onDismiss: () => void }) {
  return (
    <div role="alert" className="mx-4 mt-3 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 flex flex-wrap items-center gap-x-3 gap-y-2">
      <span aria-hidden className="text-base">⚠️</span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-black text-rose-700 dark:text-rose-300">Your app ran into an error</p>
        <p className="text-[12px] font-mono text-rose-800 dark:text-rose-200 truncate" title={message}>{message}</p>
      </div>
      <button onClick={onFix} className="shrink-0 px-3 py-1.5 rounded-lg text-xs font-black text-white bg-gradient-to-r from-rose-500 to-orange-500 hover:brightness-110">🔧 Try to fix it</button>
      <button onClick={onDismiss} aria-label="Dismiss the error" className="shrink-0 w-6 h-6 rounded-md text-lg leading-none text-rose-500 hover:bg-rose-500/10">×</button>
    </div>
  );
}
