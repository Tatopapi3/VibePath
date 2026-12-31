/** You may miss one question: 3 of 3 or 2 of 3, 3 of 4, 4 of 5 pass. Same rule as the treasure chests. */
export const mcPassMark = (n: number): number => Math.max(1, n - 1);

export const mcPassed = (correct: number, n: number): boolean => n > 0 && correct >= mcPassMark(n);

/** 3 stars for a perfect set of questions, 2 for a pass; 1 if you needed a solution peek on a coding question. */
export function starsFor(correct: number, n: number, peeked: boolean): 1 | 2 | 3 {
  if (peeked) return 1;
  return n > 0 && correct === n ? 3 : 2;
}

/** Small stable string hash (FNV-1a), for cache keys and for picking a stable order. */
export function hashString(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(36);
}

/** Deterministic shuffle (so a retry shows a different order, but a reload shows the same one). */
export function seededShuffle<T>(items: readonly T[], seed: string): T[] {
  const out = items.slice();
  let h = parseInt(hashString(seed), 36) || 1;
  const rnd = () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}

/** Shuffle a question's options and keep track of which one is right. */
export function shuffleOptions<T extends { options: string[]; correct: number }>(q: T, seed: string): T {
  const idx = seededShuffle(q.options.map((_, i) => i), seed);
  return { ...q, options: idx.map((i) => q.options[i]), correct: idx.indexOf(q.correct) };
}
