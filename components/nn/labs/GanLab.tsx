"use client";

import { useCallback, useMemo, useState } from "react";
import { Gan1D, REAL_LABELS, mean, sampleReal, std, type RealKind } from "@/lib/nn/gan";
import { makeRng } from "@/lib/nn/rng";
import { useFrameLoop } from "../hooks";
import { Btn, Stage } from "../ui";

const LO = -2, HI = 8, BINS = 40;
const hist = (xs: number[]) => {
  const h = new Array(BINS).fill(0);
  for (const x of xs) { const i = Math.floor(((x - LO) / (HI - LO)) * BINS); if (i >= 0 && i < BINS) h[i]++; }
  return h.map((v) => v / xs.length / ((HI - LO) / BINS)); // density
};

export default function GanLab() {
  const [kind, setKind] = useState<RealKind>("one");
  const [run, setRun] = useState(0);
  return <Trainer key={`${kind}-${run}`} kind={kind} onKind={setKind} onReset={() => setRun((r) => r + 1)} />;
}

function Trainer({ kind, onKind, onReset }: { kind: RealKind; onKind: (k: RealKind) => void; onReset: () => void }) {
  const [gan] = useState(() => new Gan1D(kind, 11, 0.01));
  const [running, setRunning] = useState(false);
  const [tick, setTick] = useState(0);
  const [loss, setLoss] = useState({ d: 0, g: 0 });
  const real = useMemo(() => { const r = makeRng(5); return Array.from({ length: 3000 }, () => sampleReal(kind, r)); }, [kind]);
  const realHist = useMemo(() => hist(real), [real]);

  const trainSome = useCallback((n: number) => {
    let l = { dLoss: 0, gLoss: 0 };
    for (let i = 0; i < n; i++) l = gan.train(32);
    setLoss({ d: l.dLoss, g: l.gLoss });
    setTick((t) => t + 1);
  }, [gan]);
  useFrameLoop(() => trainSome(3), running);

  const fake = useMemo(() => { void tick; return gan.generate(1500); }, [gan, tick]);
  const fakeHist = hist(fake);
  const dCurve = useMemo(() => { void tick; return Array.from({ length: 101 }, (_, i) => { const x = LO + (i / 100) * (HI - LO); return [x, gan.discriminate(x)] as const; }); }, [gan, tick]);

  const W = 520, H = 220, pad = 28;
  const maxD = Math.max(0.45, ...realHist, ...fakeHist) * 1.1;
  const sx = (x: number) => pad + ((x - LO) / (HI - LO)) * (W - pad * 2);
  const hy = (d: number) => H - pad - (d / maxD) * (H - pad * 2);
  const barW = (W - pad * 2) / BINS - 1;

  return (
    <div data-guide="nn-lab" className="space-y-4">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Real data">
        <span className="text-xs font-bold text-gray-500 dark:text-gray-400">Real data</span>
        {(Object.keys(REAL_LABELS) as RealKind[]).map((k) => <Btn key={k} active={kind === k} onClick={() => onKind(k)}>{REAL_LABELS[k]}</Btn>)}
      </div>

      <Stage label="Real data, the generator's fakes, and the discriminator's opinion">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Real data mean ${mean(real).toFixed(1)}. Generated mean ${mean(fake).toFixed(1)}.`} className="w-full">
          {realHist.map((d, i) => <rect key={`r${i}`} x={pad + (i * (W - pad * 2)) / BINS} y={hy(d)} width={barW} height={Math.max(0, H - pad - hy(d))} fill="#34d399" opacity={0.55} />)}
          {fakeHist.map((d, i) => <rect key={`f${i}`} x={pad + (i * (W - pad * 2)) / BINS + 1} y={hy(d)} width={Math.max(1, barW - 2)} height={Math.max(0, H - pad - hy(d))} fill="#fb7185" opacity={0.7} />)}
          <polyline fill="none" stroke="#fde68a" strokeWidth="2" strokeLinejoin="round" points={dCurve.map(([x, p]) => `${sx(x)},${H - pad - p * (H - pad * 2)}`).join(" ")} />
          <line x1={pad} x2={W - pad} y1={H - pad} y2={H - pad} stroke="#475569" />
          {[0, 2, 4, 6].map((t) => <text key={t} x={sx(t)} y={H - 10} textAnchor="middle" fontSize="8" fill="#94a3b8">{t}</text>)}
          <text x={W - pad} y={16} textAnchor="end" fontSize="8" fill="#fde68a">discriminator: P(real) 0 → 1 (full height)</text>
        </svg>
        <div className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-[11px] text-slate-300">
          <span><span className="inline-block h-2 w-3 rounded-sm bg-emerald-400" /> real data</span>
          <span><span className="inline-block h-2 w-3 rounded-sm bg-rose-400" /> generator&apos;s fakes</span>
          <span><span className="inline-block h-0.5 w-3 bg-amber-200 align-middle" /> discriminator&apos;s opinion</span>
        </div>
      </Stage>

      <Stage label="Numbers" className="grid grid-cols-2 gap-3 text-[11px] sm:grid-cols-4">
        <div><div className="font-bold text-slate-400">real mean · spread</div><div className="tabular-nums text-sm font-black text-emerald-300">{mean(real).toFixed(2)} · {std(real).toFixed(2)}</div></div>
        <div><div className="font-bold text-slate-400">fake mean · spread</div><div className="tabular-nums text-sm font-black text-rose-300" data-testid="gan-fake">{mean(fake).toFixed(2)} · {std(fake).toFixed(2)}</div></div>
        <div><div className="font-bold text-slate-400">detective loss</div><div className="tabular-nums text-sm font-black text-slate-100">{loss.d.toFixed(2)}</div></div>
        <div><div className="font-bold text-slate-400">forger loss</div><div className="tabular-nums text-sm font-black text-slate-100">{loss.g.toFixed(2)}</div></div>
      </Stage>

      <Stage label="Training" className="flex flex-wrap items-center gap-3">
        <Btn tone="primary" onClick={() => setRunning((r) => !r)}>{running ? "⏸ Pause" : "▶ Train"}</Btn>
        <Btn onClick={() => trainSome(100)} disabled={running}>+100 rounds</Btn>
        <Btn onClick={onReset}>↺ Reset</Btn>
        <span className="text-[11px] text-slate-400">One round = the detective learns from real and fake samples, then the forger learns from the detective.</span>
      </Stage>
    </div>
  );
}
