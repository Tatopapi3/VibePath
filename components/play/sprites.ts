// Tiny pixel-art sprites drawn straight onto a canvas, so the game needs no image assets.
import type { Biome } from "@/lib/play/levels";

export type Sprite = { rows: string[]; palette: Record<string, string> };

export const NINJA: Sprite = {
  rows: [
    "...kkkkkk...",
    "..kkkkkkkk..",
    ".rrrrrrrrrrr",
    "..kssssssk.r",
    "..ksessesk..",
    "..kkkkkkkk..",
    ".kkhkkkkhkk.",
    "kkkkkkkkkkkk",
    "kkrrrrrrrrkk",
    ".kkkkkkkkkk.",
    "..kkk..kkk..",
    "..ggg..ggg..",
  ],
  palette: { k: "#2b3147", h: "#4a5378", r: "#ef3c5d", s: "#f6d3a8", e: "#1a1d2b", g: "#8b93a8" },
};

export const GEM: Sprite = {
  rows: [
    "............",
    "....hhhh....",
    "...hccccg...",
    "..hcccccgg..",
    ".hccwwcccgg.",
    ".hcwwcccccg.",
    "..hcccccgg..",
    "...hcccgg...",
    "....hcgg....",
    ".....gg.....",
    "............",
    "............",
  ],
  palette: { h: "#e0fbff", c: "#35d0f0", g: "#1593b8", w: "#ffffff" },
};

export const FLAG: Sprite = {
  rows: [
    "..p.........",
    "..prrrrrr...",
    "..prrrrrrrr.",
    "..prrrrrrr..",
    "..prrrrrr...",
    "..p.........",
    "..p.........",
    "..p.........",
    "..p.........",
    "..p.........",
    ".sssss......",
    "............",
  ],
  palette: { p: "#6b4a2b", r: "#ef3c5d", s: "#00000033" },
};

export const SPIKE: Sprite = {
  rows: [
    "............",
    "............",
    "..s....s....",
    "..ss..sss.s.",
    ".sgs..sgs.s.",
    ".sgss.sgss..",
    ".sgsssgsgs.s",
    "sgggssgggs.s",
    "sggggsgggss.",
    "bbbbbbbbbbbb",
    "dddddddddddd",
    "............",
  ],
  palette: { s: "#c3ccd6", g: "#8a95a3", b: "#4a5360", d: "#00000022" },
};

interface BiomePalette {
  floorA: string;
  floorB: string;
  tree: string;
  treeDark: string;
  cap: string;
  trunk: string;
  water: string;
  waterHi: string;
  bg: string;
}

export const BIOMES: Record<Biome, BiomePalette> = {
  snow: { floorA: "#eef5ff", floorB: "#e0ecfa", tree: "#2f7a56", treeDark: "#1e5a3d", cap: "#ffffff", trunk: "#6b4a2b", water: "#4aa3df", waterHi: "#8fd0f5", bg: "#c9dcf2" },
  forest: { floorA: "#9bd783", floorB: "#8ccb75", tree: "#2e8b3d", treeDark: "#1c6b2a", cap: "#4cc05f", trunk: "#6b4a2b", water: "#3f94d6", waterHi: "#86c7f2", bg: "#6fb35c" },
  cave: { floorA: "#6a6896", floorB: "#605e8c", tree: "#3b3a5c", treeDark: "#292846", cap: "#8e8cc4", trunk: "#1c1b33", water: "#3469c9", waterHi: "#7aa4f0", bg: "#403f66" },
};

export function drawSprite(ctx: CanvasRenderingContext2D, s: Sprite, x: number, y: number, size: number, flip = false) {
  const u = size / 12;
  for (let r = 0; r < s.rows.length; r++) {
    const row = s.rows[r];
    for (let c = 0; c < row.length; c++) {
      const k = row[c];
      const color = s.palette[k];
      if (!color) continue;
      ctx.fillStyle = color;
      const cx = flip ? 11 - c : c;
      ctx.fillRect(Math.round(x + cx * u), Math.round(y + r * u), Math.ceil(u), Math.ceil(u));
    }
  }
}

export function drawFloor(ctx: CanvasRenderingContext2D, p: BiomePalette, gx: number, gy: number, T: number) {
  ctx.fillStyle = (gx + gy) % 2 === 0 ? p.floorA : p.floorB;
  ctx.fillRect(gx * T, gy * T, T, T);
  // a few deterministic speckles so the ground isn't flat
  const seed = (gx * 73856093) ^ (gy * 19349663);
  ctx.fillStyle = p.floorB;
  for (let i = 0; i < 2; i++) {
    const rx = ((seed >> (i * 5)) & 7) * (T / 9);
    const ry = ((seed >> (i * 5 + 3)) & 7) * (T / 9);
    ctx.fillRect(gx * T + rx, gy * T + ry, T / 12, T / 12);
  }
}

export function drawTree(ctx: CanvasRenderingContext2D, p: BiomePalette, gx: number, gy: number, T: number) {
  const u = T / 12;
  const x = gx * T, y = gy * T;
  ctx.fillStyle = "#00000022";
  ctx.fillRect(x + 2 * u, y + 10 * u, 8 * u, u);
  ctx.fillStyle = p.trunk;
  ctx.fillRect(x + 5 * u, y + 9 * u, 2 * u, 2 * u);
  const tiers: [number, number, number][] = [[5, 8, 2], [3.5, 7, 4], [2, 8, 6]];
  tiers.forEach(([ox, w, ty], i) => {
    ctx.fillStyle = i % 2 ? p.treeDark : p.tree;
    ctx.fillRect(x + (6 - w / 2) * u, y + ty * u, w * u, 2 * u);
    void ox;
  });
  ctx.fillStyle = p.treeDark;
  ctx.fillRect(x + 4 * u, y + 7 * u, 4 * u, 2 * u);
  ctx.fillStyle = p.cap;
  ctx.fillRect(x + 5 * u, y + 1 * u, 2 * u, u);
  ctx.fillRect(x + 4 * u, y + 3.5 * u, 4 * u, u * 0.8);
  ctx.fillRect(x + 3 * u, y + 5.5 * u, 2 * u, u * 0.8);
}

export function drawWater(ctx: CanvasRenderingContext2D, p: BiomePalette, gx: number, gy: number, T: number, time: number) {
  ctx.fillStyle = p.water;
  ctx.fillRect(gx * T, gy * T, T, T);
  ctx.fillStyle = p.waterHi;
  const u = T / 12;
  const phase = Math.floor(time / 350 + gx + gy) % 2;
  for (let i = 0; i < 2; i++) {
    const wx = gx * T + (2 + i * 5 + phase * 1) * u;
    const wy = gy * T + (3 + i * 5) * u;
    ctx.fillRect(wx, wy, 3 * u, u * 0.8);
  }
}

export function drawRock(ctx: CanvasRenderingContext2D, p: BiomePalette, gx: number, gy: number, T: number) {
  const u = T / 12;
  const x = gx * T, y = gy * T;
  ctx.fillStyle = "#00000033";
  ctx.fillRect(x + 1.5 * u, y + 10 * u, 9 * u, 1.2 * u);
  const blocks: [number, number, number, number, string][] = [
    [2, 5, 8, 5, p.treeDark], [3, 3, 6, 3, p.tree], [4, 2, 3, 2, p.cap], [3, 6, 2, 2, p.cap], [8, 7, 2, 2, p.tree],
  ];
  for (const [bx, by, bw, bh, c] of blocks) { ctx.fillStyle = c; ctx.fillRect(x + bx * u, y + by * u, bw * u, bh * u); }
}
