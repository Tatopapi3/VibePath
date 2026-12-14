import type { ChestTier } from "@/lib/play/chests";

// 16x13 pixel-art treasure chest drawn as SVG rects (crisp edges, no image files).
// K outline, L lid, W body, D body shadow, G band, Y lock / gold, O glow inside an open chest.
const CLOSED = [
  "................",
  "..KKKKKKKKKKKK..",
  ".KLLLLLLLLLLLLK.",
  "KLLLLLLLLLLLLLLK",
  "KLGGLLLLLLLLGGLK",
  "KLGGLLLYYLLLGGLK",
  "KKKKKKKYYKKKKKKK",
  "KWGGWWWYYWWWGGWK",
  "KWGGWWWYYWWWGGWK",
  "KWGGWWWWWWWWGGWK",
  "KWGGWWWWWWWWGGWK",
  "KDGGDDDDDDDDGGDK",
  ".KKKKKKKKKKKKKK.",
];
const OPEN = [
  "..KKKKKKKKKKKK..",
  ".KLLLLLLLLLLLLK.",
  ".KLGGLLLLLLGGLK.",
  ".KDDDDDDDDDDDDK.",
  "KKKKKKKKKKKKKKKK",
  "KOYOOYYOOYOOYYOK",
  "KOOYYOYYYYOYYOOK",
  "KWGGWWWWWWWWGGWK",
  "KWGGWWWWWWWWGGWK",
  "KWGGWWWWWWWWGGWK",
  "KWGGWWWWWWWWGGWK",
  "KDGGDDDDDDDDGGDK",
  ".KKKKKKKKKKKKKK.",
];

const PALETTE: Record<ChestTier, Record<string, string>> = {
  wood: { K: "#2b1608", L: "#c98e4f", W: "#a8692f", D: "#7a4a1f", G: "#9aa5b1", Y: "#fde68a", O: "#fff3b0" },
  silver: { K: "#1f2937", L: "#cbd5e1", W: "#94a3b8", D: "#64748b", G: "#475569", Y: "#fde68a", O: "#e0f2fe" },
  gold: { K: "#4a2a05", L: "#fcd34d", W: "#e0a419", D: "#a16207", G: "#fef08a", Y: "#ffffff", O: "#fff7c2" },
  crystal: { K: "#1e1b4b", L: "#a5f3fc", W: "#818cf8", D: "#4f46e5", G: "#67e8f9", Y: "#ffffff", O: "#f5d0fe" },
};
const GRAY: Record<string, string> = { K: "#1f2937", L: "#6b7280", W: "#4b5563", D: "#374151", G: "#374151", Y: "#9ca3af", O: "#4b5563" };

export default function PixelChest({
  tier,
  open = false,
  locked = false,
  className = "",
}: {
  tier: ChestTier;
  open?: boolean;
  locked?: boolean;
  className?: string;
}) {
  const rows = open ? OPEN : CLOSED;
  const pal = locked ? GRAY : PALETTE[tier];
  const rects: { x: number; y: number; c: string }[] = [];
  rows.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      if (ch !== ".") rects.push({ x, y, c: pal[ch] });
    });
  });
  return (
    <svg viewBox="0 0 16 13" shapeRendering="crispEdges" className={className} role="img" aria-label={`${locked ? "locked " : ""}${tier} treasure chest${open ? ", open" : ""}`}>
      {rects.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width="1.02" height="1.02" fill={r.c} />
      ))}
    </svg>
  );
}
