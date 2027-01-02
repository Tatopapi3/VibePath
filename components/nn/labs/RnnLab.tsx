"use client";

import { useCallback, useMemo, useState } from "react";
import { CharRnn, RNN_TEXTS } from "@/lib/nn/rnn";
import { useFrameLoop } from "../hooks";
import { Btn, Stage } from "../ui";

const show = (c: string) => (c === " " ? "␣" : c);

export default function RnnLab() {
  const [textId, setTextId] = useState(RNN_TEXTS[0].id);
  return <Trainer key={textId} textId={textId} onText={setTextId} />;
}

function Trainer({ textId, onText }: { textId: string; onText: (id: string) => void }) {
  const text = RNN_TEXTS.find((t) => t.id === textId)!.text;
  const [rnn] = useState(() => new CharRnn(text, 16, 3));
  const [running, setRunning] = useState(false);
  const [tick, setTick] = useState(0);
  const [steps, setSteps] = useState(0);
  const [history, setHistory] = useState<number[]>(() => [rnn.evaluate()]);
  const [pos, setPos] = useState(3);

  const trainSome = useCallback((n: number) => {
    for (let i = 0; i < n; i++) rnn.train(16, 0.1);
    setSteps((s) => s + n);
    setHistory((h) => [...h.slice(-149), rnn.evaluate()]);
    setTick((t) => t + 1);
  }, [rnn]);
  useFrameLoop(() => trainSome(8), running);

  // run the cycle twice from a zero state and show the second lap, where the memory has warmed up
  const trace = useMemo(() => { void tick; return rnn.trace(text + text).slice(text.length); }, [rnn, text, tick]);
  const cur = Math.min(pos, trace.length - 1);
  const step = trace[cur];
  const actual = text[(cur + 1) % text.length];
  const loss = history[history.length - 1];
  const correct = trace.filter((s, i) => s.next === text[(i + 1) % text.length]).length;
  const order = step.probs.map((p, i) => ({ c: rnn.vocab[i], p })).sort((a, b) => b.p - a.p);

  return (
    <div data-guide="nn-lab" className="space-y-4">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Text to learn">
        <span className="text-xs font-bold text-gray-500 dark:text-gray-400">Text</span>
        {RNN_TEXTS.map((t) => <Btn key={t.id} active={textId === t.id} onClick={() => onText(t.id)}>{t.label}</Btn>)}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Stage label="Reading the text one character at a time">
          <p className="mb-2 text-[11px] font-bold text-slate-300">Reading (second lap, memory warmed up)</p>
          <ol className="flex flex-wrap gap-1.5" aria-label="Characters">
            {trace.map((s, i) => {
              const ok = s.next === text[(i + 1) % text.length];
              return (
                <li key={i}>
                  <button type="button" onClick={() => setPos(i)} aria-current={i === cur ? "step" : undefined} aria-label={`Step ${i + 1}: read ${show(s.char)}, guesses ${show(s.next)}${ok ? ", correct" : ", wrong"}`}
                    className={`flex h-12 w-9 flex-col items-center justify-center rounded-lg border text-sm font-black transition ${i === cur ? "border-amber-400 bg-amber-400/15 text-amber-200" : "border-slate-700 bg-slate-900 text-slate-100 hover:border-slate-500"}`}>
                    {show(s.char)}
                    <span className={`text-[9px] ${ok ? "text-emerald-400" : "text-rose-400"}`}>{ok ? "✓" : "✗"}</span>
                  </button>
                </li>
              );
            })}
          </ol>
          <div className="mt-3 flex gap-2">
            <Btn onClick={() => setPos((p) => (p + trace.length - 1) % trace.length)}>← Prev</Btn>
            <Btn onClick={() => setPos((p) => (p + 1) % trace.length)}>Next →</Btn>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-200" data-testid="rnn-summary">
            It reads <b className="text-amber-300">{show(step.char)}</b>, and guesses the next character is <b className="text-sky-300">{show(step.next)}</b>. The real next one is <b className="text-emerald-300">{show(actual)}</b>.
          </p>
          <p className="mt-1 text-[11px] text-slate-400">{correct} of {trace.length} guesses right</p>
        </Stage>

        <Stage label="Memory">
          <p className="mb-2 text-[11px] font-bold text-slate-300">Hidden state: the network&apos;s memory ({rnn.H} numbers)</p>
          <div className="flex h-24 items-center gap-1" role="img" aria-label={`Memory values: ${step.h.map((v) => v.toFixed(1)).join(", ")}`}>
            {step.h.map((v, i) => (
              <div key={i} className="relative h-full flex-1">
                <div className="absolute left-0 right-0 top-1/2 h-px bg-slate-700" />
                <div className="absolute left-0 right-0 rounded-sm transition-all duration-300" style={{ background: v >= 0 ? "#38bdf8" : "#fb923c", height: `${Math.abs(v) * 50}%`, [v >= 0 ? "bottom" : "top"]: "50%" }} />
              </div>
            ))}
          </div>
          <p className="mt-1 text-[10px] text-slate-400"><span className="text-sky-400">blue</span> = positive, <span className="text-orange-400">orange</span> = negative, each bar between −1 and +1</p>
          <p className="mb-1 mt-4 text-[11px] font-bold text-slate-300">What it thinks comes next</p>
          <ul className="space-y-1">
            {order.slice(0, 4).map(({ c, p }) => (
              <li key={c} className="flex items-center gap-2 text-[11px]">
                <span className={`w-5 text-center font-black ${c === actual ? "text-emerald-300" : "text-slate-100"}`}>{show(c)}</span>
                <span className="h-3 flex-1 overflow-hidden rounded-full bg-slate-800"><span className="block h-full rounded-full" style={{ width: `${p * 100}%`, background: c === actual ? "#34d399" : "#a78bfa" }} /></span>
                <span className="w-9 text-right tabular-nums text-slate-300">{(p * 100).toFixed(0)}%</span>
              </li>
            ))}
          </ul>
        </Stage>
      </div>

      <Stage label="Training" className="flex flex-wrap items-center gap-4">
        <div className="flex gap-2">
          <Btn tone="primary" onClick={() => setRunning((r) => !r)}>{running ? "⏸ Pause" : "▶ Train"}</Btn>
          <Btn onClick={() => trainSome(40)} disabled={running}>+40 steps</Btn>
        </div>
        <span className="text-[11px] tabular-nums text-slate-300">step {steps} · loss <b className="text-slate-100">{loss.toFixed(3)}</b> <span className="text-slate-400">(random guessing ≈ {Math.log(rnn.vocab.length).toFixed(2)})</span></span>
        <svg viewBox="0 0 150 30" role="img" aria-label="Loss over time" className="h-8 w-40">
          {history.length > 1 && <polyline fill="none" stroke="#fbbf24" strokeWidth="2" points={history.map((v, i) => `${(i / (history.length - 1)) * 150},${28 - Math.min(1, v / Math.log(rnn.vocab.length)) * 26}`).join(" ")} />}
        </svg>
      </Stage>
    </div>
  );
}
