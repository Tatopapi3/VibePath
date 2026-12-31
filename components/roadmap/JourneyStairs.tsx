"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { JOURNEY, KIND_LABEL, currentStep, isStepDone, type JourneyStep } from "@/lib/roadmap/journey";
import { useRoadmapProgress } from "@/lib/roadmap/progress";
import { useNnProgress } from "@/lib/nn/progress";

// Scene geometry, in the 1000 x 625 units of the picture. Stair i: its tread spans x = X(i) .. X(i)+30 at height Y(i).
const W = 1000, H = 625;
const X = (i: number) => 320 + 30 * i;
const Y = (i: number) => 540 - 25 * i;
const pct = (v: number, of: number) => `${(v / of) * 100}%`;

/** Bullet colour by stage of the journey: data foundations, machine learning, deep learning, the LLM era. */
const groupColor = (n: number) => (n <= 7 ? "#38bdf8" : n <= 9 ? "#34d399" : n <= 15 ? "#a78bfa" : "#f472b6");

function Bullet({ step, done, size = 20 }: { step: JourneyStep; done: boolean; size?: number }) {
  return (
    <span aria-hidden className="inline-flex shrink-0 items-center justify-center rounded-full font-black text-slate-950" style={{ width: size, height: size, background: groupColor(step.n), fontSize: size * 0.52 }}>
      {done ? "✓" : step.n}
    </span>
  );
}

/** A student climbing from the platform to the street. Original art: a backpack, a hoodie and a lot of determination. */
function Student() {
  return (
    <svg viewBox="0 0 80 130" aria-hidden className="h-full w-full overflow-visible">
      <ellipse cx="40" cy="127" rx="24" ry="4" fill="#000" opacity="0.35" />
      {/* back leg */}
      <path d="M36 82 L30 104 L24 124" stroke="#1e3a8a" strokeWidth="10" strokeLinecap="round" fill="none" />
      <ellipse cx="22" cy="125" rx="9" ry="4.5" fill="#f8fafc" />
      {/* backpack */}
      <rect x="14" y="44" width="22" height="36" rx="9" fill="#fb923c" />
      <rect x="18" y="56" width="14" height="9" rx="3" fill="#ea580c" />
      {/* front leg lifted onto the next stair */}
      <path d="M42 82 L56 94 L58 108" stroke="#1d4ed8" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <ellipse cx="62" cy="110" rx="9" ry="4.5" fill="#f8fafc" />
      {/* hoodie */}
      <path d="M28 48 Q40 40 52 48 L54 84 Q40 90 26 84 Z" fill="#7c3aed" />
      <path d="M33 50 Q40 58 47 50" stroke="#a78bfa" strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* arm holding a book */}
      <path d="M50 56 L64 66" stroke="#7c3aed" strokeWidth="9" strokeLinecap="round" />
      <rect x="60" y="58" width="16" height="20" rx="2.5" fill="#fde68a" stroke="#92400e" strokeWidth="1.5" transform="rotate(12 68 68)" />
      <path d="M64 63 h8 M64 68 h8 M64 73 h5" stroke="#92400e" strokeWidth="1.2" transform="rotate(12 68 68)" />
      <circle cx="64" cy="68" r="4.2" fill="#d9a066" />
      {/* head */}
      <circle cx="44" cy="32" r="14" fill="#d9a066" />
      <path d="M30 30 Q30 14 44 15 Q58 14 58 28 Q52 22 44 23 Q36 22 30 30 Z" fill="#1f2937" />
      <circle cx="30" cy="21" r="5" fill="#1f2937" /><circle cx="37" cy="15" r="5.5" fill="#1f2937" /><circle cx="46" cy="14" r="5" fill="#1f2937" />
      <circle cx="49.5" cy="32" r="1.8" fill="#1f2937" />
      <path d="M46 38 Q50 41 54 37" stroke="#7c2d12" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <circle cx="53" cy="35" r="2.6" fill="#fb7185" opacity="0.5" />
    </svg>
  );
}

