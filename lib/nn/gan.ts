// A 1D GAN you can watch. The generator turns random noise z into a number G(z); the discriminator D(x) says how
// "real" a number looks (0 = fake, 1 = real). They take turns: D learns to tell real from fake, then G learns to fool D.
import { Mlp } from "./mlp";
import { gauss, makeRng, type Rand } from "./rng";

export type RealKind = "one" | "two";
export const REAL_LABELS: Record<RealKind, string> = { one: "One hump", two: "Two humps" };

export function sampleReal(kind: RealKind, rand: Rand): number {
  if (kind === "one") return 3 + 0.8 * gauss(rand);
  return (rand() < 0.5 ? 1.5 : 4.5) + 0.5 * gauss(rand);
}

export class Gan1D {
  G: Mlp; D: Mlp;
  rand: Rand;
  step = 0;
  constructor(public kind: RealKind = "one", seed = 11, public lr = 0.01) {
    this.G = new Mlp({ sizes: [1, 12, 12, 1], hidden: "tanh", output: "linear", seed });
    this.D = new Mlp({ sizes: [1, 16, 16, 1], hidden: "tanh", output: "sigmoid", seed: seed + 1 });
    this.rand = makeRng(seed + 2);
  }

  generate(n: number): number[] { return Array.from({ length: n }, () => this.G.predict([gauss(this.rand)])[0]); }
  discriminate(x: number): number { return this.D.predict([x])[0]; }

  /** One round: a discriminator step on real + fake, then a generator step with the "non-saturating" loss -log D(G(z)). */
  train(batch = 32): { dLoss: number; gLoss: number } {
    // --- discriminator: real -> 1, fake -> 0
    const g = this.D.zeroGrads();
    let dLoss = 0;
    for (let n = 0; n < batch; n++) {
      const xr = sampleReal(this.kind, this.rand);
      const cr = this.D.forward([xr]);
      const pr = cr.a[this.D.W.length][0];
      dLoss += -Math.log(Math.max(1e-9, pr));
      this.D.backward(cr, [pr - 1], g, "z");
      const xf = this.G.predict([gauss(this.rand)])[0];
      const cf = this.D.forward([xf]);
      const pf = cf.a[this.D.W.length][0];
      dLoss += -Math.log(Math.max(1e-9, 1 - pf));
      this.D.backward(cf, [pf - 0], g, "z");
    }
    Mlp.scale(g, 1 / (2 * batch));
    this.D.adam(g, this.lr, 0.5);
    // --- generator: wants D(G(z)) -> 1. Loss -log D; gradient w.r.t. D's pre-activation is (p - 1).
    const gg = this.G.zeroGrads();
    let gLoss = 0;
    for (let n = 0; n < batch; n++) {
      const cg = this.G.forward([gauss(this.rand)]);
      const x = cg.a[this.G.W.length][0];
      const cd = this.D.forward([x]);
      const p = cd.a[this.D.W.length][0];
      gLoss += -Math.log(Math.max(1e-9, p));
      const dx = this.D.backward(cd, [p - 1], this.D.zeroGrads(), "z"); // dLoss/dx, D's own gradients are thrown away
      this.G.backward(cg, [dx[0]], gg, "a");
    }
    Mlp.scale(gg, 1 / batch);
    this.G.adam(gg, this.lr, 0.5);
    this.step++;
    return { dLoss: dLoss / (2 * batch), gLoss: gLoss / batch };
  }
}

export const mean = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length;
export const std = (a: number[]) => { const m = mean(a); return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / a.length); };
