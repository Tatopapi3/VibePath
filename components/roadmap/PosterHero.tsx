import Link from "next/link";

// The doodle poster at the top of the AI Roadmap page: a winding path through the six ideas that make up modern AI
// products, from prompting to orchestration. Original art. Every sticker opens the AI Engineer lesson that teaches it.
const STEPS = [
  { id: "prompting", label: "Prompting", hint: "Tell it what you want", href: "/roadmap/ai-engineer/1/4", x: 318, y: 436, fill: "#c4b5fd" },
  { id: "rag", label: "RAG", hint: "Give it your own data", href: "/roadmap/ai-engineer/4/1", x: 452, y: 326, fill: "#86efac" },
  { id: "agents", label: "Agents", hint: "Let it use tools", href: "/roadmap/ai-engineer/5/1", x: 610, y: 432, fill: "#fdba74" },
  { id: "mcp", label: "MCP", hint: "Plug in any tool", href: "/roadmap/ai-engineer/5/1", x: 704, y: 298, fill: "#d8b4fe" },
  { id: "evaluation", label: "Evaluation", hint: "Measure if it works", href: "/roadmap/ai-engineer/7/1", x: 826, y: 410, fill: "#5eead4" },
  { id: "orchestration", label: "Orchestration", hint: "Agents that team up", href: "/roadmap/ai-engineer/6/1", x: 790, y: 190, fill: "#fde047" },
] as const;

const INK = "#1f2937";

const star = (cx: number, cy: number, r: number) => {
  const pts = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; return `${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`; });
  return pts.join(" ");
};
const sparkle = (cx: number, cy: number, r: number) => `M${cx} ${cy - r} Q${cx} ${cy} ${cx + r} ${cy} Q${cx} ${cy} ${cx} ${cy + r} Q${cx} ${cy} ${cx - r} ${cy} Q${cx} ${cy} ${cx} ${cy - r}Z`;

/** A hand-drawn-looking friendly character with both arms up. */
function Cheerer() {
  return (
    <g transform="translate(60 250) scale(1.25)" filter="url(#vp-wobble)">
      {/* legs */}
      <path d="M62 150 L56 192 M82 150 L90 192" stroke={INK} strokeWidth="13" strokeLinecap="round" />
      <path d="M62 150 L56 192 M82 150 L90 192" stroke="#3b82f6" strokeWidth="8" strokeLinecap="round" />
      <ellipse cx="52" cy="196" rx="13" ry="7" fill="#fff" stroke={INK} strokeWidth="3" /><ellipse cx="94" cy="196" rx="13" ry="7" fill="#fff" stroke={INK} strokeWidth="3" />
      {/* arms up */}
      <path d="M52 100 L22 56 M92 100 L122 54" stroke={INK} strokeWidth="14" strokeLinecap="round" />
      <path d="M52 100 L22 56 M92 100 L122 54" stroke="#8b5cf6" strokeWidth="9" strokeLinecap="round" />
      <circle cx="20" cy="50" r="9" fill="#e8b88a" stroke={INK} strokeWidth="3" /><circle cx="124" cy="48" r="9" fill="#e8b88a" stroke={INK} strokeWidth="3" />
      {/* hoodie */}
      <path d="M46 98 Q72 84 98 98 L102 156 Q72 168 42 156 Z" fill="#8b5cf6" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M58 100 Q72 118 86 100" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <path d="M72 116 V140" stroke="#c4b5fd" strokeWidth="3" strokeLinecap="round" />
      <rect x="58" y="134" width="28" height="12" rx="5" fill="#a78bfa" stroke={INK} strokeWidth="2.5" />
      {/* head */}
      <circle cx="72" cy="60" r="30" fill="#e8b88a" stroke={INK} strokeWidth="3.5" />
      <path d="M44 56 Q40 28 72 28 Q104 28 100 56 Q92 42 72 42 Q54 42 44 56Z" fill={INK} />
      <circle cx="46" cy="36" r="9" fill={INK} /><circle cx="60" cy="26" r="10" fill={INK} /><circle cx="78" cy="24" r="10" fill={INK} /><circle cx="95" cy="33" r="9" fill={INK} />
      <ellipse cx="60" cy="62" rx="3.4" ry="4.4" fill={INK} /><ellipse cx="84" cy="62" rx="3.4" ry="4.4" fill={INK} />
      <path d="M58 74 Q72 88 86 74 Z" fill="#7f1d1d" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M62 78 Q72 84 82 78" fill="#fb7185" />
      <circle cx="50" cy="72" r="5" fill="#fb7185" opacity="0.55" /><circle cx="94" cy="72" r="5" fill="#fb7185" opacity="0.55" />
    </g>
  );
}

