"use client";

import { useCallback, useMemo, useState } from "react";
import { DATASET, IMG, SHAPE_LIST, baselineError, decode, encode, makeAutoencoder, reconstructionError, trainEpoch } from "@/lib/nn/autoencoder";
import { makeRng } from "@/lib/nn/rng";
import { useFrameLoop } from "../hooks";
import { Btn, Stage } from "../ui";

const SIZES = [1, 2, 4, 8];
const PALETTE = ["#38bdf8", "#a78bfa", "#f472b6", "#fbbf24", "#34d399", "#fb923c", "#22d3ee", "#e879f9"];

/** An 8x8 picture drawn as little squares. */
function Pic({ px, label, size = 6.5 }: { px: number[]; label: string; size?: number }) {
  return (
    <svg viewBox="0 0 8 8" role="img" aria-label={label} className="rounded-md bg-slate-900" style={{ width: `${size}rem`, height: `${size}rem` }} shapeRendering="crispEdges">
      {px.map((v, i) => <rect key={i} x={i % 8} y={Math.floor(i / 8)} width="1" height="1" fill={`rgb(${Math.round(15 + 240 * Math.max(0, Math.min(1, v)))},${Math.round(23 + 232 * Math.max(0, Math.min(1, v)))},${Math.round(42 + 213 * Math.max(0, Math.min(1, v)))})`} />)}
    </svg>
  );
}

export default function AutoencoderLab() {
  const [k, setK] = useState(2);
  return <Trainer key={k} k={k} onK={setK} />;
}

