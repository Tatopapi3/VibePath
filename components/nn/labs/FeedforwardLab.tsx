"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactElement } from "react";
import { Mlp, type Act } from "@/lib/nn/mlp";
import { DATASETS, makeDataset, type DatasetName } from "@/lib/nn/datasets";
import { makeRng } from "@/lib/nn/rng";
import { useFrameLoop } from "../hooks";
import { Btn, Slider, Stage } from "../ui";

const GRID = 36;
const MAX_LAYERS = 3, MAX_NEURONS = 8;
const LRS = [0.003, 0.01, 0.03, 0.1, 0.3, 1];

export default function FeedforwardLab() {
  const [dataset, setDataset] = useState<DatasetName>("circle");
  const [layers, setLayers] = useState<number[]>([4, 4]);
  const [act, setAct] = useState<Act>("tanh");
  const [lrIdx, setLrIdx] = useState(2);
  const [resetN, setResetN] = useState(0);
  const setLayer = (i: number, d: number) => setLayers((ls) => ls.map((n, k) => (k === i ? Math.max(1, Math.min(MAX_NEURONS, n + d)) : n)));

  // Changing the data, the shape or the activation starts a fresh network: the keyed child owns one network for its whole life.
  return (
    <div data-guide="nn-lab" className="space-y-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Dataset">
        {DATASETS.map((d) => <Btn key={d.id} active={dataset === d.id} onClick={() => setDataset(d.id)} title={d.hint}>{d.label}</Btn>)}
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400">{DATASETS.find((d) => d.id === dataset)?.hint}</p>
      <Trainer key={`${dataset}|${layers.join(",")}|${act}|${resetN}`} dataset={dataset} layers={layers} act={act} lrIdx={lrIdx}
        onLayer={setLayer} onAdd={() => setLayers((l) => (l.length < MAX_LAYERS ? [...l, 4] : l))} onRemove={() => setLayers((l) => (l.length > 1 ? l.slice(0, -1) : l))}
        onAct={setAct} onLr={setLrIdx} onReset={() => setResetN((n) => n + 1)} />
    </div>
  );
}