export default function PosterHero() {
  // a smooth path through the sticker centres, with an arrow between each pair
  const pts = STEPS.map((s) => [s.x, s.y] as const);
  const segs = pts.slice(0, -1).map(([x1, y1], i) => {
    const [x2, y2] = pts[i + 1];
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
    const sx = x1 + ux * 70, sy = y1 + uy * 42, ex = x2 - ux * 72, ey = y2 - uy * 44;
    const bend = i % 2 ? -34 : 34;
    return `M${sx.toFixed(0)} ${sy.toFixed(0)} Q${((sx + ex) / 2 - uy * bend).toFixed(0)} ${((sy + ey) / 2 + ux * bend).toFixed(0)} ${ex.toFixed(0)} ${ey.toFixed(0)}`;
  });

  return (
    <section data-guide="roadmap-hero" aria-labelledby="roadmap-title" className="relative overflow-hidden rounded-[2rem] border-[3px] shadow-[8px_8px_0_0_rgba(31,41,55,0.9)]" style={{ borderColor: INK, background: "#fffaf0" }}>
      <svg viewBox="0 0 960 540" aria-hidden className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id="vp-paper" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" fill="none" stroke="#eadfc8" strokeWidth="1.2" /></pattern>
          <filter id="vp-wobble" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="4" result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" /></filter>
        </defs>
        <rect width="960" height="540" fill="url(#vp-paper)" />
      </svg>

      <div className="relative z-10 px-5 pb-3 pt-7 sm:px-9 sm:pt-9">
        <p className="inline-block -rotate-1 rounded-md border-[3px] px-3 py-1 text-[11px] font-black uppercase tracking-[0.2em]" style={{ borderColor: INK, background: "#fde047", color: INK }}>Your map to building with AI</p>
        <h1 id="roadmap-title" className="mt-3 max-w-xl text-[2.6rem] font-black leading-[0.95] tracking-tight sm:text-6xl" style={{ color: INK }}>
          The <span className="relative inline-block"><span className="relative z-10">AI</span><span aria-hidden className="absolute inset-x-[-4px] bottom-1 z-0 h-[42%] -rotate-1 rounded-sm" style={{ background: "#c4b5fd" }} /></span> Roadmap
        </h1>
        <p className="mt-3 max-w-md text-sm font-semibold leading-relaxed sm:text-base" style={{ color: "#374151" }}>From a single prompt to agents you can trust. Follow the path, then pick a track below and build your way through it.</p>
      </div>

      {/* the poster itself (tablet and up) */}
      <div className="relative hidden aspect-[960/540] w-full sm:block" style={{ marginTop: "-8.5rem" }}>
        <svg viewBox="0 0 960 540" role="group" aria-label="The path: Prompting, RAG, Agents, MCP, Evaluation, Orchestration" className="absolute inset-0 h-full w-full">
          <defs>
            <marker id="vp-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1 L9 5 L1 9" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></marker>
          </defs>
          <Cheerer />
          {/* confetti: stars and sparkles */}
          {[[250, 232, 13, "#fde047"], [560, 150, 11, "#fb923c"], [900, 290, 12, "#5eead4"], [400, 478, 10, "#c4b5fd"], [700, 500, 11, "#fde047"], [920, 480, 9, "#f9a8d4"]].map(([x, y, r, c], i) => (
            <polygon key={i} points={star(+x, +y, +r)} fill={String(c)} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" className="vp-nn-twinkle" style={{ ["--d" as string]: `${i * 0.4}s` }} />
          ))}
          {[[300, 150, 16], [880, 90, 14], [130, 470, 12], [560, 230, 12], [470, 500, 10]].map(([x, y, r], i) => (
            <path key={i} d={sparkle(+x, +y, +r)} fill="#fff" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" className="vp-nn-twinkle" style={{ ["--d" as string]: `${0.2 + i * 0.5}s` }} />
          ))}
                    <path d="M96 524 q10 -12 20 0 t20 0 t20 0" fill="none" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
          {/* the winding path */}
          {segs.map((d, i) => <path key={i} d={d} fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" strokeDasharray="2 11" markerEnd="url(#vp-arrow)" filter="url(#vp-wobble)" />)}
          {/* the stickers */}
          {STEPS.map((s, i) => (
            <Link key={s.id} href={s.href} aria-label={`${i + 1}. ${s.label}: ${s.hint}`}>
              <g className="group cursor-pointer outline-none" transform={`translate(${s.x} ${s.y}) rotate(${i % 2 ? 2.5 : -2.5})`}>
                <title>{`${s.label}: ${s.hint}`}</title>
                <g className="transition-transform duration-200 group-hover:-translate-y-1 group-focus-visible:-translate-y-1 motion-reduce:transition-none">
                  <rect x="-62" y="-30" width="134" height="68" rx="20" fill={INK} />
                  <rect x="-66" y="-36" width="134" height="68" rx="20" fill={s.fill} stroke={INK} strokeWidth="4" filter="url(#vp-wobble)" />
                  <circle cx="-50" cy="-22" r="9" fill="#fff" stroke={INK} strokeWidth="2.5" />
                  <text x="-50" y="-18" textAnchor="middle" fontSize="11" fontWeight="900" fill={INK} fontFamily="ui-sans-serif, system-ui">{i + 1}</text>
                  <text x="2" y="-1" textAnchor="middle" fontSize={s.label.length > 9 ? 17 : 22} fontWeight="900" fill={INK} fontFamily="ui-sans-serif, system-ui">{s.label}</text>
                  <text x="2" y="19" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#374151" fontFamily="ui-sans-serif, system-ui">{s.hint}</text>
                </g>
                <rect x="-66" y="-36" width="134" height="68" rx="20" fill="none" stroke="#7c3aed" strokeWidth="0" className="group-focus-visible:[stroke-width:5]" />
              </g>
            </Link>
          ))}
        </svg>
      </div>

      {/* phones: the same six ideas as a list of stickers */}
      <ol aria-label="The six ideas" className="relative z-10 grid grid-cols-2 gap-3 px-5 pb-6 pt-3 sm:hidden">
        {STEPS.map((s, i) => (
          <li key={s.id}>
            <Link href={s.href} className="block rounded-2xl border-[3px] p-3 shadow-[3px_3px_0_0_rgba(31,41,55,0.9)]" style={{ borderColor: INK, background: s.fill, color: INK }}>
              <span className="text-[10px] font-black uppercase tracking-widest" style={{ color: "#1f2937" }}>Step {i + 1}</span>
              <span className="block text-lg font-black leading-tight">{s.label}</span>
              <span className="mt-0.5 block text-[11px] font-semibold leading-snug" style={{ color: "#374151" }}>{s.hint}</span>
            </Link>
          </li>
        ))}
      </ol>

      <div className="relative z-10 flex flex-wrap items-center gap-3 border-t-[3px] px-5 py-3.5 sm:px-9" style={{ borderColor: INK, background: "#fff3c4" }}>
        <span className="text-xs font-black uppercase tracking-widest" style={{ color: INK }}>Jump to</span>
        {[["#journey", "The journey"], ["#tracks", "Pick a track"]].map(([h, l]) => <a key={h} href={h} className="rounded-full border-[3px] bg-white px-3 py-1 text-xs font-black hover:-translate-y-0.5 transition-transform motion-reduce:transition-none" style={{ borderColor: INK, color: INK }}>{l}</a>)}
        <Link href="/roadmap/neural-networks" className="rounded-full border-[3px] px-3 py-1 text-xs font-black hover:-translate-y-0.5 transition-transform motion-reduce:transition-none" style={{ borderColor: INK, background: "#c4b5fd", color: INK }}>Neural network labs →</Link>
      </div>
    </section>
  );
}
