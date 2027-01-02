// Autoencoder lab: 64 pixels -> 24 -> code (2, 4 or 8 numbers) -> 24 -> 64 pixels, trained with mean squared error.
import { Mlp } from "./mlp";
import { makeRng } from "./rng";

const SIDE = 8;
export const IMG = SIDE * SIDE;

const fromRows = (rows: string[]) => rows.join("").split("").map((c) => (c === "#" ? 1 : 0));

const SHAPES: { id: string; label: string; px: number[] }[] = [
  { id: "hbar", label: "Bar", px: fromRows(["........", "........", "........", "########", "########", "........", "........", "........"]) },
  { id: "vbar", label: "Pillar", px: fromRows(["...##...", "...##...", "...##...", "...##...", "...##...", "...##...", "...##...", "...##..."]) },
  { id: "slash", label: "Slash", px: fromRows(["......##", ".....##.", "....##..", "...##...", "..##....", ".##.....", "##......", "#......."]) },
  { id: "box", label: "Box", px: fromRows([".######.", ".#....#.", ".#....#.", ".#....#.", ".#....#.", ".#....#.", ".#....#.", ".######."]) },
  { id: "plus", label: "Plus", px: fromRows(["...##...", "...##...", "...##...", "########", "########", "...##...", "...##...", "...##..."]) },
  { id: "block", label: "Block", px: fromRows(["........", "..####..", "..####..", "..####..", "..####..", "........", "........", "........"]) },
  { id: "ex", label: "X", px: fromRows(["#......#", ".#....#.", "..#..#..", "...##...", "...##...", "..#..#..", ".#....#.", "#......#"]) },
  { id: "corner", label: "Corner", px: fromRows(["####....", "####....", "##......", "##......", "........", "........", "........", "........"]) },
];
export const SHAPE_LIST = SHAPES;

/** Shift a picture by (dx, dy) pixels, padding with empty pixels. */
function shift(px: number[], dx: number, dy: number): number[] {
  const out = new Array(IMG).fill(0);
  for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) {
    const sx = x - dx, sy = y - dy;
    if (sx >= 0 && sx < SIDE && sy >= 0 && sy < SIDE) out[y * SIDE + x] = px[sy * SIDE + sx];
  }
  return out;
}

/** Every shape in 9 positions (nudged one pixel in each direction): 72 pictures. Too many to memorise through a tiny code. */
export const DATASET: { px: number[]; shape: number; dx: number; dy: number }[] = SHAPES.flatMap((sh, shape) =>
  [-1, 0, 1].flatMap((dy) => [-1, 0, 1].map((dx) => ({ px: shift(sh.px, dx, dy), shape, dx, dy }))));

export function makeAutoencoder(codeSize: number, seed = 5): Mlp {
  // tanh code (so each code number sits between -1 and 1), sigmoid pixels
  const net = new Mlp({ sizes: [IMG, 24, codeSize, 24, IMG], hidden: "tanh", output: "sigmoid", seed });
  return net;
}

/** Split the network at the bottleneck: encoder = layers up to the code, decoder = the rest. */
export function encode(net: Mlp, px: number[]): number[] {
  const mid = Math.floor((net.sizes.length - 1) / 2); // index of the code layer
  return net.forward(px).a[mid];
}

export function decode(net: Mlp, code: number[]): number[] {
  const mid = Math.floor((net.sizes.length - 1) / 2);
  let a = code;
  for (let l = mid; l < net.W.length; l++) {
    const act = l === net.W.length - 1 ? net.output : net.hidden;
    a = net.W[l].map((row, j) => { let z = net.b[l][j]; for (let i = 0; i < row.length; i++) z += row[i] * a[i]; return act === "sigmoid" ? 1 / (1 + Math.exp(-z)) : Math.tanh(z); });
  }
  return a;
}

/** Mean squared error per pixel across all training pictures. */
export function reconstructionError(net: Mlp): number {
  let s = 0;
  for (const d of DATASET) { const o = net.predict(d.px); for (let i = 0; i < IMG; i++) s += (o[i] - d.px[i]) ** 2; }
  return s / (DATASET.length * IMG);
}

/** The error of the laziest possible "model": always output the average picture. A real autoencoder must beat this. */
export function baselineError(): number {
  const mean = new Array(IMG).fill(0);
  for (const d of DATASET) for (let i = 0; i < IMG; i++) mean[i] += d.px[i] / DATASET.length;
  let s = 0;
  for (const d of DATASET) for (let i = 0; i < IMG; i++) s += (mean[i] - d.px[i]) ** 2;
  return s / (DATASET.length * IMG);
}

/** One training step on a random batch of pictures (input = target). Returns the batch loss. */
export function trainEpoch(net: Mlp, lr: number, rand = makeRng(9), batch = 24): number {
  const X = Array.from({ length: batch }, () => DATASET[Math.floor(rand() * DATASET.length)].px);
  return net.trainBatch(X, X, lr, "mse");
}
