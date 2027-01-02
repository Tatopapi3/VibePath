import { describe, expect, it } from "vitest";
import { Mlp } from "@/lib/nn/mlp";
import { makeRng } from "@/lib/nn/rng";
import { DATASETS, makeDataset } from "@/lib/nn/datasets";
import { KERNELS, PICTURES, conv2d, makeGrid, maxPool, outSize, relu } from "@/lib/nn/conv";
import { CharRnn, RNN_TEXTS } from "@/lib/nn/rnn";
import { IMG, SHAPE_LIST, baselineError, decode, encode, makeAutoencoder, reconstructionError, trainEpoch } from "@/lib/nn/autoencoder";
import { Gan1D, mean, std } from "@/lib/nn/gan";
import { HEADS, SENTENCE, attend } from "@/lib/nn/attention";

describe("mlp", { timeout: 60000 }, () => {
  it("backprop gradient matches a numerical gradient", () => {
    const net = new Mlp({ sizes: [2, 3, 1], hidden: "tanh", output: "sigmoid", seed: 4 });
    const x = [0.3, -0.7], y = [1];
    const loss = () => { const p = net.predict(x)[0]; return -(y[0] * Math.log(p) + (1 - y[0]) * Math.log(1 - p)); };
    const g = net.zeroGrads();
    const c = net.forward(x);
    net.backward(c, [c.a[2][0] - y[0]], g, "z");
    const eps = 1e-5;
    for (const [l, j, i] of [[0, 1, 0], [0, 2, 1], [1, 0, 2]] as const) {
      const w = net.W[l][j][i];
      net.W[l][j][i] = w + eps; const up = loss();
      net.W[l][j][i] = w - eps; const down = loss();
      net.W[l][j][i] = w;
      expect(g.gW[l][j][i]).toBeCloseTo((up - down) / (2 * eps), 6);
    }
  });

  it("gradient with respect to the input is correct (the GAN relies on it)", () => {
    const net = new Mlp({ sizes: [1, 4, 1], hidden: "tanh", output: "sigmoid", seed: 2 });
    const x = 0.4;
    const f = (v: number) => -Math.log(net.predict([v])[0]);
    const c = net.forward([x]);
    const dx = net.backward(c, [c.a[2][0] - 1], net.zeroGrads(), "z");
    const eps = 1e-5;
    expect(dx[0]).toBeCloseTo((f(x + eps) - f(x - eps)) / (2 * eps), 6);
  });

  for (const [name, hidden] of [["circle", [4, 4]], ["xor", [4]], ["blobs", [2]]] as const) {
    it(`learns the ${name} dataset (loss falls, accuracy is high)`, () => {
      const pts = makeDataset(name);
      const net = new Mlp({ sizes: [2, ...hidden, 1], hidden: "tanh", output: "sigmoid", seed: 3 });
      const rand = makeRng(1);
      const first: number[] = [], last: number[] = [];
      for (let it = 0; it < 900; it++) {
        const batch = Array.from({ length: 16 }, () => pts[Math.floor(rand() * pts.length)]);
        const l = net.trainBatch(batch.map((p) => [p.x, p.y]), batch.map((p) => [p.label]), 0.03, "bce");
        if (it < 20) first.push(l); if (it >= 880) last.push(l);
      }
      expect(mean(last)).toBeLessThan(mean(first));
      const acc = pts.filter((p) => (net.predict([p.x, p.y])[0] > 0.5 ? 1 : 0) === p.label).length / pts.length;
      expect(acc).toBeGreaterThan(0.9);
    });
  }

  it("datasets have both classes and stay in the box", () => {
    for (const d of DATASETS) {
      const pts = makeDataset(d.id);
      expect(new Set(pts.map((p) => p.label)).size).toBe(2);
      expect(pts.every((p) => Math.abs(p.x) <= 1 && Math.abs(p.y) <= 1)).toBe(true);
    }
  });
});

