"use client";

import { useMemo, useState } from "react";
import { KERNELS, PICTURES, conv2d, maxPool, outSize, relu, type Grid } from "@/lib/nn/conv";
import { useFrameLoop } from "../hooks";
import { Btn, Stage } from "../ui";

const fmt = (v: number) => (Math.abs(v) < 0.005 ? "0" : Number.isInteger(v) ? String(v) : v.toFixed(2));

export default function ConvLab() {
  const [picId, setPicId] = useState("plus");
  const [pixels, setPixels] = useState<number[]>(() => PICTURES[0].grid.data.slice());
  const [kernel, setKernel] = useState<number[][]>(() => KERNELS[0].k.map((r) => r.slice()));
  const [kernelId, setKernelId] = useState("vedge");
  const [stride, setStride] = useState(1);
  const [pad, setPad] = useState(0);
  const [useRelu, setUseRelu] = useState(false);
  const [usePool, setUsePool] = useState(false);
  const [pos, setPos] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [, setFrames] = useState(0);

  const img: Grid = useMemo(() => ({ h: 8, w: 8, data: pixels }), [pixels]);
  const conv = useMemo(() => conv2d(img, kernel, stride, pad), [img, kernel, stride, pad]);
  const activated = useMemo(() => (useRelu ? relu(conv) : conv), [conv, useRelu]);
  const pooled = useMemo(() => (usePool ? maxPool(activated) : null), [activated, usePool]);
  const total = conv.h * conv.w;
  const cur = Math.min(pos, total - 1);
  const oy = Math.floor(cur / conv.w), ox = cur % conv.w;

  // advance the window about 3 times a second while playing
  useFrameLoop(() => { setFrames((f) => { if (f >= 18) { setPos((p) => (p + 1) % total); return 0; } return f + 1; }); }, playing);

  const k = kernel.length;
  const win = (y: number, x: number) => y >= oy * stride - pad && y < oy * stride - pad + k && x >= ox * stride - pad && x < ox * stride - pad + k;
  const terms: string[] = [];
  let sum = 0;
  for (let ky = 0; ky < k; ky++) for (let kx = 0; kx < k; kx++) {
    const y = oy * stride + ky - pad, x = ox * stride + kx - pad;
    const px = y >= 0 && y < 8 && x >= 0 && x < 8 ? pixels[y * 8 + x] : 0;
    sum += px * kernel[ky][kx];
    terms.push(`${fmt(px)}×${fmt(kernel[ky][kx])}`);
  }

  const pickPic = (id: string) => { setPicId(id); setPixels(PICTURES.find((p) => p.id === id)!.grid.data.slice()); };
  const pickKernel = (id: string) => { setKernelId(id); const ke = KERNELS.find((x) => x.id === id); if (ke) setKernel(ke.k.map((r) => r.slice())); };
  const note = KERNELS.find((x) => x.id === kernelId)?.note ?? "Your own kernel. Positive numbers say 'light here helps', negative numbers say 'light here hurts'.";
  const outMax = Math.max(0.0001, ...conv.data.map(Math.abs));

  return (
    <div data-guide="nn-lab" className="space-y-4">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Picture">
        <span className="text-xs font-bold text-gray-500 dark:text-gray-400">Picture</span>
        {PICTURES.map((p) => <Btn key={p.id} active={picId === p.id} onClick={() => pickPic(p.id)}>{p.label}</Btn>)}
        <Btn onClick={() => { setPicId("blank"); setPixels(new Array(64).fill(0)); }} active={picId === "blank"}>Blank (draw!)</Btn>
      </div>

      <div className="grid gap-4 lg:grid-cols-[auto_auto_minmax(0,1fr)]">
        <Stage label="Input picture">
          <p className="mb-2 text-[11px] font-bold text-slate-300">Input 8×8 · click a pixel to flip it</p>
          <div className="grid gap-px" style={{ gridTemplateColumns: "repeat(8, 1.75rem)" }}>
            {pixels.map((v, i) => {
              const y = Math.floor(i / 8), x = i % 8;
              const inWin = win(y, x);
              return (
                <button key={i} type="button" aria-label={`Pixel row ${y + 1} column ${x + 1}: ${v ? "on" : "off"}`} aria-pressed={v === 1}
                  onClick={() => { setPicId("custom"); setPixels((p) => p.map((q, j) => (j === i ? 1 - q : q))); }}
                  className={`h-7 w-7 text-[10px] font-bold transition ${v ? "bg-slate-100 text-slate-900" : "bg-slate-800 text-slate-500"} ${inWin ? "outline outline-2 -outline-offset-2 outline-amber-400" : ""}`}>
                  {v}
                </button>
              );
            })}
          </div>
        </Stage>

        <Stage label="Kernel">
          <p className="mb-2 text-[11px] font-bold text-slate-300">Kernel 3×3 · edit the numbers</p>
          <div className="grid gap-1" style={{ gridTemplateColumns: "repeat(3, 3.4rem)" }}>
            {kernel.map((row, y) => row.map((v, x) => (
              <input key={`${y}-${x}`} type="number" step="0.5" aria-label={`Kernel row ${y + 1} column ${x + 1}`} value={Number.isFinite(v) ? Number(v.toFixed(3)) : 0}
                onChange={(e) => { setKernelId("custom"); const n = Number(e.target.value); setKernel((ke) => ke.map((r, yy) => r.map((q, xx) => (yy === y && xx === x ? (Number.isFinite(n) ? n : 0) : q)))); }}
                className={`h-10 w-full rounded-md border bg-slate-900 text-center text-sm font-bold tabular-nums ${v > 0 ? "border-sky-500/60 text-sky-300" : v < 0 ? "border-orange-500/60 text-orange-300" : "border-slate-700 text-slate-400"}`} />
            )))}
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Kernel presets">
            {KERNELS.map((ke) => <Btn key={ke.id} active={kernelId === ke.id} onClick={() => pickKernel(ke.id)}>{ke.label}</Btn>)}
          </div>
          <p className="mt-2 max-w-[13rem] text-[11px] leading-snug text-slate-300">{note}</p>
        </Stage>

        <Stage label="Feature map" className="min-w-0">
          <p className="mb-2 text-[11px] font-bold text-slate-300">Feature map {conv.h}×{conv.w}{useRelu ? " · after ReLU" : ""}{pooled ? ` → pooled ${pooled.h}×${pooled.w}` : ""}</p>
          <div className="flex flex-wrap items-start gap-4">
            <div className="grid gap-px" style={{ gridTemplateColumns: `repeat(${conv.w}, minmax(1.5rem, 2.1rem))` }}>
              {activated.data.map((v, i) => {
                const raw = conv.data[i];
                const t = Math.min(1, Math.abs(v) / outMax);
                const bg = v > 0 ? `rgba(56,189,248,${0.15 + t * 0.85})` : v < 0 ? `rgba(251,146,60,${0.15 + t * 0.85})` : "#1e293b";
                return (
                  <button key={i} type="button" onClick={() => { setPlaying(false); setPos(i); }} aria-label={`Output ${Math.floor(i / conv.w) + 1},${(i % conv.w) + 1}: ${fmt(raw)}`} aria-current={i === cur}
                    style={{ background: bg }} className={`aspect-square text-[9px] font-bold tabular-nums ${t > 0.5 ? "text-slate-950" : "text-slate-100"} ${i === cur ? "outline outline-2 -outline-offset-2 outline-amber-400" : ""}`}>{fmt(v)}</button>
                );
              })}
            </div>
            {pooled && (
              <div>
                <div className="mb-1 text-[10px] font-bold text-slate-400">Pooled</div>
                <div className="grid gap-px" style={{ gridTemplateColumns: `repeat(${pooled.w}, 1.9rem)` }}>
                  {pooled.data.map((v, i) => <div key={i} className="flex aspect-square items-center justify-center text-[9px] font-bold tabular-nums text-slate-950" style={{ background: v > 0 ? `rgba(167,139,250,${0.2 + Math.min(1, v / outMax) * 0.8})` : "#1e293b", color: v > 0 && v / outMax > 0.5 ? "#0b1020" : "#e2e8f0" }}>{fmt(v)}</div>)}
                </div>
              </div>
            )}
          </div>
        </Stage>
      </div>

      <Stage label="The sum at the highlighted position">
        <p className="text-[11px] font-bold text-slate-300">Position {cur + 1} of {total} (row {oy + 1}, column {ox + 1}): multiply each pixel under the window by the kernel number above it, then add everything up</p>
        <p className="mt-2 break-words font-mono text-[11px] leading-relaxed text-slate-100" data-testid="conv-sum">{terms.join(" + ")} = <span className="font-bold text-amber-300">{fmt(sum)}</span></p>
      </Stage>

      <Stage label="Controls" className="flex flex-wrap items-center gap-3">
        <Btn tone="primary" onClick={() => setPlaying((p) => !p)}>{playing ? "⏸ Pause" : "▶ Slide the window"}</Btn>
        <Btn onClick={() => { setPlaying(false); setPos((p) => (p + total - 1) % total); }}>← Prev</Btn>
        <Btn onClick={() => { setPlaying(false); setPos((p) => (p + 1) % total); }}>Next →</Btn>
        <span className="text-[11px] font-bold text-slate-300">Stride</span>
        {[1, 2].map((s) => <Btn key={s} active={stride === s} onClick={() => { setStride(s); setPos(0); }}>{s}</Btn>)}
        <span className="text-[11px] font-bold text-slate-300">Padding</span>
        {[0, 1].map((p) => <Btn key={p} active={pad === p} onClick={() => { setPad(p); setPos(0); }}>{p}</Btn>)}
        <Btn active={useRelu} onClick={() => setUseRelu((r) => !r)}>ReLU</Btn>
        <Btn active={usePool} onClick={() => setUsePool((r) => !r)}>Max pool 2×2</Btn>
        <span className="ml-auto text-[11px] tabular-nums text-slate-400" data-testid="conv-size">8×8 → {outSize(8, k, stride, pad)}×{outSize(8, k, stride, pad)}</span>
        <span className="sr-only" aria-live="polite">{`Window at row ${oy + 1}, column ${ox + 1}`}</span>
      </Stage>
    </div>
  );
}
