// On-screen controls for Game Lab on touch devices. Pure logic (no React) so it can be unit tested:
// which keys a thumb position means, and how several fingers share keys.

export type PadKey = "left" | "right" | "up" | "down" | "space" | "enter";
export type PadEvent = { kind: "key"; key: PadKey; down: boolean };

/** The two action buttons. A = space (jump / shoot / flap), B = enter. */
export const PAD_BUTTONS: { id: "a" | "b"; key: PadKey; label: string; aria: string }[] = [
  { id: "a", key: "space", label: "A", aria: "A button (Space)" },
  { id: "b", key: "enter", label: "B", aria: "B button (Enter)" },
];

/**
 * Which d-pad directions a touch at (x, y) inside a w x h square means. The middle is a dead zone and the
 * corners press two keys at once, so a thumb can slide around and hold diagonals.
 */
export function dpadKeys(x: number, y: number, w: number, h: number): PadKey[] {
  if (w <= 0 || h <= 0) return [];
  const nx = (x / w) * 2 - 1; // -1 (left) .. 1 (right)
  const ny = (y / h) * 2 - 1; // -1 (top) .. 1 (bottom)
  const dead = 0.28;
  const keys: PadKey[] = [];
  if (nx < -dead) keys.push("left");
  else if (nx > dead) keys.push("right");
  if (ny < -dead) keys.push("up");
  else if (ny > dead) keys.push("down");
  return keys;
}

/**
 * Tracks which keys each finger holds. A key goes down when the first finger presses it and up only when the
 * last finger lets go, so holding left with one thumb while tapping A with the other works.
 */
export function createPadState() {
  const byPointer = new Map<number, Set<PadKey>>();
  const counts = new Map<PadKey, number>();

  const bump = (k: PadKey, d: 1 | -1, out: PadEvent[]) => {
    const n = (counts.get(k) ?? 0) + d;
    if (n <= 0) { counts.delete(k); out.push({ kind: "key", key: k, down: false }); }
    else { counts.set(k, n); if (d === 1 && n === 1) out.push({ kind: "key", key: k, down: true }); }
  };

  return {
    /** Set the full list of keys a finger is holding now (call on down and on move). Returns the events to send. */
    set(pointerId: number, keys: PadKey[]): PadEvent[] {
      const out: PadEvent[] = [];
      const next = new Set(keys);
      const prev = byPointer.get(pointerId) ?? new Set<PadKey>();
      for (const k of next) if (!prev.has(k)) bump(k, 1, out);
      for (const k of prev) if (!next.has(k)) bump(k, -1, out);
      if (next.size) byPointer.set(pointerId, next); else byPointer.delete(pointerId);
      return out;
    },
    /** A finger lifted, was cancelled, or left. */
    release(pointerId: number): PadEvent[] {
      return this.set(pointerId, []);
    },
    /** Let go of everything (focus lost, pad hidden, game restarted). */
    releaseAll(): PadEvent[] {
      const out: PadEvent[] = [];
      for (const k of counts.keys()) out.push({ kind: "key", key: k, down: false });
      byPointer.clear();
      counts.clear();
      return out;
    },
    held(): PadKey[] {
      return [...counts.keys()];
    },
  };
}

export type PadState = ReturnType<typeof createPadState>;