function Trainer({ dataset, layers, act, lrIdx, onLayer, onAdd, onRemove, onAct, onLr, onReset }: {
  dataset: DatasetName; layers: number[]; act: Act; lrIdx: number;
  onLayer: (i: number, d: number) => void; onAdd: () => void; onRemove: () => void; onAct: (a: Act) => void; onLr: (i: number) => void; onReset: () => void;
}) {
  const [net] = useState(() => new Mlp({ sizes: [2, ...layers, 1], hidden: act, output: "sigmoid", seed: 3 }));
  const [rand] = useState(() => makeRng(1));
  const [running, setRunning] = useState(false);
  const [tick, setTick] = useState(0);
  const [steps, setSteps] = useState(0);
  const [history, setHistory] = useState<number[]>([]);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pts = useMemo(() => makeDataset(dataset), [dataset]);

  const trainSome = useCallback((n: number) => {
    let last = 0;
    for (let i = 0; i < n; i++) {
      const batch = Array.from({ length: 16 }, () => pts[Math.floor(rand() * pts.length)]);
      last = net.trainBatch(batch.map((p) => [p.x, p.y]), batch.map((p) => [p.label]), LRS[lrIdx], "bce");
    }
    setSteps((s) => s + n);
    setHistory((h) => [...h.slice(-199), last]);
    setTick((t) => t + 1);
  }, [net, rand, pts, lrIdx]);

  useFrameLoop(() => trainSome(6), running);

  // draw the decision field and the points
  useEffect(() => {
    const c = canvas.current; if (!c) return;
    const ctx = c.getContext("2d"); if (!ctx) return;
    const off = document.createElement("canvas"); off.width = GRID; off.height = GRID;
    const octx = off.getContext("2d") as CanvasRenderingContext2D;
    const img = octx.createImageData(GRID, GRID);
    for (let j = 0; j < GRID; j++) for (let i = 0; i < GRID; i++) {
      const x = (i / (GRID - 1)) * 2 - 1, y = 1 - (j / (GRID - 1)) * 2;
      const p = net.predict([x, y])[0];
      const k = (j * GRID + i) * 4;
      // class B = amber, class A = sky; where the network is unsure the colour fades to the dark stage
      const t = Math.abs(p - 0.5) * 2;
      const [r, g, b] = p > 0.5 ? [251, 191, 36] : [56, 189, 248];
      img.data[k] = 15 + (r - 15) * t * 0.55; img.data[k + 1] = 23 + (g - 23) * t * 0.55; img.data[k + 2] = 42 + (b - 42) * t * 0.55; img.data[k + 3] = 255;
    }
    octx.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.drawImage(off, 0, 0, c.width, c.height);
    for (const p of pts) {
      const px = ((p.x + 1) / 2) * c.width, py = ((1 - p.y) / 2) * c.height;
      ctx.beginPath(); ctx.arc(px, py, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = p.label ? "#fbbf24" : "#38bdf8"; ctx.fill();
      ctx.lineWidth = 1.5; ctx.strokeStyle = "#0b1020"; ctx.stroke();
    }
  }, [tick, pts, net]);

  const acc = pts.filter((p) => (net.predict([p.x, p.y])[0] > 0.5 ? 1 : 0) === p.label).length / pts.length;
  const loss = history[history.length - 1];

  return (
    <>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
        <Stage label="What the network believes at every point">
          <canvas ref={canvas} width={300} height={300} role="img" aria-label={`Decision map. ${(acc * 100).toFixed(0)} percent of the points are classified correctly.`} className="aspect-square w-full rounded-xl" />
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-300">
            <span><span className="inline-block h-2 w-2 rounded-full bg-sky-400" /> class A &nbsp;<span className="inline-block h-2 w-2 rounded-full bg-amber-400" /> class B</span>
            <span className="tabular-nums font-bold text-slate-100">{(acc * 100).toFixed(0)}% correct</span>
          </div>
        </Stage>

        <div className="min-w-0 space-y-4">
          <Stage label="The network">
            <NetDiagram net={net} layers={layers} onLayer={onLayer} onAdd={onAdd} onRemove={onRemove} tick={tick} />
          </Stage>
          <Stage label="Loss">
            <div className="flex items-baseline justify-between text-[11px] text-slate-300"><span className="font-bold">Loss (lower is better)</span><span className="tabular-nums text-slate-100">{loss === undefined ? "–" : loss.toFixed(3)} · step {steps}</span></div>
            <LossCurve values={history} />
          </Stage>
        </div>
      </div>

      <Stage label="Controls" className="flex flex-wrap items-end gap-4">
        <div className="flex gap-2">
          <Btn tone="primary" onClick={() => setRunning((r) => !r)}>{running ? "⏸ Pause" : "▶ Train"}</Btn>
          <Btn onClick={() => trainSome(50)} disabled={running}>+50 steps</Btn>
          <Btn onClick={onReset}>↺ Reset</Btn>
        </div>
        <Slider label="Learning rate" value={lrIdx} min={0} max={LRS.length - 1} step={1} onChange={onLr} format={(v) => String(LRS[v])} />
        <div className="flex items-center gap-2 text-[11px] font-bold text-slate-300">
          <span>Activation</span>
          {(["tanh", "relu", "sigmoid"] as Act[]).map((a) => <Btn key={a} active={act === a} onClick={() => onAct(a)}>{a}</Btn>)}
        </div>
      </Stage>
    </>
  );
}

function LossCurve({ values }: { values: number[] }) {
  const W = 360, H = 70;
  if (values.length < 2) return <div className="mt-2 flex h-[70px] items-center justify-center text-[11px] text-slate-400">Press Train to start the curve.</div>;
  const max = Math.max(0.8, ...values), min = 0;
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * W},${H - ((v - min) / (max - min)) * (H - 6) - 3}`).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Loss over time" className="mt-2 h-[70px] w-full">
      <polyline points={pts} fill="none" stroke="#a78bfa" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

function NetDiagram({ net, layers, onLayer, onAdd, onRemove, tick }: { net: Mlp; layers: number[]; onLayer: (i: number, d: number) => void; onAdd: () => void; onRemove: () => void; tick: number }) {
  void tick;
  const sizes = [2, ...layers, 1];
  const W = 420, H = 210, padX = 34;
  const colX = (l: number) => padX + (l * (W - padX * 2)) / (sizes.length - 1);
  const nodeY = (l: number, i: number) => 22 + ((i + 0.5) * (H - 52)) / sizes[l];
  const edges: ReactElement[] = [];
  {
    for (let l = 0; l < net.W.length; l++) for (let j = 0; j < net.W[l].length; j++) for (let i = 0; i < net.W[l][j].length; i++) {
      const w = net.W[l][j][i];
      edges.push(<line key={`${l}-${j}-${i}`} x1={colX(l)} y1={nodeY(l, i)} x2={colX(l + 1)} y2={nodeY(l + 1, j)} stroke={w >= 0 ? "#38bdf8" : "#fb923c"} strokeOpacity={Math.min(0.9, 0.08 + Math.abs(w) * 0.3)} strokeWidth={Math.min(3, 0.4 + Math.abs(w) * 0.8)} />);
    }
  }
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Network with layers of ${sizes.join(", ")} neurons`} className="w-full">
        {edges}
        {sizes.map((n, l) => Array.from({ length: n }, (_, i) => <circle key={`${l}-${i}`} cx={colX(l)} cy={nodeY(l, i)} r={7} fill={l === 0 ? "#94a3b8" : l === sizes.length - 1 ? "#a78bfa" : "#e2e8f0"} stroke="#0b1020" strokeWidth="2" />))}
        <text x={colX(0)} y={H - 4} textAnchor="middle" fontSize="10" fill="#94a3b8">x, y</text>
        <text x={colX(sizes.length - 1)} y={H - 4} textAnchor="middle" fontSize="10" fill="#94a3b8">class</text>
      </svg>
      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-slate-300">
        {layers.map((n, i) => (
          <span key={i} className="inline-flex items-center gap-1" role="group" aria-label={`Hidden layer ${i + 1}`}>
            <span className="font-bold">Layer {i + 1}</span>
            <button type="button" aria-label={`Remove a neuron from layer ${i + 1}`} onClick={() => onLayer(i, -1)} className="h-6 w-6 rounded-md border border-slate-600 bg-slate-800 font-bold hover:bg-slate-700">−</button>
            <span className="w-4 text-center font-bold tabular-nums text-slate-100">{n}</span>
            <button type="button" aria-label={`Add a neuron to layer ${i + 1}`} onClick={() => onLayer(i, 1)} className="h-6 w-6 rounded-md border border-slate-600 bg-slate-800 font-bold hover:bg-slate-700">+</button>
          </span>
        ))}
        <span className="inline-flex gap-1">
          <Btn onClick={onAdd} disabled={layers.length >= MAX_LAYERS}>+ layer</Btn>
          <Btn onClick={onRemove} disabled={layers.length <= 1}>− layer</Btn>
        </span>
        <span className="text-slate-400"><span className="text-sky-400">blue</span> = positive weight, <span className="text-orange-400">orange</span> = negative</span>
      </div>
    </div>
  );
}
