// Scaled dot-product attention, computed for real, on a hand-built example. The embeddings and the Q/K projections are
// DESIGNED (not learned) so that two heads do two recognisable jobs. A trained model discovers heads like these on
// its own, with hundreds of dimensions; the arithmetic below is exactly the arithmetic inside a real transformer.

export const SENTENCE = ["the", "cat", "sat", "because", "it", "was", "tired"];

export type Word = "the" | "cat" | "sat" | "because" | "it" | "was" | "tired";
// features: [noun, pronoun, verb, adjective, function-word]
const FEATURES: Record<string, number[]> = {
  the: [0, 0, 0, 0, 1], cat: [1, 0, 0, 0, 0], sat: [0, 0, 1, 0, 0], because: [0, 0, 0, 0, 1],
  it: [0, 1, 0, 0, 0], was: [0, 0, 1, 0, 0], tired: [0, 0, 0, 1, 0],
};
export const FEATURE_NAMES = ["noun", "pronoun", "verb", "adjective", "function"];

const THETA = 0.9; // rotation per position (a simple positional signal)
/** Embedding = word features + a position signal [cos(theta*i), sin(theta*i)]. */
export function embed(tokens: string[]): number[][] {
  return tokens.map((w, i) => [...(FEATURES[w] ?? [0, 0, 0, 0, 0]), Math.cos(THETA * i), Math.sin(THETA * i)]);
}

export interface Head { id: string; name: string; job: string; dk: number; Wq: number[][]; Wk: number[][]; Wv: number[][] }

const matMul = (A: number[][], B: number[][]): number[][] => A.map((r) => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)));
const dim = 7;
const zero = (r: number, c: number) => Array.from({ length: r }, () => new Array(c).fill(0));

// Head 1 ("who is it about?"): pronouns, verbs and adjectives query for nouns (a pronoun matches a noun a little too).
const WqA = zero(dim, 2); WqA[1][0] = 3; WqA[2][0] = 3; WqA[3][0] = 3;   // pronoun, verb, adjective -> query[0] = 3
const WkA = zero(dim, 2); WkA[0][0] = 1; WkA[1][0] = 0.3;                // noun -> key[0] = 1, pronoun -> 0.3
// Head 2 ("the word before me"): rotate the position so q_i . k_j peaks at j = i - 1.
const WqB = zero(dim, 2); WqB[5][0] = 14; WqB[6][1] = 14; // query = 14 * [cos(theta i), sin(theta i)] (a big scale makes the peak sharp)
const WkB = zero(dim, 2);                                 // key_j = [cos(theta (j+1)), sin(theta (j+1))] via a rotation by +theta
WkB[5][0] = Math.cos(THETA); WkB[6][0] = -Math.sin(THETA);
WkB[5][1] = Math.sin(THETA); WkB[6][1] = Math.cos(THETA);
const Wv = zero(dim, dim).map((r, i) => r.map((_, j) => (i === j ? 1 : 0)));

export const HEADS: Head[] = [
  { id: "A", name: "Head 1: who is it about?", job: "Pronouns, verbs and adjectives look for the noun they belong to. Nouns and small words have no strong preference, so their attention spreads out.", dk: 2, Wq: WqA, Wk: WkA, Wv },
  { id: "B", name: "Head 2: the word before me", job: "Every word looks one step back.", dk: 2, Wq: WqB, Wk: WkB, Wv },
];

export interface AttentionResult { Q: number[][]; K: number[][]; V: number[][]; scores: number[][]; weights: number[][]; output: number[][] }

export function softmaxRows(m: number[][]): number[][] {
  return m.map((row) => {
    const mx = Math.max(...row.filter((v) => Number.isFinite(v)));
    const e = row.map((v) => (Number.isFinite(v) ? Math.exp(v - mx) : 0));
    const s = e.reduce((a, b) => a + b, 0);
    return e.map((v) => v / s);
  });
}

/** softmax(Q K^T / (temperature * sqrt(d_k))) V, with an optional causal mask (a word may not look at later words). */
export function attend(tokens: string[], head: Head, opts: { causal?: boolean; temperature?: number } = {}): AttentionResult {
  const X = embed(tokens);
  const Q = matMul(X, head.Wq), K = matMul(X, head.Wk), V = matMul(X, head.Wv);
  const t = opts.temperature ?? 1;
  const scores = Q.map((q, i) => K.map((k, j) => {
    if (opts.causal && j > i) return -Infinity;
    return q.reduce((s, v, d) => s + v * k[d], 0) / (t * Math.sqrt(head.dk));
  }));
  const weights = softmaxRows(scores);
  const output = matMul(weights, V);
  return { Q, K, V, scores, weights, output };
}
