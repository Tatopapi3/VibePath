// A small, honest multilayer perceptron: plain arrays, hand-written backpropagation, Adam. It is used by the
// feedforward lab, the autoencoder lab and (twice) the GAN lab. No libraries, so every line is readable.
import { gauss, makeRng, type Rand } from "./rng";

export type Act = "tanh" | "relu" | "sigmoid" | "linear";

export const activate = (a: Act, z: number): number => {
  switch (a) {
    case "tanh": return Math.tanh(z);
    case "relu": return z > 0 ? z : 0;
    case "sigmoid": return 1 / (1 + Math.exp(-z));
    default: return z;
  }
};

/** Derivative written in terms of the activation's OUTPUT `a` (cheaper than recomputing from z). */
export const activateDeriv = (act: Act, a: number): number => {
  switch (act) {
    case "tanh": return 1 - a * a;
    case "relu": return a > 0 ? 1 : 0;
    case "sigmoid": return a * (1 - a);
    default: return 1;
  }
};

export interface MlpConfig {
  /** Layer sizes including input and output, e.g. [2, 4, 4, 1]. */
  sizes: number[];
  hidden: Act;
  output: Act;
  seed?: number;
}

export interface Cache { a: number[][] }
export interface Grads { gW: number[][][]; gb: number[][] }

export class Mlp {
  sizes: number[];
  hidden: Act;
  output: Act;
  /** W[l][j][i]: weight from neuron i of layer l to neuron j of layer l+1. */
  W: number[][][] = [];
  b: number[][] = [];
  private mW: number[][][] = [];
  private vW: number[][][] = [];
  private mb: number[][] = [];
  private vb: number[][] = [];
  private t = 0;

  constructor(cfg: MlpConfig) {
    this.sizes = cfg.sizes.slice();
    this.hidden = cfg.hidden;
    this.output = cfg.output;
    const rand: Rand = makeRng(cfg.seed ?? 1);
    for (let l = 0; l < this.sizes.length - 1; l++) {
      const nin = this.sizes[l], nout = this.sizes[l + 1];
      // Xavier for tanh/sigmoid, He for relu
      const scale = Math.sqrt((this.hidden === "relu" && l < this.sizes.length - 2 ? 2 : 1) / nin);
      this.W.push(Array.from({ length: nout }, () => Array.from({ length: nin }, () => gauss(rand) * scale)));
      this.b.push(new Array(nout).fill(0));
      this.mW.push(this.W[l].map((r) => r.map(() => 0)));
      this.vW.push(this.W[l].map((r) => r.map(() => 0)));
      this.mb.push(new Array(nout).fill(0));
      this.vb.push(new Array(nout).fill(0));
    }
  }

  private actOf(l: number): Act { return l === this.sizes.length - 2 ? this.output : this.hidden; }

  forward(x: number[]): Cache {
    const a: number[][] = [x];
    for (let l = 0; l < this.W.length; l++) {
      const act = this.actOf(l);
      const prev = a[l];
      a.push(this.W[l].map((row, j) => {
        let z = this.b[l][j];
        for (let i = 0; i < row.length; i++) z += row[i] * prev[i];
        return activate(act, z);
      }));
    }
    return { a };
  }

  predict(x: number[]): number[] { return this.forward(x).a[this.W.length]; }

  zeroGrads(): Grads {
    return { gW: this.W.map((m) => m.map((r) => r.map(() => 0))), gb: this.b.map((r) => r.map(() => 0)) };
  }

  /**
   * Backpropagation. `d` is dLoss/d(output): with wrt="a" it is the gradient w.r.t. the output ACTIVATION (the
   * output derivative is applied here); with wrt="z" it is already the gradient w.r.t. the pre-activation (used for
   * sigmoid + cross-entropy, where it is simply `prediction - target`). Gradients are ADDED into `g`.
   * Returns dLoss/d(input), which the GAN needs to push the discriminator's opinion back into the generator.
   */
  backward(cache: Cache, d: number[], g: Grads, wrt: "a" | "z" = "a"): number[] {
    const L = this.W.length;
    let delta = d.map((v, j) => (wrt === "z" ? v : v * activateDeriv(this.output, cache.a[L][j])));
    for (let l = L - 1; l >= 0; l--) {
      const prev = cache.a[l];
      const nextDelta = new Array(this.sizes[l]).fill(0);
      for (let j = 0; j < this.W[l].length; j++) {
        g.gb[l][j] += delta[j];
        for (let i = 0; i < prev.length; i++) {
          g.gW[l][j][i] += delta[j] * prev[i];
          nextDelta[i] += delta[j] * this.W[l][j][i];
        }
      }
      if (l > 0) { const act = this.hidden; delta = nextDelta.map((v, i) => v * activateDeriv(act, cache.a[l][i])); }
      else return nextDelta;
    }
    return [];
  }

  /** One Adam step with the (already averaged) gradients. */
  adam(g: Grads, lr: number, beta1 = 0.9, beta2 = 0.999) {
    this.t++;
    const c1 = 1 - Math.pow(beta1, this.t), c2 = 1 - Math.pow(beta2, this.t);
    const upd = (p: number[], gr: number[], m: number[], v: number[]) => {
      for (let i = 0; i < p.length; i++) {
        m[i] = beta1 * m[i] + (1 - beta1) * gr[i];
        v[i] = beta2 * v[i] + (1 - beta2) * gr[i] * gr[i];
        p[i] -= (lr * (m[i] / c1)) / (Math.sqrt(v[i] / c2) + 1e-8);
      }
    };
    for (let l = 0; l < this.W.length; l++) {
      for (let j = 0; j < this.W[l].length; j++) upd(this.W[l][j], g.gW[l][j], this.mW[l][j], this.vW[l][j]);
      upd(this.b[l], g.gb[l], this.mb[l], this.vb[l]);
    }
  }

  /** Scale gradients (to average over a batch). */
  static scale(g: Grads, s: number) {
    for (const m of g.gW) for (const r of m) for (let i = 0; i < r.length; i++) r[i] *= s;
    for (const r of g.gb) for (let i = 0; i < r.length; i++) r[i] *= s;
  }

  /** One training step on a batch. loss "bce": sigmoid output + cross-entropy; "mse": 1/2 squared error. Returns the mean loss. */
  trainBatch(X: number[][], Y: number[][], lr: number, loss: "bce" | "mse"): number {
    const g = this.zeroGrads();
    let total = 0;
    for (let n = 0; n < X.length; n++) {
      const c = this.forward(X[n]);
      const out = c.a[this.W.length];
      if (loss === "bce") {
        const d = out.map((p, k) => p - Y[n][k]);
        for (let k = 0; k < out.length; k++) { const p = Math.min(1 - 1e-9, Math.max(1e-9, out[k])); total += -(Y[n][k] * Math.log(p) + (1 - Y[n][k]) * Math.log(1 - p)); }
        this.backward(c, d, g, "z");
      } else {
        const d = out.map((p, k) => p - Y[n][k]);
        for (let k = 0; k < out.length; k++) total += 0.5 * (out[k] - Y[n][k]) ** 2;
        this.backward(c, d, g, "a");
      }
    }
    Mlp.scale(g, 1 / X.length);
    this.adam(g, lr);
    return total / X.length;
  }

  /** Number of weights + biases. */
  get paramCount(): number {
    return this.W.reduce((s, m, l) => s + m.length * m[0].length + this.b[l].length, 0);
  }
}