function Scene() {
  const path = useMemo(() => {
    let d = `M${X(0)} ${H} L${X(0)} ${Y(0)}`;
    for (let i = 0; i < JOURNEY.length; i++) { d += ` H${X(i) + 30}`; if (i < JOURNEY.length - 1) d += ` V${Y(i + 1)}`; }
    return d + ` H${W - 30} V${H} Z`;
  }, []);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} aria-hidden className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
      <defs>
        <pattern id="vp-tile" width="46" height="24" patternUnits="userSpaceOnUse">
          <rect width="46" height="24" fill="#1d3039" />
          <path d="M0 0.5 H46 M0 12.5 H46 M0.5 0 V12 M23.5 12 V24" stroke="#2a4350" strokeWidth="1.2" />
        </pattern>
        <linearGradient id="vp-wall-light" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fde68a" stopOpacity="0.18" /><stop offset="0.5" stopColor="#fde68a" stopOpacity="0" /></linearGradient>
        <linearGradient id="vp-concrete" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6b7280" /><stop offset="1" stopColor="#374151" /></linearGradient>
        <linearGradient id="vp-steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#334155" /><stop offset="0.5" stopColor="#94a3b8" /><stop offset="1" stopColor="#334155" /></linearGradient>
        <radialGradient id="vp-exit" cx="0.5" cy="1" r="1"><stop offset="0" stopColor="#fef3c7" /><stop offset="1" stopColor="#f59e0b" stopOpacity="0.7" /></radialGradient>
      </defs>
      {/* tiled wall and ceiling */}
      <rect width={W} height={H} fill="url(#vp-tile)" />
      <rect y="0" width={W} height="44" fill="#0b1218" />
      <rect width={W} height={H} fill="url(#vp-wall-light)" />
      <rect y="300" width={W} height="10" fill="#0f766e" opacity="0.55" />
      {[90, 280, 470, 660, 850].map((x) => <g key={x}><rect x={x} y="30" width="90" height="9" rx="4" fill="#fef9c3" /><rect x={x - 10} y="39" width="110" height="28" fill="#fef9c3" opacity="0.07" /></g>)}
      {/* big mosaic numerals on the wall */}
      <text x="395" y="190" fontSize="120" fontWeight="900" fill="#2a4350" fontFamily="ui-sans-serif, system-ui">42</text>
      {/* steel columns */}
      {[48, 214].map((x) => <g key={x}><rect x={x} y="44" width="22" height={H - 44} fill="url(#vp-steel)" />{Array.from({ length: 9 }, (_, k) => <circle key={k} cx={x + 4} cy={90 + k * 56} r="2" fill="#cbd5e1" opacity="0.7" />)}<rect x={x - 3} y="44" width="28" height="8" fill="#475569" /></g>)}
      {/* the train waiting at the platform */}
      <g>
        <rect x="0" y="536" width={X(0) - 10} height="26" fill="#0b0f14" />
        <path d="M0 548 H300 M0 556 H300" stroke="#475569" strokeWidth="3" />
        <rect x="8" y="372" width="296" height="150" rx="18" fill="#94a3b8" />
        <rect x="8" y="474" width="296" height="16" fill="#14b8a6" />
        {[0, 1, 2, 3].map((k) => <g key={k}><rect x={30 + k * 70} y="392" width="52" height="46" rx="8" fill="#fde68a" opacity="0.92" /><rect x={30 + k * 70} y="392" width="52" height="46" rx="8" fill="none" stroke="#475569" strokeWidth="3" /></g>)}
        <rect x="8" y="518" width="296" height="12" rx="4" fill="#1f2937" />
      </g>
      {/* the platform */}
      <rect x="0" y="562" width={X(0)} height={H - 562} fill="#4b5563" />
      <rect x="0" y="562" width={X(0)} height="9" fill="#facc15" />
      {Array.from({ length: 20 }, (_, k) => <circle key={k} cx={8 + k * 15} cy="580" r="2.2" fill="#ca8a04" />)}
      <text x="150" y="608" textAnchor="middle" fontSize="12" fontWeight="800" fill="#e5e7eb" letterSpacing="2.5" fontFamily="ui-sans-serif, system-ui">STAND CLEAR OF THE EDGE</text>
      {/* the sign */}
      <g>
        <line x1="90" y1="44" x2="90" y2="74" stroke="#94a3b8" strokeWidth="3" /><line x1="230" y1="44" x2="230" y2="74" stroke="#94a3b8" strokeWidth="3" />
        <rect x="30" y="74" width="270" height="62" rx="9" fill="#0f172a" stroke="#e2e8f0" strokeWidth="3" />
        <text x="165" y="106" textAnchor="middle" fontSize="24" fontWeight="900" fill="#fff" letterSpacing="1.5" fontFamily="ui-sans-serif, system-ui">TIMES SQ – 42 ST</text>
        {["#38bdf8", "#34d399", "#fbbf24", "#a78bfa", "#f472b6", "#fb923c", "#94a3b8"].map((c, k) => <circle key={c} cx={80 + k * 25} cy="122" r="7" fill={c} />)}
      </g>
      {/* the street exit at the top of the stairs */}
      <g>
        <rect x="906" y="10" width="88" height="56" rx="6" fill="url(#vp-exit)" />
        <rect x="906" y="10" width="88" height="56" rx="6" fill="none" stroke="#fde68a" strokeWidth="3" />
        <text x="950" y="40" textAnchor="middle" fontSize="12" fontWeight="900" fill="#0f172a" fontFamily="ui-sans-serif, system-ui">TO THE</text>
        <text x="950" y="57" textAnchor="middle" fontSize="14" fontWeight="900" fill="#0f172a" letterSpacing="1" fontFamily="ui-sans-serif, system-ui">STREET</text>
      </g>
      {/* the stairs */}
      <path d={path} fill="url(#vp-concrete)" />
      <path d={path} fill="none" stroke="#111827" strokeWidth="2" strokeLinejoin="round" />
      {JOURNEY.map((_, i) => <rect key={i} x={X(i)} y={Y(i)} width="30" height="5" fill="#facc15" />)}
      {JOURNEY.map((_, i) => <rect key={i} x={X(i)} y={Y(i) + 5} width="3" height="20" fill="#000" opacity="0.18" />)}
      {/* dotted leaders from each label to its stair */}
      {JOURNEY.map((_, i) => <path key={i} d={`M${X(i) - 96} ${Y(i) - 12} L${X(i) - 2} ${Y(i) - 3}`} stroke="#94a3b8" strokeOpacity="0.6" strokeWidth="1.6" strokeDasharray="3 4" />)}
    </svg>
  );
}

