"use client";

import { useMemo, useState } from "react";
import { HEADS, SENTENCE, attend } from "@/lib/nn/attention";
import { Btn, Slider, Stage } from "../ui";

/** The cell colour is fuchsia at `v` opacity over the dark stage; pick whichever text colour reads best on it. */
function textOn(v: number): string {
  const a = v === 0 ? 0.04 : 0.08 + v * 0.92;
  const mix = [217, 70, 239].map((c, i) => c * a + [2, 6, 23][i] * (1 - a));
  const lum = (rgb: number[]) => { const [r, g, b] = rgb.map((x) => { const s = x / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const L = lum(mix);
  const cands: [string, number[]][] = [["#ffffff", [255, 255, 255]], ["#1e0a2e", [30, 10, 46]], ["#cbd5e1", [203, 213, 225]]];
  let best = cands[0][0], bestRatio = 0;
  for (const [hex, rgb] of cands) { const l2 = lum(rgb); const ratio = (Math.max(L, l2) + 0.05) / (Math.min(L, l2) + 0.05); if (ratio > bestRatio) { best = hex; bestRatio = ratio; } }
  return best;
}

export default function TransformerLab() {
  const [head, setHead] = useState(0);
  const [causal, setCausal] = useState(false);
  const [temp, setTemp] = useState(1);
  const [sel, setSel] = useState(SENTENCE.indexOf("it"));
  const h = HEADS[head];
  const r = useMemo(() => attend(SENTENCE, h, { causal, temperature: temp }), [h, causal, temp]);
  const row = r.weights[sel];
  const ranked = row.map((w, j) => ({ w, j })).filter((x) => x.w > 0.02).sort((a, b) => b.w - a.w);

  // arcs from the chosen word to the words it attends to
  const W = 560, H = 130, x = (i: number) => 40 + (i * (W - 80)) / (SENTENCE.length - 1);
  return (
    <div data-guide="nn-lab" className="space-y-4">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Attention head">
        {HEADS.map((hd, i) => <Btn key={hd.id} active={head === i} onClick={() => setHead(i)}>{hd.name}</Btn>)}
        <Btn active={causal} onClick={() => setCausal((c) => !c)} title="A word may only look at the words before it">Causal mask {causal ? "on" : "off"}</Btn>
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400">{h.job}</p>

      <Stage label="Which words does the chosen word look at?">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${SENTENCE[sel]} attends most to ${ranked[0] ? SENTENCE[ranked[0].j] : "nothing"}`}>
          {ranked.map(({ w, j }) => {
            const x1 = x(sel), x2 = x(j), mid = (x1 + x2) / 2, lift = j === sel ? 46 : Math.min(100, 20 + Math.abs(x1 - x2) / 3.2);
            return <path key={j} d={j === sel ? `M ${x1 - 14} 88 C ${x1 - 30} ${88 - lift}, ${x1 + 30} ${88 - lift}, ${x1 + 14} 88` : `M ${x1} 88 Q ${mid} ${88 - lift * 1.5} ${x2} 88`} fill="none" stroke="#e879f9" strokeOpacity={0.25 + w * 0.75} strokeWidth={1 + w * 9} strokeLinecap="round" />;
          })}
          {SENTENCE.map((wd, i) => (
            <g key={i}>
              <rect x={x(i) - 36} y={92} width={72} height={30} rx={9} fill={i === sel ? "#a21caf" : "#1e293b"} stroke={i === sel ? "#f0abfc" : "#475569"} />
              <text x={x(i)} y={112} textAnchor="middle" fontSize="13" fontWeight="700" fill="#f8fafc">{wd}</text>
            </g>
          ))}
        </svg>
        <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Choose a word">
          {SENTENCE.map((wd, i) => <Btn key={i} active={sel === i} onClick={() => setSel(i)}>{wd}</Btn>)}
        </div>
        <p className="mt-3 text-xs leading-relaxed text-slate-200" data-testid="attn-summary">
          <b className="text-fuchsia-300">{SENTENCE[sel]}</b> spends its attention like this: {ranked.slice(0, 4).map(({ w, j }, i) => <span key={j}>{i ? ", " : ""}<b className="text-slate-50">{SENTENCE[j]}</b> {(w * 100).toFixed(0)}%</span>)}.
        </p>
      </Stage>

      <Stage label="Attention weights">
        <p className="mb-2 text-[11px] font-bold text-slate-300">Attention map: each row is one word (the asker) and shows how it splits 100% of its attention over the words in the columns</p>
        <div className="overflow-x-auto">
          <table className="border-separate border-spacing-[3px] text-[11px]" aria-label="Attention weights, rows are the asking word, columns the word looked at">
            <thead><tr><th className="p-1" /><th className="p-1 text-left text-[10px] text-slate-400" colSpan={SENTENCE.length}>looks at →</th></tr><tr><th className="p-1" />{SENTENCE.map((w, j) => <th key={j} scope="col" className="px-1 pb-1 text-[10px] font-bold text-slate-300">{w}</th>)}</tr></thead>
            <tbody>
              {SENTENCE.map((w, i) => (
                <tr key={i} className={i === sel ? "bg-fuchsia-500/10" : ""}>
                  <th scope="row" className="pr-2 text-right"><button type="button" onClick={() => setSel(i)} className={`rounded px-1 text-[11px] font-bold ${i === sel ? "text-fuchsia-300" : "text-slate-300 hover:text-white"}`}>{w}</button></th>
                  {r.weights[i].map((v, j) => (
                    <td key={j} className="h-8 w-12 rounded text-center font-bold tabular-nums" style={{ background: `rgba(217,70,239,${v === 0 ? 0.04 : 0.08 + v * 0.92})`, color: textOn(v) }} title={`${w} → ${SENTENCE[j]}: ${(v * 100).toFixed(0)}%`}>{v < 0.005 ? "" : (v * 100).toFixed(0)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[10px] text-slate-400">Numbers are percent. Every row adds up to 100. Greyed-out cells are blocked by the mask.</p>
      </Stage>

      <Stage label="The arithmetic for the chosen word">
        <p className="text-[11px] font-bold text-slate-300">The arithmetic for “{SENTENCE[sel]}” (the same formula as inside a real transformer)</p>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-[11px] leading-relaxed text-slate-200">
          <li>Its <b>query</b> is <code className="rounded bg-slate-800 px-1">[{r.Q[sel].map((v) => v.toFixed(2)).join(", ")}]</code>.</li>
          <li>Dot it with every word&apos;s <b>key</b> and divide by √d<sub>k</sub> × temperature ({(Math.sqrt(h.dk) * temp).toFixed(2)}): scores = <code className="rounded bg-slate-800 px-1">[{r.scores[sel].map((v) => (Number.isFinite(v) ? v.toFixed(1) : "−∞")).join(", ")}]</code></li>
          <li><b>softmax</b> turns the scores into weights that add to 1: <code className="rounded bg-slate-800 px-1">[{row.map((v) => v.toFixed(2)).join(", ")}]</code></li>
          <li>The word&apos;s new meaning is the weighted blend of every word&apos;s <b>value</b>.</li>
        </ol>
      </Stage>

      <Stage label="Controls" className="flex flex-wrap items-end gap-4">
        <Slider label="Temperature (low = sharp, high = spread out)" value={temp} min={0.3} max={3} step={0.1} onChange={setTemp} format={(v) => v.toFixed(1)} />
      </Stage>
    </div>
  );
}
