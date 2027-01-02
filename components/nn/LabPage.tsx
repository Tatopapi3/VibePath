"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { NN_TOPICS, type NnTopic } from "@/lib/nn/content";
import { useNnProgress } from "@/lib/nn/progress";
import { useGuide } from "@/lib/tutor/useGuide";
import { NN_LAB_GUIDE } from "@/lib/tutor/pageGuides";
import { useTutorContext } from "@/lib/tutor/useTutorContext";
import { CodeBlock, Glossed, Quiz } from "./ui";
import NnArt from "./NnArt";

const Loading = ({ name }: { name: string }) => <div className="flex h-64 items-center justify-center rounded-2xl border border-slate-700/60 bg-slate-950 text-sm text-slate-400" role="status">Loading the {name} lab…</div>;
const labs = {
  feedforward: dynamic(() => import("./labs/FeedforwardLab"), { ssr: false, loading: () => <Loading name="feedforward" /> }),
  convolutional: dynamic(() => import("./labs/ConvLab"), { ssr: false, loading: () => <Loading name="convolution" /> }),
  recurrent: dynamic(() => import("./labs/RnnLab"), { ssr: false, loading: () => <Loading name="recurrent" /> }),
  autoencoder: dynamic(() => import("./labs/AutoencoderLab"), { ssr: false, loading: () => <Loading name="autoencoder" /> }),
  gan: dynamic(() => import("./labs/GanLab"), { ssr: false, loading: () => <Loading name="GAN" /> }),
  transformer: dynamic(() => import("./labs/TransformerLab"), { ssr: false, loading: () => <Loading name="transformer" /> }),
} as const;

const summary = (t: NnTopic) => `Neural network lab: ${t.title} (${t.usedFor}). ${t.idea.join(" ")} Honest notes: ${t.honest.join(" ")} Glossary: ${Object.entries(t.glossary).map(([k, v]) => `${k}: ${v}`).join("; ")}`;

export default function LabPage({ topic }: { topic: NnTopic }) {
  const { passed, markPassed } = useNnProgress();
  const Lab = labs[topic.id];
  const i = NN_TOPICS.findIndex((t) => t.id === topic.id);
  const prev = NN_TOPICS[i - 1], next = NN_TOPICS[i + 1];
  useGuide(NN_LAB_GUIDE, { auto: true, maxAuto: 1, delayMs: 2000 });
  useTutorContext("roadmap", `Neural networks: ${topic.title}`, summary(topic));

  return (
    <main className="mx-auto max-w-5xl px-4 pb-24 pt-8 sm:px-6">
      <header className="grid items-center gap-6 sm:grid-cols-[1fr_15rem]">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-gray-700 dark:text-gray-200" style={{ borderColor: `${topic.accent}66`, background: `${topic.accent}14` }}><span aria-hidden className="h-2 w-2 rounded-full" style={{ background: topic.accent }} />Lab {i + 1} of {NN_TOPICS.length} · {topic.usedFor}</p>
          <h1 className="mt-4 text-4xl font-black leading-[1.05] tracking-tight text-gray-900 dark:text-white sm:text-5xl">{topic.title}</h1>
          <p className="mt-3 max-w-xl text-lg font-medium text-gray-600 dark:text-gray-300">{topic.tagline}</p>
          {passed.has(topic.id) && <p className="mt-3 text-sm font-bold text-emerald-600 dark:text-emerald-400">✓ You proved this lab</p>}
        </div>
        <div className="mx-auto h-40 w-60 rounded-2xl border border-slate-700/60 bg-slate-950 p-2"><NnArt id={topic.id} accent={topic.accent} /></div>
      </header>

      <section className="mt-8 space-y-3 text-[15px] leading-relaxed text-gray-700 dark:text-gray-300" aria-label="The idea">
        <h2 className="text-xs font-black uppercase tracking-widest text-gray-400">The idea</h2>
        {topic.idea.map((p, k) => <p key={k}><Glossed text={p} glossary={topic.glossary} /></p>)}
      </section>

      <section className="mt-8" aria-label="Try it yourself">
        <h2 className="mb-3 text-xs font-black uppercase tracking-widest text-gray-400">Try it</h2>
        <Lab />
      </section>

      <section className="mt-8 rounded-2xl border border-black/10 bg-white/60 p-5 dark:border-white/10 dark:bg-white/[0.03]" aria-label="What to try">
        <h2 className="text-xs font-black uppercase tracking-widest text-gray-400">What to try</h2>
        <ul className="mt-3 space-y-2 text-sm text-gray-700 dark:text-gray-300">
          {topic.tryIt.map((t) => <li key={t} className="flex gap-2"><span style={{ color: topic.accent }}>▸</span>{t}</li>)}
        </ul>
      </section>

      <section id="under-the-hood" className="mt-8 scroll-mt-24" aria-label="Under the hood" data-guide="nn-code">
        <h2 className="mb-1 text-xs font-black uppercase tracking-widest text-gray-400">Under the hood</h2>
        <p className="mb-3 text-sm text-gray-500 dark:text-gray-400">The key idea in real Python. It runs as written (the tests run every snippet), so paste it into the Python sandbox or any notebook with numpy.</p>
        <CodeBlock title={topic.code.title} code={topic.code.python} />
      </section>

      <section className="mt-8" aria-label="Prove it">
        <h2 className="mb-3 text-xs font-black uppercase tracking-widest text-gray-400">Prove it</h2>
        <Quiz questions={topic.quiz} accent={topic.accent} alreadyPassed={passed.has(topic.id)} onPass={() => markPassed(topic.id)} />
      </section>

      <section className="mt-8 rounded-2xl border border-amber-500/25 bg-amber-500/[0.06] p-5" aria-label="Honest notes">
        <h2 className="text-xs font-black uppercase tracking-widest text-amber-700 dark:text-amber-300">Honest notes</h2>
        <ul className="mt-3 space-y-2 text-sm leading-relaxed text-gray-700 dark:text-gray-300">
          {topic.honest.map((h) => <li key={h} className="flex gap-2"><span aria-hidden>•</span>{h}</li>)}
        </ul>
        <p className="mt-4 text-xs text-gray-500 dark:text-gray-400">Learn more: {topic.sources.map((s, k) => <span key={s.url}>{k ? " · " : ""}<a href={s.url} target="_blank" rel="noopener noreferrer" className="font-bold text-violet-600 underline-offset-2 hover:underline dark:text-violet-300">{s.label}</a></span>)}</p>
      </section>

      <nav aria-label="More labs" className="mt-10 flex flex-wrap items-center justify-between gap-3">
        {prev ? <Link href={`/roadmap/neural-networks/${prev.id}`} className="rounded-xl border border-black/10 px-4 py-2.5 text-sm font-bold hover:border-violet-500/40 dark:border-white/10">← {prev.short}</Link> : <span />}
        <Link href="/roadmap/neural-networks" className="text-sm font-bold text-violet-600 dark:text-violet-300">All six types</Link>
        {next ? <Link href={`/roadmap/neural-networks/${next.id}`} className="rounded-xl border border-black/10 px-4 py-2.5 text-sm font-bold hover:border-violet-500/40 dark:border-white/10">{next.short} →</Link> : <Link href="/roadmap/ai-engineer" className="rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-4 py-2.5 text-sm font-black text-white">Back to the AI Engineer roadmap →</Link>}
      </nav>
    </main>
  );
}