describe("convolution", () => {
  it("output size follows floor((n + 2p - k) / s) + 1", () => {
    expect(outSize(8, 3, 1, 0)).toBe(6);
    expect(outSize(8, 3, 1, 1)).toBe(8);
    expect(outSize(8, 3, 2, 0)).toBe(3);
    const img = PICTURES[0].grid;
    const out = conv2d(img, KERNELS[0].k, 2, 1);
    expect([out.h, out.w]).toEqual([outSize(8, 3, 2, 1), outSize(8, 3, 2, 1)]);
  });
  it("a flat picture has no edges, a step edge lights up the vertical-edge kernel", () => {
    const flat = makeGrid(6, 6, 1);
    expect(conv2d(flat, KERNELS[0].k).data.every((v) => v === 0)).toBe(true);
    const step = makeGrid(6, 6);
    for (let y = 0; y < 6; y++) for (let x = 3; x < 6; x++) step.data[y * 6 + x] = 1;
    const out = conv2d(step, KERNELS[0].k);
    expect(Math.max(...out.data)).toBe(4);                 // 1+2+1 on each side of the edge
    expect(conv2d(step, KERNELS[1].k).data.every((v) => v === 0)).toBe(true); // no horizontal edges in it
  });
  it("blur keeps total brightness, relu clips negatives, pooling takes the max", () => {
    const img = makeGrid(6, 6, 1);
    expect(conv2d(img, KERNELS[2].k, 1, 0).data.every((v) => Math.abs(v - 1) < 1e-9)).toBe(true);
    expect(relu({ h: 1, w: 3, data: [-2, 0, 3] }).data).toEqual([0, 0, 3]);
    expect(maxPool({ h: 2, w: 2, data: [1, 5, 3, 2] }).data).toEqual([5]);
  });
});

describe("recurrent network", { timeout: 60000 }, () => {
  it("learns to predict the next character, which needs memory", () => {
    const rnn = new CharRnn(RNN_TEXTS[0].text, 16, 3);
    const before = rnn.evaluate();
    for (let i = 0; i < 700; i++) rnn.train(16, 0.1);
    const after = rnn.evaluate();
    expect(after).toBeLessThan(before);
    expect(after).toBeLessThan(0.35);
    // "hel" is followed by "l" but "hell" by "o": only the hidden state can tell them apart
    const t = rnn.trace("hell");
    expect(t[2].next).toBe("l");
    expect(t[3].next).toBe("o");
    expect(t[3].probs.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 9);
  });
});

describe("autoencoder", { timeout: 60000 }, () => {
  it("beats the 'always the average picture' baseline and a bigger code reconstructs better", () => {
    const errs: Record<number, number> = {};
    for (const k of [1, 8]) {
      const net = makeAutoencoder(k);
      const rand = makeRng(9);
      for (let e = 0; e < 2500; e++) trainEpoch(net, 0.01, rand);
      errs[k] = reconstructionError(net);
      expect(errs[k]).toBeLessThan(baselineError());
      expect(encode(net, SHAPE_LIST[0].px)).toHaveLength(k);
      expect(decode(net, encode(net, SHAPE_LIST[0].px))).toHaveLength(IMG);
    }
    expect(errs[8]).toBeLessThan(errs[1] * 0.6);
  });
  it("decode(encode(x)) equals the network output", () => {
    const net = makeAutoencoder(4);
    const x = SHAPE_LIST[3].px;
    const a = decode(net, encode(net, x)), b = net.predict(x);
    a.forEach((v, i) => expect(v).toBeCloseTo(b[i], 10));
  });
});

describe("GAN", { timeout: 60000 }, () => {
  it("the generator's samples move toward the real distribution", () => {
    const gan = new Gan1D("one", 11, 0.01);
    const startMean = mean(gan.generate(500));
    for (let i = 0; i < 2500; i++) gan.train(32);
    const fake = gan.generate(1000);
    expect(Math.abs(mean(fake) - 3)).toBeLessThan(Math.abs(startMean - 3));
    expect(Math.abs(mean(fake) - 3)).toBeLessThan(0.6);
    expect(std(fake)).toBeGreaterThan(0.2);
    expect(std(fake)).toBeLessThan(2.2);
  });
});

