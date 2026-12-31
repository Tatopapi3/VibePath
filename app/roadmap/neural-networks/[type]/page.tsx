import type { Metadata } from "next";
import { notFound } from "next/navigation";
import RoadmapNav from "@/components/roadmap/RoadmapNav";
import LabPage from "@/components/nn/LabPage";
import { NN_TOPICS, nnTopic } from "@/lib/nn/content";

export const dynamicParams = false;

export function generateStaticParams() {
  return NN_TOPICS.map((t) => ({ type: t.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ type: string }> }): Promise<Metadata> {
  const { type } = await params;
  const t = nnTopic(type);
  if (!t) return {};
  return { title: `${t.title}: an interactive lab | AI Roadmap | VibePath`, description: t.tagline };
}

export default async function NeuralNetworkLab({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  const topic = nnTopic(type);
  if (!topic) notFound();
  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <RoadmapNav trail={[{ label: "Neural networks", href: "/roadmap/neural-networks" }, { label: topic.short }]} />
      <LabPage topic={topic} />
    </div>
  );
}
