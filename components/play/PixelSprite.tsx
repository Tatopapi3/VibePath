import type { Sprite } from "./sprites";

/** Renders a 12x12 pixel sprite as crisp SVG rects (used for story avatars). */
export default function PixelSprite({ sprite, className = "", label }: { sprite: Sprite; className?: string; label?: string }) {
  const rects: { x: number; y: number; c: string }[] = [];
  sprite.rows.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      const c = sprite.palette[ch];
      if (c) rects.push({ x, y, c });
    });
  });
  return (
    <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={className} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {rects.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width="1.02" height="1.02" fill={r.c} />
      ))}
    </svg>
  );
}