function Trainer({ k, onK }: { k: number; onK: (k: number) => void }) {
  const [net] = useState(() => makeAutoencoder(k));
  const [rand] = useState(() => makeRng(9));
  const [running, setRunning] = useState(false);
  const [tick, setTick] = useState(0);
  const [epochs, setEpochs] = useState(0);
  const [history, setHistory] = useState<number[]>([]);
  const [pick, setPick] = useState(3);
  const [code, setCode] = useState<number[]>(() => new Array(k).fill(0));
  const base = useMemo(() => baselineError(), []);

  const trainSome = useCallback((n: number) => {
    for (let i = 0; i < n; i++) trainEpoch(net, 0.01, rand);
    setEpochs((e) => e + n);
    setHistory((h) => [...h.slice(-149), reconstructionError(net)]);
    setTick((t) => t + 1);
  }, [net, rand]);
  useFrameLoop(() => trainSome(10), running);

  const err = history.length ? history[history.length - 1] : reconstructionError(net);
  const centre = DATASET.find((d) => d.shape === pick && d.dx === 0 && d.dy === 0)!;
  const enc = useMemo(() => { void tick; return encode(net, centre.px); }, [net, centre, tick]);
  const rebuilt = useMemo(() => { void tick; return net.predict(centre.px); }, [net, centre, tick]);
  const decoded = useMemo(() => { void tick; return decode(net, code); }, [net, code, tick]);
  const cloud = useMemo(() => { void tick; return k === 2 ? DATASET.map((d) => ({ c: encode(net, d.px), shape: d.shape })) : []; }, [net, k, tick]);
  const quality = Math.max(0, Math.min(100, Math.round((1 - err / base) * 100)));

  return (
    <div data-guide="nn-lab" className="space-y-4">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Size of the code">
        <span className="text-xs font-bold text-gray-500 dark:text-gray-400">Code size (the bottleneck)</span>
        {SIZES.map((n) => <Btn key={n} active={k === n} onClick={() => onK(n)}>{n} number{n > 1 ? "s" : ""}</Btn>)}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Stage label="Original, code and rebuilt picture">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Pick a picture">
            {SHAPE_LIST.map((s, i) => <Btn key={s.id} active={pick === i} onClick={() => setPick(i)}>{s.label}</Btn>)}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <figure className="text-center"><Pic px={centre.px} label="Original picture" /><figcaption className="mt-1 text-[10px] font-bold text-slate-400">original (64 numbers)</figcaption></figure>
            <span aria-hidden className="text-slate-500">→</span>
            <figure className="text-center">
              <div className="flex h-20 items-end justify-center gap-1 rounded-md bg-slate-900 px-2" role="img" aria-label={`Code: ${enc.map((v) => v.toFixed(2)).join(", ")}`} style={{ minWidth: "5rem" }}>
                {enc.map((v, i) => <div key={i} className="w-3 rounded-sm" style={{ height: `${Math.max(4, ((v + 1) / 2) * 100)}%`, background: PALETTE[i % PALETTE.length] }} />)}
              </div>
              <figcaption className="mt-1 text-[10px] font-bold text-slate-400">code ({k} number{k > 1 ? "s" : ""})</figcaption>
            </figure>
            <span aria-hidden className="text-slate-500">→</span>
            <figure className="text-center"><Pic px={rebuilt} label="Rebuilt picture" /><figcaption className="mt-1 text-[10px] font-bold text-slate-400">rebuilt (64 numbers)</figcaption></figure>
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-slate-300">{IMG} pixels squeezed into {k} number{k > 1 ? "s" : ""}, then rebuilt from only those.</p>
        </Stage>

        <Stage label="Make your own code">
          <p className="mb-2 text-[11px] font-bold text-slate-300">Decoder playground: set the code yourself</p>
          <div className="flex flex-wrap items-start gap-4">
            <Pic px={decoded} label="Picture decoded from your code" size={6.5} />
            <div className="min-w-[9rem] flex-1 space-y-2">
              {code.map((v, i) => (
                <label key={i} className="block text-[11px] font-bold text-slate-300">
                  <span className="flex justify-between"><span>code {i + 1}</span><span className="tabular-nums text-slate-100">{v.toFixed(2)}</span></span>
                  <input type="range" min={-1} max={1} step={0.05} value={v} onChange={(e) => { const n = Number(e.target.value); setCode((c) => c.map((q, j) => (j === i ? n : q))); }} className="w-full" style={{ accentColor: PALETTE[i % PALETTE.length] }} />
                </label>
              ))}
              <Btn onClick={() => setCode(enc.slice())}>Use this picture&apos;s code</Btn>
            </div>
          </div>
          {k === 2 && (
            <div className="mt-3">
              <p className="mb-1 text-[11px] font-bold text-slate-300">Code map: every one of the 72 pictures is a dot. Click to decode any spot.</p>
              <svg viewBox="-1.1 -1.1 2.2 2.2" role="img" aria-label="Map of the 72 pictures by their two code numbers" className="aspect-square w-full max-w-[16rem] cursor-crosshair rounded-lg bg-slate-900"
                onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); const x = ((e.clientX - r.left) / r.width) * 2.2 - 1.1; const y = 1.1 - ((e.clientY - r.top) / r.height) * 2.2; setCode([Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y))]); }}>
                {cloud.map((p, i) => <circle key={i} cx={p.c[0]} cy={-p.c[1]} r={0.045} fill={PALETTE[p.shape % PALETTE.length]} opacity={0.9} />)}
                <circle cx={code[0]} cy={-code[1]} r={0.08} fill="none" stroke="#fff" strokeWidth={0.03} />
              </svg>
              <p className="mt-1 text-[10px] text-slate-400">Same colour = same shape (nudged around). Clusters mean the encoder learned to group them.</p>
            </div>
          )}
        </Stage>
      </div>

      <Stage label="Training" className="flex flex-wrap items-center gap-4">
        <div className="flex gap-2">
          <Btn tone="primary" onClick={() => setRunning((r) => !r)}>{running ? "⏸ Pause" : "▶ Train"}</Btn>
          <Btn onClick={() => trainSome(100)} disabled={running}>+100 steps</Btn>
        </div>
        <span className="text-[11px] tabular-nums text-slate-300">step {epochs} · error <b className="text-slate-100" data-testid="ae-error">{err.toFixed(4)}</b> · lazy baseline {base.toFixed(3)} · <b className="text-emerald-300">{quality}% better than the baseline</b></span>
        <svg viewBox="0 0 150 30" role="img" aria-label="Error over time" className="h-8 w-40">
          {history.length > 1 && <polyline fill="none" stroke="#34d399" strokeWidth="2" points={history.map((v, i) => `${(i / (history.length - 1)) * 150},${28 - Math.min(1, v / base) * 26}`).join(" ")} />}
        </svg>
      </Stage>
    </div>
  );
}