describe("attention", () => {
  it("every row of attention weights sums to 1", () => {
    for (const h of HEADS) for (const causal of [false, true]) for (const temperature of [0.5, 1, 2]) {
      const r = attend(SENTENCE, h, { causal, temperature });
      for (const row of r.weights) expect(row.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 9);
    }
  });
  it("the causal mask gives zero weight to later words", () => {
    const r = attend(SENTENCE, HEADS[0], { causal: true });
    r.weights.forEach((row, i) => row.forEach((w, j) => { if (j > i) expect(w).toBe(0); }));
  });
  it("head 1 sends 'it', 'sat' and 'tired' to 'cat'; head 2 sends every word one step back", () => {
    const a = attend(SENTENCE, HEADS[0]);
    const it = SENTENCE.indexOf("it"), cat = SENTENCE.indexOf("cat");
    expect(a.weights[it].indexOf(Math.max(...a.weights[it]))).toBe(cat);
    expect(a.weights[it][cat]).toBeGreaterThan(0.5);
    for (const w of ["sat", "was", "tired"]) { const i = SENTENCE.indexOf(w); expect(a.weights[i].indexOf(Math.max(...a.weights[i])), w).toBe(cat); }
    const b = attend(SENTENCE, HEADS[1]);
    for (let i = 1; i < SENTENCE.length; i++) expect(b.weights[i].indexOf(Math.max(...b.weights[i]))).toBe(i - 1);
  });
  it("a higher temperature spreads attention out, a lower one sharpens it", () => {
    const peak = (t: number) => Math.max(...attend(SENTENCE, HEADS[0], { temperature: t }).weights[SENTENCE.indexOf("it")]);
    expect(peak(0.5)).toBeGreaterThan(peak(1));
    expect(peak(1)).toBeGreaterThan(peak(3));
  });
});

import { JOURNEY, currentStep, isStepDone } from "@/lib/roadmap/journey";
import { getTrack, progressKey } from "@/lib/roadmap/tracks";
import { getCheatSheet } from "@/lib/cheatsheets";
import { NN_TOPICS } from "@/lib/nn/content";

describe("the AI Roadmap journey staircase", () => {
  it("has 20 numbered steps in order", () => {
    expect(JOURNEY).toHaveLength(20);
    JOURNEY.forEach((s, i) => expect(s.n).toBe(i + 1));
  });
  it("every step points at something that exists", () => {
    const track = getTrack("ai-engineer")!;
    for (const s of JOURNEY) {
      const roadmapDay = s.href.match(/^\/roadmap\/ai-engineer\/(\d+)\/(\d+)$/);
      if (roadmapDay) expect(track.weeks.find((w) => w.week === +roadmapDay[1])?.days.find((d) => d.day === +roadmapDay[2] && d.status !== "rest"), s.href).toBeTruthy();
      const lab = s.href.match(/^\/roadmap\/neural-networks\/(\w+)/);
      if (lab) expect(NN_TOPICS.map((t) => t.id), s.href).toContain(lab[1]);
      const sheet = s.href.match(/^\/cheatsheet\/(\w+)/);
      if (sheet) expect(getCheatSheet(sheet[1]), s.href).toBeTruthy();
      for (const [w, d] of s.days ?? []) expect(track.weeks.find((x) => x.week === w)?.days.find((x) => x.day === d), `${s.title} day ${w}/${d}`).toBeTruthy();
      for (const l of s.labs ?? []) expect(NN_TOPICS.map((t) => t.id)).toContain(l);
    }
    expect(JOURNEY.some((s) => s.href === "/roadmap/ai-engineer#mldl-foundations")).toBe(true);
  });
  it("a step needs ALL of its days and labs; the student stands above the furthest ticked step", () => {
    const t15 = JOURNEY[14];
    expect(isStepDone(t15, new Set([progressKey("ai-engineer", 10, 4)]), new Set())).toBe(false);
    expect(isStepDone(t15, new Set([progressKey("ai-engineer", 10, 4)]), new Set(["transformer"]))).toBe(true);
    expect(isStepDone(JOURNEY[1], new Set(), new Set())).toBe(false);          // tracks nothing: never ticks itself
    const done = JOURNEY.map(() => false);
    expect(currentStep(done)).toBe(0);
    done[2] = true; expect(currentStep(done)).toBe(3);
    done[19] = true; expect(currentStep(done)).toBe(19);
  });
});

describe("attention heads are sharp enough to read", () => {
  it("head 2 puts most of a word's attention on the word before it", () => {
    const b = attend(SENTENCE, HEADS[1]);
    for (let i = 1; i < SENTENCE.length; i++) expect(b.weights[i][i - 1]).toBeGreaterThan(0.8);
  });
});
