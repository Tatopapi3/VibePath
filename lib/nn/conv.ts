// Convolution for the CNN lab: the real thing (cross-correlation, as in every deep learning library), a ReLU and max pooling.
export interface Grid { h: number; w: number; data: number[] }

export const makeGrid = (h: number, w: number, fill = 0): Grid => ({ h, w, data: new Array(h * w).fill(fill) });
export const at = (g: Grid, y: number, x: number) => g.data[y * g.w + x];

/** Output size of a convolution: floor((n + 2*pad - k) / stride) + 1. */
export const outSize = (n: number, k: number, stride: number, pad: number) => Math.floor((n + 2 * pad - k) / stride) + 1;

/** Slide a k x k kernel over the image. Out-of-range pixels count as 0 (zero padding). */
export function conv2d(img: Grid, kernel: number[][], stride = 1, pad = 0): Grid {
  const k = kernel.length;
  const oh = outSize(img.h, k, stride, pad), ow = outSize(img.w, k, stride, pad);
  const out = makeGrid(oh, ow);
  for (let oy = 0; oy < oh; oy++) {
    for (let ox = 0; ox < ow; ox++) {
      let s = 0;
      for (let ky = 0; ky < k; ky++) {
        for (let kx = 0; kx < k; kx++) {
          const y = oy * stride + ky - pad, x = ox * stride + kx - pad;
          if (y >= 0 && y < img.h && x >= 0 && x < img.w) s += img.data[y * img.w + x] * kernel[ky][kx];
        }
      }
      out.data[oy * ow + ox] = s;
    }
  }
  return out;
}

export const relu = (g: Grid): Grid => ({ ...g, data: g.data.map((v) => (v > 0 ? v : 0)) });

/** 2 x 2 max pooling with stride 2 (drops a trailing odd row or column). */
export function maxPool(g: Grid, size = 2): Grid {
  const oh = Math.floor(g.h / size), ow = Math.floor(g.w / size);
  const out = makeGrid(oh, ow);
  for (let y = 0; y < oh; y++) for (let x = 0; x < ow; x++) {
    let m = -Infinity;
    for (let dy = 0; dy < size; dy++) for (let dx = 0; dx < size; dx++) m = Math.max(m, g.data[(y * size + dy) * g.w + x * size + dx]);
    out.data[y * ow + x] = m;
  }
  return out;
}

export const KERNELS: { id: string; label: string; note: string; k: number[][] }[] = [
  { id: "vedge", label: "Vertical edges", note: "Lights up where dark meets light going left to right.", k: [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]] },
  { id: "hedge", label: "Horizontal edges", note: "Lights up where the picture changes from top to bottom.", k: [[-1, -2, -1], [0, 0, 0], [1, 2, 1]] },
  { id: "blur", label: "Blur", note: "Averages a pixel with its neighbours, which smooths detail away.", k: [[1 / 9, 1 / 9, 1 / 9], [1 / 9, 1 / 9, 1 / 9], [1 / 9, 1 / 9, 1 / 9]] },
  { id: "sharpen", label: "Sharpen", note: "Boosts the centre pixel against its neighbours.", k: [[0, -1, 0], [-1, 5, -1], [0, -1, 0]] },
  { id: "diag", label: "Diagonal /", note: "Responds to a line running from bottom-left to top-right.", k: [[-1, -1, 2], [-1, 2, -1], [2, -1, -1]] },
];

const fromRows = (rows: string[]): Grid => ({ h: rows.length, w: rows[0].length, data: rows.join("").split("").map((c) => (c === "#" ? 1 : 0)) });

/** 8 x 8 pictures to try the kernels on. */
export const PICTURES: { id: string; label: string; grid: Grid }[] = [
  { id: "plus", label: "Plus", grid: fromRows(["........", "...##...", "...##...", ".######.", ".######.", "...##...", "...##...", "........"]) },
  { id: "box", label: "Box", grid: fromRows(["........", ".######.", ".#....#.", ".#....#.", ".#....#.", ".#....#.", ".######.", "........"]) },
  { id: "slash", label: "Slash", grid: fromRows(["......##", ".....##.", "....##..", "...##...", "..##....", ".##.....", "##......", "#......."]) },
  { id: "face", label: "Smile", grid: fromRows(["........", ".##..##.", ".##..##.", "........", "#......#", ".#....#.", "..####..", "........"]) },
];
