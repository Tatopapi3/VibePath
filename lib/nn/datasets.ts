// Toy 2D datasets for the feedforward lab. Points live in [-1, 1] x [-1, 1]; label is 0 or 1.
import { gauss, makeRng } from "./rng";

export type DatasetName = "circle" | "xor" | "spiral" | "blobs";
export interface Point { x: number; y: number; label: 0 | 1 }

export const DATASETS: { id: DatasetName; label: string; hint: string }[] = [
  { id: "blobs", label: "Two blobs", hint: "Easy: one straight line separates them." },
  { id: "circle", label: "Circle", hint: "One class inside, one outside: needs a curved boundary." },
  { id: "xor", label: "XOR", hint: "Opposite corners match: no single line can do it." },
  { id: "spiral", label: "Spiral", hint: "Hard: two arms wound together. Try more layers." },
];

export function makeDataset(name: DatasetName, n = 160, seed = 7, noise = 0.05): Point[] {
  const rand = makeRng(seed);
  const pts: Point[] = [];
  const clamp = (v: number) => Math.max(-1, Math.min(1, v));
  for (let i = 0; i < n; i++) {
    const label = (i % 2) as 0 | 1;
    let x = 0, y = 0;
    if (name === "blobs") {
      const c = label ? 0.5 : -0.5;
      x = c + gauss(rand) * 0.2; y = c + gauss(rand) * 0.2;
    } else if (name === "circle") {
      const r = label ? 0.35 * Math.sqrt(rand()) : 0.65 + 0.3 * rand();
      const t = rand() * Math.PI * 2;
      x = r * Math.cos(t) + gauss(rand) * noise; y = r * Math.sin(t) + gauss(rand) * noise;
    } else if (name === "xor") {
      const sx = rand() < 0.5 ? -1 : 1;
      const sy = label ? -sx : sx;
      x = sx * (0.12 + 0.8 * rand()) + gauss(rand) * noise; y = sy * (0.12 + 0.8 * rand()) + gauss(rand) * noise;
    } else {
      const t = (Math.floor(i / 2) / (n / 2)) * 3.2 + 0.25;
      const r = (t / 3.7) * 0.95;
      const a = t * 2 + (label ? Math.PI : 0);
      x = r * Math.cos(a) + gauss(rand) * noise; y = r * Math.sin(a) + gauss(rand) * noise;
    }
    pts.push({ x: clamp(x), y: clamp(y), label });
  }
  return pts;
}
