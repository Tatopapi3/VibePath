// Retrieval for the tutor: find the VibePath lessons most relevant to what
// the learner just asked, so answers can be grounded in the real curriculum
// and point at the right lesson instead of the model improvising.
//
// Plain BM25 over lesson text. No embeddings and no extra service: the
// curriculum is a few dozen short lessons, where lexical retrieval is both
// accurate and easy to inspect and test.

export interface CurriculumLesson {
  id: string;
  title: string;
  type: string;
  content_json: unknown;
  units?: { title?: string; languages?: { name?: string } | null } | null;
}

export interface IndexedDoc {
  id: string;
  title: string;
  type: string;
  topic: string; // "Python · Basics" style breadcrumb
  excerpt: string;
  tokens: string[];
}

export interface SearchHit {
  id: string;
  title: string;
  type: string;
  topic: string;
  excerpt: string;
  score: number;
}

const STOPWORDS = new Set(
  "a an and are as at be but by can do does for from has have how i if in is it its me my of on or so that the their then there these this to was what when where which who why will with you your not no yes we they them our about into than too very just".split(
    " "
  )
);

export function tokenize(text: string): string[] {
  return (text.toLowerCase().match(/[a-z0-9_]+/g) ?? [])
    .filter((t) => t.length > 1 && !STOPWORDS.has(t))
    .map((t) => (t.length > 3 && t.endsWith("s") && !t.endsWith("ss") ? t.slice(0, -1) : t));
}

/** Pull every piece of human-readable text out of a lesson's content_json. */
export function lessonText(content: unknown): string {
  if (!content || typeof content !== "object") return "";
  const c = content as Record<string, unknown>;
  const parts: string[] = [];
  const push = (v: unknown) => typeof v === "string" && v.trim() && parts.push(v);

  if (Array.isArray(c.cards)) {
    for (const card of c.cards as Record<string, unknown>[]) {
      push(card.title);
      push(card.body);
      push(card.code);
    }
  }
  if (Array.isArray(c.questions)) {
    for (const q of c.questions as Record<string, unknown>[]) {
      push(q.question);
      push(q.explanation);
    }
  }
  push(c.description);
  push(c.instructions);
  push(c.summary);
  if (Array.isArray(c.keyPoints)) (c.keyPoints as unknown[]).forEach(push);
  if (Array.isArray(c.hints)) (c.hints as unknown[]).forEach(push);
  return parts.join("\n");
}

export function toDoc(lesson: CurriculumLesson): IndexedDoc {
  const body = lessonText(lesson.content_json);
  const unit = lesson.units?.title;
  const language = lesson.units?.languages?.name;
  const topic = [language, unit].filter(Boolean).join(" · ");
  return {
    id: lesson.id,
    title: lesson.title,
    type: lesson.type,
    topic,
    excerpt: body.replace(/\s+/g, " ").slice(0, 600),
    // Title counts triple: a query that names a lesson should find it first.
    tokens: tokenize(`${lesson.title} ${lesson.title} ${lesson.title} ${topic} ${body}`),
  };
}

export interface Index {
  docs: IndexedDoc[];
  df: Map<string, number>;
  avgLen: number;
}

export function buildIndex(lessons: CurriculumLesson[]): Index {
  const docs = lessons.map(toDoc);
  const df = new Map<string, number>();
  for (const d of docs) for (const t of new Set(d.tokens)) df.set(t, (df.get(t) ?? 0) + 1);
  const avgLen = docs.length ? docs.reduce((s, d) => s + d.tokens.length, 0) / docs.length : 0;
  return { docs, df, avgLen };
}

const K1 = 1.4;
const B = 0.75;

export function search(index: Index, query: string, k = 3, minScore = 1.5): SearchHit[] {
  const qTokens = [...new Set(tokenize(query))];
  if (!qTokens.length || !index.docs.length) return [];
  const N = index.docs.length;

  const hits: SearchHit[] = [];
  for (const d of index.docs) {
    const tf = new Map<string, number>();
    for (const t of d.tokens) tf.set(t, (tf.get(t) ?? 0) + 1);
    let score = 0;
    for (const q of qTokens) {
      const f = tf.get(q);
      if (!f) continue;
      const n = index.df.get(q) ?? 0;
      const idf = Math.log(1 + (N - n + 0.5) / (n + 0.5));
      score += idf * ((f * (K1 + 1)) / (f + K1 * (1 - B + (B * d.tokens.length) / (index.avgLen || 1))));
    }
    if (score >= minScore) {
      hits.push({ id: d.id, title: d.title, type: d.type, topic: d.topic, excerpt: d.excerpt, score });
    }
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, k);
}

/** The block appended to the tutor's system prompt. Empty when nothing matched. */
export function groundingBlock(hits: SearchHit[]): string {
  if (!hits.length) return "";
  const lines = hits.map(
    (h) => `- "${h.title}" (${h.type}${h.topic ? `, ${h.topic}` : ""}) — /lesson/${h.id}\n  ${h.excerpt.slice(0, 280)}`
  );
  return (
    `\n\nRelevant VibePath lessons for this question (retrieved from the real curriculum):\n${lines.join("\n")}\n\n` +
    `Ground your answer in these when they apply, and stay consistent with how they teach the idea. ` +
    `If one of them would genuinely help the learner, point to it once with a markdown link written exactly as ` +
    `[Lesson title](/lesson/<id>) using the path above. Never invent a lesson or a link that is not listed here, ` +
    `and don't force a link when none fits.`
  );
}

// ---- cached, fault-tolerant loading -------------------------------------

const TTL_MS = 10 * 60 * 1000;
let cache: { at: number; index: Index } | null = null;

export async function getCurriculumIndex(): Promise<Index | null> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.index;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  try {
    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(url, key, { auth: { persistSession: false } });
    const { data, error } = await supabase
      .from("lessons")
      .select("id,title,type,content_json,units(title,languages(name))")
      .abortSignal(AbortSignal.timeout(2500));
    if (error || !data?.length) return cache?.index ?? null;
    const index = buildIndex(data as unknown as CurriculumLesson[]);
    cache = { at: Date.now(), index };
    return index;
  } catch {
    // Paused project, timeout, network: the tutor still works, just ungrounded.
    return cache?.index ?? null;
  }
}

/** Test hook. */
export function _resetCache() {
  cache = null;
}
