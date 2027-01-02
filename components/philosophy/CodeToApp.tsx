// Hero art for Juan's Philosophy: code being typed on the left, the app it makes appearing on the right.
// Original artwork. Everything loops gently and stands still (fully drawn) when the visitor prefers reduced motion.
const LINES = [
  { w: 120, x: 0, c: "#a78bfa" }, { w: 170, x: 16, c: "#34d399" }, { w: 96, x: 16, c: "#f472b6" },
  { w: 150, x: 16, c: "#fbbf24" }, { w: 64, x: 0, c: "#a78bfa" }, { w: 138, x: 0, c: "#38bdf8" }, { w: 104, x: 16, c: "#34d399" },
];

export default function CodeToApp({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 560 330" role="img" aria-label="Code being typed line by line on the left while the app it describes appears on the right" className={className}>
      <defs>
        <linearGradient id="ph-glow" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8b5cf6" /><stop offset="1" stopColor="#ec4899" /></linearGradient>
        <filter id="ph-shadow" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#7c3aed" floodOpacity="0.25" /></filter>
      </defs>
      {/* code window */}
      <g filter="url(#ph-shadow)">
        <rect x="14" y="30" width="270" height="262" rx="18" fill="#0f172a" stroke="#334155" strokeWidth="2" />
        <rect x="14" y="30" width="270" height="36" rx="18" fill="#1e293b" />
        <rect x="14" y="50" width="270" height="16" fill="#1e293b" />
        <circle cx="38" cy="48" r="5.5" fill="#f87171" /><circle cx="58" cy="48" r="5.5" fill="#fbbf24" /><circle cx="78" cy="48" r="5.5" fill="#34d399" />
        <text x="270" y="52" textAnchor="end" fontSize="11" fontFamily="ui-monospace, monospace" fill="#94a3b8">app code</text>
        {LINES.map((l, i) => (
          <g key={i}>
            <text x="32" y={102 + i * 24} fontSize="10" fontFamily="ui-monospace, monospace" fill="#475569">{i + 1}</text>
            <rect className="vp-ph-type" x={56 + l.x} y={93 + i * 24} width={l.w} height="11" rx="5.5" fill={l.c} opacity="0.9" style={{ animationDelay: `${i * 0.35}s` }} />
          </g>
        ))}
        <rect className="vp-ph-caret" x="56" y="264" width="8" height="14" rx="2" fill="#e2e8f0" />
      </g>

      {/* arrow */}
      <g>
        <path d="M298 160 C 318 140, 330 140, 350 160" fill="none" stroke="url(#ph-glow)" strokeWidth="5" strokeLinecap="round" className="vp-ph-flow" />
        <path d="M344 148 L352 162 L336 164" fill="none" stroke="#ec4899" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <text x="324" y="196" textAnchor="middle" fontSize="12" fontWeight="700" fill="#a78bfa">builds</text>
      </g>

      {/* the app */}
      <g filter="url(#ph-shadow)">
        <rect x="372" y="14" width="176" height="300" rx="28" fill="#fff" stroke="#1f2937" strokeWidth="3" />
        <rect x="444" y="24" width="32" height="6" rx="3" fill="#cbd5e1" />
        <g className="vp-ph-pop" style={{ animationDelay: "0.3s" }}>
          <rect x="388" y="48" width="144" height="44" rx="12" fill="url(#ph-glow)" />
          <rect x="402" y="64" width="78" height="10" rx="5" fill="#fff" opacity="0.9" />
        </g>
        <g className="vp-ph-pop" style={{ animationDelay: "0.9s" }}>
          <rect x="388" y="106" width="144" height="44" rx="12" fill="#ede9fe" />
          <circle cx="410" cy="128" r="10" fill="#8b5cf6" />
          <rect x="430" y="118" width="80" height="8" rx="4" fill="#7c3aed" opacity="0.7" /><rect x="430" y="133" width="54" height="7" rx="3.5" fill="#a78bfa" opacity="0.7" />
        </g>
        <g className="vp-ph-pop" style={{ animationDelay: "1.5s" }}>
          <rect x="388" y="164" width="144" height="44" rx="12" fill="#dcfce7" />
          <circle cx="410" cy="186" r="10" fill="#10b981" />
          <rect x="430" y="176" width="70" height="8" rx="4" fill="#059669" opacity="0.7" /><rect x="430" y="191" width="46" height="7" rx="3.5" fill="#34d399" opacity="0.8" />
        </g>
        <g className="vp-ph-pop" style={{ animationDelay: "2.1s" }}>
          <rect x="388" y="222" width="144" height="44" rx="12" fill="#fce7f3" />
          <circle cx="410" cy="244" r="10" fill="#ec4899" />
          <rect x="430" y="234" width="88" height="8" rx="4" fill="#be185d" opacity="0.6" /><rect x="430" y="249" width="50" height="7" rx="3.5" fill="#f472b6" opacity="0.8" />
        </g>
        <g className="vp-ph-pop" style={{ animationDelay: "2.7s" }}>
          <rect x="412" y="278" width="96" height="24" rx="12" fill="#1f2937" />
          <rect x="436" y="287" width="48" height="6" rx="3" fill="#fff" opacity="0.9" />
        </g>
      </g>

      {/* sparkles */}
      <g fill="#fbbf24">
        <path d="M330 40 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4z" /><path d="M300 300 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" opacity="0.7" />
      </g>
    </svg>
  );
}
