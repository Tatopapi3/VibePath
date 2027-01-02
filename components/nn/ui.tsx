"use client";

import { useId, useState, type ReactNode } from "react";
import type { QuizQ } from "@/lib/nn/content";

/** A word with a plain-English definition on hover, focus or tap. */
export function Term({ children, def }: { children: ReactNode; def: string }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <span className="relative inline-block">
      <button
        type="button"
        aria-describedby={open ? id : undefined}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        className="cursor-help border-b border-dotted border-current font-semibold text-inherit focus-visible:outline-2 focus-visible:outline-violet-500"
      >{children}</button>
      {open && (
        <span id={id} role="tooltip" className="absolute left-1/2 top-full z-30 mt-1.5 w-60 -translate-x-1/2 rounded-xl border border-black/10 bg-white p-3 text-left text-xs font-normal leading-relaxed text-gray-700 shadow-xl dark:border-white/15 dark:bg-gray-900 dark:text-gray-200">
          {def}
        </span>
      )}
    </span>
  );
}

/** Text with glossary words underlined. Each glossary key is matched whole-word and case-insensitively, first time only. */
export function Glossed({ text, glossary }: { text: string; glossary: Record<string, string> }) {
  const keys = Object.keys(glossary).sort((a, b) => b.length - a.length);
  if (!keys.length) return <>{text}</>;
  const re = new RegExp(`\\b(${keys.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})\\b`, "i");
  const used = new Set<string>();
  const out: ReactNode[] = [];
  let rest = text, n = 0;
  while (rest) {
    const m = rest.match(re);
    if (!m || m.index === undefined) { out.push(rest); break; }
    const key = keys.find((k) => k.toLowerCase() === m[0].toLowerCase()) as string;
    if (used.has(key)) { out.push(rest.slice(0, m.index + m[0].length)); rest = rest.slice(m.index + m[0].length); continue; }
    used.add(key);
    if (m.index) out.push(rest.slice(0, m.index));
    out.push(<Term key={n++} def={glossary[key]}>{m[0]}</Term>);
    rest = rest.slice(m.index + m[0].length);
  }
  return <>{out}</>;
}

/** Python source with a copy button. Plain text, no highlighter, so it stays tiny. */
export function CodeBlock({ title, code }: { title: string; code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <figure className="overflow-hidden rounded-2xl border border-black/10 bg-slate-950 dark:border-white/10">
      <figcaption className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2.5 text-xs">
        <span className="font-bold text-slate-200">{title}</span>
        <button
          type="button"
          onClick={async () => { try { await navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* clipboard blocked */ } }}
          className="rounded-md border border-white/15 px-2 py-1 font-bold text-slate-300 hover:bg-white/10"
        >{copied ? "Copied" : "Copy"}</button>
      </figcaption>
      <pre tabIndex={0} aria-label={`Python code: ${title}`} className="overflow-x-auto p-4 text-[12.5px] leading-relaxed text-slate-100"><code>{code}</code></pre>
    </figure>
  );
}

/** Three multiple-choice questions. Reports once, when every answer is right. */
export function Quiz({ questions, accent, onPass, alreadyPassed }: { questions: QuizQ[]; accent: string; onPass: () => void; alreadyPassed?: boolean }) {
  const [picked, setPicked] = useState<(number | null)[]>(() => questions.map(() => null));
  const allRight = picked.every((p, i) => p === questions[i].answer);
  const answered = picked.filter((p) => p !== null).length;
  return (
    <div data-guide="nn-quiz">
      <ol className="space-y-5">
        {questions.map((q, qi) => {
          const p = picked[qi];
          return (
            <li key={qi} className="rounded-2xl border border-black/10 p-4 dark:border-white/10">
              <p className="text-sm font-bold text-gray-900 dark:text-white">{qi + 1}. {q.q}</p>
              <div role="radiogroup" aria-label={`Question ${qi + 1}`} className="mt-3 grid gap-2">
                {q.options.map((o, oi) => {
                  const chosen = p === oi;
                  const right = chosen && oi === q.answer;
                  const wrong = chosen && oi !== q.answer;
                  return (
                    <button
                      key={oi}
                      type="button"
                      role="radio"
                      aria-checked={chosen}
                      onClick={() => setPicked((cur) => { const n = cur.slice(); n[qi] = oi; return n; })}
                      className={`rounded-xl border px-3 py-2 text-left text-sm transition ${right ? "border-emerald-500/60 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200" : wrong ? "border-rose-500/60 bg-rose-500/10 text-rose-800 dark:text-rose-200" : "border-black/10 hover:border-violet-500/40 hover:bg-violet-500/5 dark:border-white/10"}`}
                    >
                      {right ? "✓ " : wrong ? "✗ " : ""}{o}
                    </button>
                  );
                })}
              </div>
              {p !== null && <p role="status" className={`mt-3 text-xs leading-relaxed ${p === q.answer ? "text-emerald-700 dark:text-emerald-300" : "text-rose-700 dark:text-rose-300"}`}>{p === q.answer ? "Right. " : "Not quite. "}{q.why}</p>}
            </li>
          );
        })}
      </ol>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        {allRight ? (
          <button type="button" onClick={onPass} className="rounded-xl px-5 py-2.5 text-sm font-black text-white shadow-lg" style={{ background: accent }}>{alreadyPassed ? "Passed ✓ (save again)" : "Save: I proved it ✓"}</button>
        ) : (
          <p className="text-xs text-gray-500 dark:text-gray-400">{answered} of {questions.length} answered. Every answer needs to be right to prove it.</p>
        )}
        {alreadyPassed && !allRight && <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">✓ You already passed this one</span>}
      </div>
    </div>
  );
}

/** The dark "screen" every lab draws on, so the visuals read the same in light and dark mode. */
export function Stage({ children, className = "", label }: { children: ReactNode; className?: string; label?: string }) {
  return (
    <div role={label ? "group" : undefined} aria-label={label} className={`rounded-2xl border border-slate-700/60 bg-slate-950 p-3 text-slate-100 shadow-inner ${className}`}>
      {children}
    </div>
  );
}

export function Btn({ children, onClick, active, disabled, title, tone = "default" }: { children: ReactNode; onClick?: () => void; active?: boolean; disabled?: boolean; title?: string; tone?: "default" | "primary" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-pressed={active}
      className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition disabled:opacity-40 ${tone === "primary" ? "border-transparent bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white shadow hover:brightness-110" : active ? "border-violet-400 bg-violet-500/20 text-white" : "border-slate-600 bg-slate-800 text-slate-100 hover:bg-slate-700"}`}
    >{children}</button>
  );
}

export function Slider({ label, value, min, max, step, onChange, format }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; format?: (v: number) => string }) {
  const id = useId();
  return (
    <div className="min-w-[8rem] flex-1">
      <label htmlFor={id} className="flex items-baseline justify-between text-[11px] font-bold text-slate-300"><span>{label}</span><span className="tabular-nums text-slate-100">{format ? format(value) : value}</span></label>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="mt-1 w-full accent-violet-400" />
    </div>
  );
}
