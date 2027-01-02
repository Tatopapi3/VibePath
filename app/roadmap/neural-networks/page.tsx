import type { Metadata } from "next";
import Link from "next/link";
import RoadmapNav from "@/components/roadmap/RoadmapNav";
import NnOverview from "@/components/nn/NnOverview";

export const metadata: Metadata = {
  title: "Neural networks, up close | AI Roadmap | VibePath",
  description: "Six kinds of neural network (feedforward, convolutional, recurrent, autoencoder, GAN and transformer), each with an interactive lab you can train and break in your browser.",
};

export default function NeuralNetworksPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <RoadmapNav trail={[{ label: "Neural networks" }]} />
      <main className="mx-auto max-w-5xl px-4 pb-24 pt-10 sm:px-6">
        <p className="inline-block rounded-full border border-violet-500/25 bg-violet-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-violet-700 dark:text-violet-300">AI Roadmap · Neural networks</p>
        <h1 className="mt-4 max-w-3xl text-4xl font-black leading-[1.05] tracking-tight text-gray-900 dark:text-white sm:text-5xl">
          Six neural networks, <span className="bg-gradient-to-r from-violet-500 to-fuchsia-500 bg-clip-text text-transparent">up close.</span>
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-gray-500 dark:text-gray-400">
          Every modern AI system is built from a few families of network. Each one below is a real, tiny network running live in your browser: train it, break it, and watch the numbers move. Each lab ends with the key code in Python and a three-question check.
        </p>
        <div className="mt-8"><NnOverview /></div>
        <p className="mt-10 text-xs text-gray-500 dark:text-gray-400">
          The labs are small teaching models, not production systems, and each page says exactly what is simplified. Next on the AI Engineer roadmap: <Link href="/roadmap/ai-engineer/10/4" className="font-bold text-violet-600 dark:text-violet-300">Transformer intuition</Link> (week 10, day 4).
        </p>
      </main>
    </div>
  );
}
