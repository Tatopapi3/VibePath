// Tiny synth for Game Lab sound effects (the worker can't use WebAudio, so the page plays what the game asks for).
type Note = { f: number; ms: number; type?: OscillatorType; to?: number; gain?: number };

const PRESETS: Record<string, Note[]> = {
  coin: [{ f: 988, ms: 70, type: "square" }, { f: 1319, ms: 180, type: "square" }],
  hit: [{ f: 180, ms: 160, type: "sawtooth", to: 60 }],
  jump: [{ f: 320, ms: 150, type: "square", to: 720 }],
  shoot: [{ f: 880, ms: 110, type: "sawtooth", to: 200 }],
  win: [{ f: 523, ms: 110, type: "square" }, { f: 659, ms: 110, type: "square" }, { f: 784, ms: 110, type: "square" }, { f: 1047, ms: 280, type: "square" }],
  lose: [{ f: 392, ms: 160, type: "triangle" }, { f: 330, ms: 160, type: "triangle" }, { f: 262, ms: 320, type: "triangle", to: 180 }],
  click: [{ f: 660, ms: 40, type: "square" }],
  powerup: [{ f: 440, ms: 70, type: "square", to: 880 }, { f: 660, ms: 70, type: "square", to: 1320 }],
};

export function createLabSound() {
  let ctx: AudioContext | null = null;
  let muted = false;
  let last = 0;
  let count = 0;

  const play = (notes: Note[]) => {
    if (muted) return;
    const now = performance.now();
    if (now - last > 1000) { last = now; count = 0; }
    if (++count > 24) return; // a game spamming sound() shouldn't become a wall of noise
    try {
      ctx = ctx ?? new AudioContext();
      if (ctx.state === "suspended") void ctx.resume();
      let t = ctx.currentTime;
      for (const n of notes) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = n.type ?? "square";
        o.frequency.setValueAtTime(n.f, t);
        if (n.to) o.frequency.exponentialRampToValueAtTime(Math.max(20, n.to), t + n.ms / 1000);
        g.gain.setValueAtTime(n.gain ?? 0.06, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + n.ms / 1000);
        o.connect(g).connect(ctx.destination);
        o.start(t);
        o.stop(t + n.ms / 1000 + 0.02);
        t += n.ms / 1000;
      }
    } catch { /* audio unavailable: silently skip */ }
  };

  return {
    effect: (name: string) => play(PRESETS[name] ?? PRESETS.click),
    beep: (freq: number, ms: number) => play([{ f: Math.min(4000, Math.max(40, freq)), ms: Math.min(1500, Math.max(20, ms)), type: "square" }]),
    setMuted: (m: boolean) => { muted = m; },
  };
}
