// A vanilla character-level RNN with backpropagation through time (the same recipe as Karpathy's min-char-rnn):
//   h_t = tanh(Wxh x_t + Whh h_{t-1} + bh)      y_t = Why h_t + by      p_t = softmax(y_t)
// Trained to predict the NEXT character of a short cyclic text. Because the network only sees one character at a
// time, the only way to tell "hel|l" from "hell|o" is the hidden state, which is the whole point of the lab.
import { gauss, makeRng, type Rand } from "./rng";

export interface RnnStep { char: string; h: number[]; probs: number[]; next: string }

export class CharRnn {
  vocab: string[];
  index: Record<string, number>;
  H: number;
  Wxh: number[][]; Whh: number[][]; Why: number[][]; bh: number[]; by: number[];
  private mem: { Wxh: number[][]; Whh: number[][]; Why: number[][]; bh: number[]; by: number[] };
  private rand: Rand;
  private pos = 0;

  constructor(public text: string, hidden = 16, seed = 3) {
    this.vocab = Array.from(new Set(text.split(""))).sort();
    this.index = Object.fromEntries(this.vocab.map((c, i) => [c, i]));
    this.H = hidden;
    const V = this.vocab.length;
    this.rand = makeRng(seed);
    const mat = (r: number, c: number, s: number) => Array.from({ length: r }, () => Array.from({ length: c }, () => gauss(this.rand) * s));
    const zeros = (r: number, c: number) => Array.from({ length: r }, () => new Array(c).fill(0));
    this.Wxh = mat(hidden, V, 0.3); this.Whh = mat(hidden, hidden, 0.2); this.Why = mat(V, hidden, 0.3);
    this.bh = new Array(hidden).fill(0); this.by = new Array(V).fill(0);
    this.mem = { Wxh: zeros(hidden, V), Whh: zeros(hidden, hidden), Why: zeros(V, hidden), bh: new Array(hidden).fill(0), by: new Array(V).fill(0) };
  }

  private softmax(y: number[]): number[] {
    const m = Math.max(...y);
    const e = y.map((v) => Math.exp(v - m));
    const s = e.reduce((a, b) => a + b, 0);
    return e.map((v) => v / s);
  }

  /** One forward step: returns the new hidden state and the next-character probabilities. */
  step(ch: number, hPrev: number[]): { h: number[]; probs: number[] } {
    const h = this.bh.map((b, j) => {
      let z = b + this.Wxh[j][ch];                       // x is one-hot, so Wxh x is just a column lookup
      for (let k = 0; k < this.H; k++) z += this.Whh[j][k] * hPrev[k];
      return Math.tanh(z);
    });
    const y = this.by.map((b, v) => { let z = b; for (let k = 0; k < this.H; k++) z += this.Why[v][k] * h[k]; return z; });
    return { h, probs: this.softmax(y) };
  }

  /** Run the text from a zero state and report every step (for the step-through view). */
  trace(input: string): RnnStep[] {
    let h = new Array(this.H).fill(0);
    const out: RnnStep[] = [];
    const chars = input.split("").filter((c) => c in this.index);
    for (let t = 0; t < chars.length; t++) {
      const r = this.step(this.index[chars[t]], h);
      h = r.h;
      let best = 0;
      r.probs.forEach((p, i) => { if (p > r.probs[best]) best = i; });
      out.push({ char: chars[t], h, probs: r.probs, next: this.vocab[best] });
    }
    return out;
  }

  /** Mean cross-entropy over the whole cycle (steady state: the state is warmed up on one lap first). */
  evaluate(): number {
    const N = this.text.length;
    let h = new Array(this.H).fill(0);
    let total = 0;
    for (let t = 0; t < 2 * N; t++) {
      const c = this.index[this.text[t % N]];
      const r = this.step(c, h);
      h = r.h;
      if (t >= N) total += -Math.log(Math.max(1e-9, r.probs[this.index[this.text[(t + 1) % N]]]));
    }
    return total / N;
  }

  /** One BPTT update on a window of `len` characters starting at the next position. Returns the window's mean loss. */
  train(len = 16, lr = 0.1): number {
    const N = this.text.length, V = this.vocab.length, H = this.H;
    const start = this.pos;
    this.pos = (this.pos + Math.max(1, Math.floor(len / 2))) % N;
    const xs: number[] = [], ts: number[] = [];
    for (let t = 0; t < len; t++) { xs.push(this.index[this.text[(start + t) % N]]); ts.push(this.index[this.text[(start + t + 1) % N]]); }
    // forward
    const hs: number[][] = [new Array(H).fill(0)];
    const ps: number[][] = [];
    let loss = 0;
    for (let t = 0; t < len; t++) {
      const r = this.step(xs[t], hs[t]);
      hs.push(r.h); ps.push(r.probs);
      loss += -Math.log(Math.max(1e-9, r.probs[ts[t]]));
    }
    // backward through time
    const dWxh = this.Wxh.map((r) => r.map(() => 0)), dWhh = this.Whh.map((r) => r.map(() => 0)), dWhy = this.Why.map((r) => r.map(() => 0));
    const dbh = new Array(H).fill(0), dby = new Array(V).fill(0);
    let dhNext = new Array(H).fill(0);
    for (let t = len - 1; t >= 0; t--) {
      const dy = ps[t].slice(); dy[ts[t]] -= 1;
      for (let v = 0; v < V; v++) { dby[v] += dy[v]; for (let k = 0; k < H; k++) dWhy[v][k] += dy[v] * hs[t + 1][k]; }
      const dh = new Array(H).fill(0);
      for (let k = 0; k < H; k++) { let s = dhNext[k]; for (let v = 0; v < V; v++) s += this.Why[v][k] * dy[v]; dh[k] = s; }
      const dz = dh.map((v, k) => v * (1 - hs[t + 1][k] * hs[t + 1][k]));
      const next = new Array(H).fill(0);
      for (let j = 0; j < H; j++) {
        dbh[j] += dz[j]; dWxh[j][xs[t]] += dz[j];
        for (let k = 0; k < H; k++) { dWhh[j][k] += dz[j] * hs[t][k]; next[k] += this.Whh[j][k] * dz[j]; }
      }
      dhNext = next;
    }
    // Adagrad with gradient clipping (stops exploding gradients), as in min-char-rnn
    const clip = (v: number) => Math.max(-5, Math.min(5, v));
    const upd = (p: number[], g: number[], m: number[]) => { for (let i = 0; i < p.length; i++) { const gi = clip(g[i]); m[i] += gi * gi; p[i] -= (lr * gi) / Math.sqrt(m[i] + 1e-8); } };
    for (let j = 0; j < H; j++) { upd(this.Wxh[j], dWxh[j], this.mem.Wxh[j]); upd(this.Whh[j], dWhh[j], this.mem.Whh[j]); }
    for (let v = 0; v < V; v++) upd(this.Why[v], dWhy[v], this.mem.Why[v]);
    upd(this.bh, dbh, this.mem.bh); upd(this.by, dby, this.mem.by);
    return loss / len;
  }
}

export const RNN_TEXTS = [
  { id: "hello", label: "hello hello", text: "hello hello " },
  { id: "abc", label: "abc abd", text: "abcabdabcabd" },
  { id: "cat", label: "the cat sat", text: "the cat sat. " },
];
