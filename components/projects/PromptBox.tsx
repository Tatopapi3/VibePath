"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";

export type StartMode = "build" | "plan";

interface Recognition { lang: string; interimResults: boolean; continuous: boolean; start(): void; stop(): void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal?: boolean }> }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null }
type RecognitionCtor = new () => Recognition;
const recognitionCtor = (): RecognitionCtor | null => {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};

export interface PromptBoxHandle { focus: () => void }

/**
 * The big "what do you want to build" box: a few lines of text, a mode (Build now, or Plan it first with the PRD questions),
 * a microphone when the browser can dictate, and a send button. Cmd/Ctrl + Enter sends.
 */
const PromptBox = forwardRef<PromptBoxHandle, { name?: string; onStart: (idea: string, mode: StartMode) => void }>(function PromptBox({ name, onStart }, ref) {
  const [text, setText] = useState("");
  const [mode, setMode] = useState<StartMode>("build");
  const [listening, setListening] = useState(false);
  const [canDictate, setCanDictate] = useState(false);
  const area = useRef<HTMLTextAreaElement>(null);
  const rec = useRef<Recognition | null>(null);
  useImperativeHandle(ref, () => ({ focus: () => { area.current?.focus(); area.current?.scrollIntoView({ block: "center", behavior: "smooth" }); } }));
  useEffect(() => { setCanDictate(!!recognitionCtor()); return () => rec.current?.stop(); }, []);

  const send = () => { const t = text.trim(); if (t) onStart(t, mode); };

  function toggleMic() {
    if (listening) { rec.current?.stop(); return; }
    const Ctor = recognitionCtor();
    if (!Ctor) return;
    const r = new Ctor();
    r.lang = document.documentElement.lang || "en-US"; r.interimResults = false; r.continuous = false;
    const base = text.trim();
    r.onresult = (e) => { const said = Array.from(e.results).map((x) => x[0]?.transcript ?? "").join(" ").trim(); if (said) setText(`${base}${base ? " " : ""}${said}`.slice(0, 1500)); };
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    rec.current = r; setListening(true);
    try { r.start(); } catch { setListening(false); }
  }

  return (
    <form data-guide="projects-prompt" onSubmit={(e) => { e.preventDefault(); send(); }} className="rounded-3xl border border-black/10 dark:border-white/15 bg-white dark:bg-gray-900 shadow-xl shadow-violet-500/5 p-4 sm:p-5">
      <label htmlFor="idea" className="sr-only">Describe the app you want to build{name ? `, ${name}` : ""}</label>
      <textarea
        id="idea" ref={area} value={text} rows={3} maxLength={1500}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); send(); } }}
        placeholder="Describe the app you want. For example: a habit tracker with a weekly checklist and streaks."
        className="w-full resize-none bg-transparent text-base text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none"
      />
      <div className="mt-2 flex items-center gap-2">
        <label htmlFor="start-mode" className="sr-only">How to start</label>
        <select id="start-mode" value={mode} onChange={(e) => setMode(e.target.value as StartMode)} className="rounded-full border border-black/10 dark:border-white/15 bg-gray-50 dark:bg-gray-950 px-3 py-1.5 text-xs font-bold text-gray-700 dark:text-gray-200">
          <option value="build">Build it now</option>
          <option value="plan">Plan first (PRD)</option>
        </select>
        <span className="hidden sm:block text-[11px] text-gray-400">{mode === "plan" ? "We ask three short questions, then build to your plan." : "Cmd or Ctrl + Enter to send"}</span>
        <div className="ml-auto flex items-center gap-2">
          {canDictate && (
            <button type="button" onClick={toggleMic} aria-pressed={listening} aria-label={listening ? "Stop dictating" : "Dictate your idea"}
              className={`h-9 w-9 rounded-full border text-sm ${listening ? "border-rose-500 bg-rose-500/10 text-rose-500" : "border-black/10 dark:border-white/15 text-gray-600 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/10"}`}>🎙</button>
          )}
          <button type="submit" disabled={!text.trim()} aria-label={mode === "plan" ? "Start planning" : "Build my app"} className="h-9 min-w-9 px-3 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white text-sm font-black disabled:opacity-40 disabled:cursor-not-allowed">↑</button>
        </div>
      </div>
    </form>
  );
});
export default PromptBox;