export default function JourneyStairs() {
  const { done: doneDays, ready: r1 } = useRoadmapProgress();
  const { passed, ready: r2 } = useNnProgress();
  const ready = r1 && r2;
  const doneList = useMemo(() => JOURNEY.map((s) => ready && isStepDone(s, doneDays, passed)), [ready, doneDays, passed]);
  const target = currentStep(doneList);
  // the student starts at the bottom and climbs to the current stair once progress is known
  const [shown, setShown] = useState(0);
  useEffect(() => { const id = requestAnimationFrame(() => setShown(target)); return () => cancelAnimationFrame(id); }, [target]);
  const finished = doneList.filter(Boolean).length;

  return (
    <section data-guide="roadmap-journey" aria-labelledby="journey-title" className="scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-black uppercase tracking-widest text-amber-600 dark:text-amber-300">The engineer journey</p>
          <h2 id="journey-title" className="mt-1 text-3xl font-black tracking-tight text-gray-900 dark:text-white sm:text-4xl">A journey, not a shortcut.</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gray-500 dark:text-gray-400">Twenty steps from your first line of Python up to AI you can run in production. Every step opens a lesson, a lab or a cheat sheet. Steps you finish get a tick, and the student climbs to the next one.</p>
        </div>
        <p className="text-xs font-bold text-gray-500 dark:text-gray-400" aria-live="polite">{ready ? `${finished} of ${JOURNEY.length} steps ticked` : ""}</p>
      </div>

      {/* desktop: the Times Square staircase */}
      <div className="relative mt-6 hidden overflow-hidden rounded-3xl border border-slate-700/70 bg-slate-950 shadow-2xl md:block" style={{ aspectRatio: `${W} / ${H}` }}>
        <Scene />
        <ol aria-label="The 20 steps of the journey" className="absolute inset-0 m-0 list-none p-0">
          {JOURNEY.map((s, i) => {
            const isDone = doneList[i], here = i === target;
            return (
              <li key={s.n} className="group absolute" style={{ right: pct(W - (X(i) - 100), W), top: pct(Y(i) - 25, H), height: pct(23, H), zIndex: here ? 30 : 20 }}>
                <Link href={s.href} aria-current={here ? "step" : undefined} className={`flex h-full items-center gap-1.5 whitespace-nowrap rounded-full border pl-1 pr-2.5 text-[10.5px] font-extrabold leading-none shadow-md outline-offset-2 transition focus-visible:outline-2 focus-visible:outline-amber-300 lg:text-[12px] ${here ? "border-amber-300 bg-amber-300 text-slate-950" : isDone ? "border-emerald-400/60 bg-emerald-950/90 text-emerald-100" : "border-slate-600 bg-slate-900/95 text-slate-100 hover:border-slate-300"}`}>
                  <Bullet step={s} done={isDone} size={17} />
                  <span>{s.short}</span>
                </Link>
                <div role="tooltip" className={`pointer-events-none absolute top-full z-40 mt-1.5 hidden w-60 rounded-xl border border-slate-600 bg-slate-900 p-3 text-left shadow-2xl group-focus-within:block group-hover:block ${i < 8 ? "left-0" : "right-0"}`}>
                  <p className="text-[10px] font-black uppercase tracking-widest" style={{ color: groupColor(s.n) }}>Step {s.n} · {KIND_LABEL[s.kind]}</p>
                  <p className="mt-1 text-xs font-black text-white">{s.title}</p>
                  <p className="mt-1 text-[11px] font-normal leading-snug text-slate-300">{s.blurb}</p>
                  <p className="mt-2 text-[11px] font-bold text-amber-300">{isDone ? "✓ Done. Open it again →" : here ? "You are here. Open it →" : "Open it →"}</p>
                </div>
              </li>
            );
          })}
        </ol>
        <div aria-hidden className="pointer-events-none absolute z-10 motion-safe:transition-[left,top] motion-safe:duration-[1400ms] motion-safe:ease-in-out" style={{ left: pct(X(shown) + 15 - 28, W), top: pct(Y(shown) - 100, H), width: pct(56, W), height: pct(100, H) }}>
          <div className="h-full w-full vp-nn-hop"><Student /></div>
        </div>
      </div>

      {/* phones: the same journey as a ladder */}
      <ol aria-label="The 20 steps of the journey" className="relative mt-6 space-y-2 md:hidden">
        <span aria-hidden className="absolute bottom-3 left-[1.15rem] top-3 w-1 rounded-full bg-gradient-to-t from-sky-400 via-violet-400 to-fuchsia-400 opacity-50" />
        {[...JOURNEY].reverse().map((s) => {
          const i = s.n - 1, isDone = doneList[i], here = i === target;
          return (
            <li key={s.n} className="relative pl-12">
              <span className="absolute left-0 top-3"><Bullet step={s} done={isDone} size={36} /></span>
              {here && <span aria-hidden className="absolute -left-1 -top-11 h-14 w-10"><Student /></span>}
              <Link href={s.href} aria-current={here ? "step" : undefined} className={`block rounded-2xl border p-3 transition ${here ? "border-amber-400/70 bg-amber-400/10" : isDone ? "border-emerald-500/40 bg-emerald-500/5" : "border-black/10 bg-white/60 dark:border-white/10 dark:bg-white/[0.03]"}`}>
                <p className="text-[10px] font-black uppercase tracking-widest" style={{ color: groupColor(s.n) }}>Step {s.n} · {KIND_LABEL[s.kind]}{here ? " · you are here" : ""}</p>
                <p className="mt-0.5 text-sm font-black text-gray-900 dark:text-white">{s.title}</p>
                <p className="mt-0.5 text-xs leading-snug text-gray-500 dark:text-gray-400">{s.blurb}</p>
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
