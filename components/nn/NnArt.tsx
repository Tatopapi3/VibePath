import type { NnId } from "@/lib/nn/content";

/** The animated picture on each overview panel. Pure SVG + CSS keyframes (stilled by prefers-reduced-motion). */
export default function NnArt({ id, accent }: { id: NnId; accent: string }) {
  const common = { viewBox: "0 0 240 150", "aria-hidden": true, className: "h-full w-full" } as const;
  const dim = "#475569";

  if (id === "feedforward") {
    const cols = [3, 4, 4, 2];
    const x = (c: number) => 30 + c * 60, y = (c: number, i: number) => 75 + (i - (cols[c] - 1) / 2) * 26;
    return (
      <svg {...common}>
        {cols.slice(0, -1).flatMap((n, c) => Array.from({ length: n }, (_, i) => Array.from({ length: cols[c + 1] }, (_, j) => (
          <line key={`${c}${i}${j}`} x1={x(c)} y1={y(c, i)} x2={x(c + 1)} y2={y(c + 1, j)} stroke={accent} strokeWidth="1.2" className="vp-nn-pulse" style={{ ["--d" as string]: `${(c * 0.5 + ((i + j) % 3) * 0.25).toFixed(2)}s` }} />
        ))))}
        {cols.map((n, c) => Array.from({ length: n }, (_, i) => <circle key={`${c}${i}`} cx={x(c)} cy={y(c, i)} r="7" fill="#0f172a" stroke={accent} strokeWidth="2" />))}
        <g fill="#94a3b8" fontSize="8" fontWeight="700" textAnchor="middle"><text x={x(0)} y="142">input</text><text x={x(3)} y="142">answer</text></g>
      </svg>
    );
  }

  if (id === "convolutional") {
    const lit = new Set([2 + 6 * 1, 2 + 6 * 2, 0 + 6 * 2, 1 + 6 * 2, 3 + 6 * 2, 4 + 6 * 2, 2 + 6 * 3, 2 + 6 * 4]);
    return (
      <svg {...common}>
        <g transform="translate(18 20)">
          {Array.from({ length: 36 }, (_, i) => <rect key={i} x={(i % 6) * 12} y={Math.floor(i / 6) * 12} width="11" height="11" rx="1.5" fill={lit.has(i) ? "#e2e8f0" : "#1e293b"} />)}
          <rect className="vp-nn-kernel" x="-1" y="-1" width="38" height="38" rx="3" fill={accent} fillOpacity="0.18" stroke={accent} strokeWidth="2" style={{ transform: "translate(0,0)" }} />
        </g>
        <path d="M108 75 h22" stroke={dim} strokeWidth="2" markerEnd="url(#arr)" />
        <defs><marker id="arr" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L6 3 L0 6 z" fill={dim} /></marker></defs>
        <g transform="translate(138 38)">
          {Array.from({ length: 16 }, (_, i) => <rect key={i} x={(i % 4) * 17} y={Math.floor(i / 4) * 17} width="15" height="15" rx="2" fill={accent} className="vp-nn-pulse" style={{ ["--d" as string]: `${((i % 4) * 0.3 + Math.floor(i / 4) * 0.3).toFixed(2)}s` }} />)}
        </g>
        <g fill="#94a3b8" fontSize="8" fontWeight="700" textAnchor="middle"><text x="54" y="142">picture</text><text x="172" y="142">feature map</text></g>
      </svg>
    );
  }

  if (id === "recurrent") {
    return (
      <svg {...common}>
        {["h", "e", "l", "l", "o"].map((ch, i) => {
          const cx = 28 + i * 46;
          return (
            <g key={i}>
              <rect x={cx - 14} y="108" width="28" height="24" rx="6" fill="#1e293b" stroke={dim} />
              <text x={cx} y="125" textAnchor="middle" fontSize="13" fontWeight="800" fill="#f1f5f9">{ch}</text>
              <line x1={cx} y1="108" x2={cx} y2="80" stroke={dim} strokeWidth="1.5" />
              <circle cx={cx} cy="64" r="16" fill="#0f172a" stroke={accent} strokeWidth="2.2" className="vp-nn-hop" style={{ ["--d" as string]: `${i * 0.25}s` }} />
              {i < 4 && <line x1={cx + 16} y1="64" x2={cx + 30} y2="64" stroke={accent} strokeWidth="2.4" className="vp-nn-flow" />}
              <line x1={cx} y1="48" x2={cx} y2="24" stroke={dim} strokeWidth="1.5" />
              <circle cx={cx} cy="20" r="5" fill={accent} className="vp-nn-pulse" style={{ ["--d" as string]: `${i * 0.3}s` }} />
            </g>
          );
        })}
        <text x="120" y="146" textAnchor="middle" fontSize="8" fontWeight="700" fill="#94a3b8">memory carried along →</text>
      </svg>
    );
  }

  if (id === "autoencoder") {
    const cols = [6, 4, 2, 4, 6];
    const x = (c: number) => 28 + c * 46, y = (c: number, i: number) => 70 + (i - (cols[c] - 1) / 2) * 15;
    return (
      <svg {...common}>
        {cols.slice(0, -1).flatMap((n, c) => Array.from({ length: n }, (_, i) => Array.from({ length: cols[c + 1] }, (_, j) => (
          <line key={`${c}${i}${j}`} x1={x(c)} y1={y(c, i)} x2={x(c + 1)} y2={y(c + 1, j)} stroke={accent} strokeWidth="0.9" strokeOpacity="0.35" />
        ))))}
        {cols.map((n, c) => Array.from({ length: n }, (_, i) => <circle key={`${c}${i}`} cx={x(c)} cy={y(c, i)} r={c === 2 ? 6 : 4.5} fill={c === 2 ? accent : "#0f172a"} stroke={accent} strokeWidth="1.8" className={c === 2 ? "vp-nn-pulse" : undefined} />))}
        <g fill="#94a3b8" fontSize="8" fontWeight="700" textAnchor="middle"><text x={x(0)} y="140">in</text><text x={x(2)} y="140">code</text><text x={x(4)} y="140">rebuilt</text></g>
      </svg>
    );
  }

  if (id === "gan") {
    return (
      <svg {...common}>
        <g>
          <text x="40" y="20" textAnchor="middle" fontSize="8" fontWeight="700" fill="#94a3b8">noise</text>
          {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={20 + (i % 3) * 14} cy={32 + Math.floor(i / 3) * 14} r="3" fill="#cbd5e1" className="vp-nn-pulse" style={{ ["--d" as string]: `${i * 0.3}s` }} />)}
          <rect x="16" y="74" width="48" height="34" rx="8" fill="#1e293b" stroke={accent} strokeWidth="2" />
          <text x="40" y="95" textAnchor="middle" fontSize="9" fontWeight="800" fill="#f1f5f9">forger</text>
        </g>
        <line x1="66" y1="91" x2="112" y2="91" stroke={accent} strokeWidth="2.4" className="vp-nn-flow" />
        <rect x="114" y="58" width="36" height="30" rx="5" fill="#0f172a" stroke={accent} strokeDasharray="3 3" />
        <text x="132" y="77" textAnchor="middle" fontSize="12" fill={accent}>fake</text>
        <rect x="114" y="98" width="36" height="30" rx="5" fill="#0f172a" stroke="#34d399" />
        <text x="132" y="117" textAnchor="middle" fontSize="12" fill="#34d399">real</text>
        <line x1="152" y1="73" x2="176" y2="91" stroke="#94a3b8" strokeWidth="1.6" className="vp-nn-flow" />
        <line x1="152" y1="113" x2="176" y2="95" stroke="#94a3b8" strokeWidth="1.6" className="vp-nn-flow" />
        <rect x="176" y="74" width="48" height="34" rx="8" fill="#1e293b" stroke="#fde68a" strokeWidth="2" />
        <text x="200" y="95" textAnchor="middle" fontSize="9" fontWeight="800" fill="#f1f5f9">detective</text>
        <text x="200" y="124" textAnchor="middle" fontSize="8" fontWeight="700" fill="#fde68a" className="vp-nn-pulse">real or fake?</text>
      </svg>
    );
  }

  // transformer
  const words = ["the", "cat", "sat", "it", "was"];
  const wx = (i: number) => 30 + i * 45;
  return (
    <svg {...common}>
      {[[3, 1, 3], [3, 0, 1], [3, 2, 1.4], [4, 3, 2.4]].map(([from, to, w], k) => (
        <path key={k} d={`M ${wx(from)} 100 Q ${(wx(from) + wx(to)) / 2} ${100 - 24 - Math.abs(from - to) * 14} ${wx(to)} 100`} fill="none" stroke={accent} strokeWidth={w} strokeLinecap="round" className="vp-nn-flow" style={{ strokeOpacity: 0.4 + w / 4 }} />
      ))}
      {words.map((w, i) => (
        <g key={w}>
          <rect x={wx(i) - 18} y="102" width="36" height="22" rx="7" fill={i === 3 ? accent : "#1e293b"} stroke={i === 3 ? "#fff" : dim} strokeOpacity={i === 3 ? 0.6 : 1} />
          <text x={wx(i)} y="117" textAnchor="middle" fontSize="10" fontWeight="800" fill="#f8fafc">{w}</text>
        </g>
      ))}
      <text x="120" y="142" textAnchor="middle" fontSize="8" fontWeight="700" fill="#94a3b8">every word looks at every other word</text>
    </svg>
  );
}
