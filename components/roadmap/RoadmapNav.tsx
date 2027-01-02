import Link from "next/link";
import SectionNav, { type Crumb } from "@/components/ui/SectionNav";

export default function RoadmapNav({ trail = [] }: { trail?: Crumb[] }) {
  // index -> home of learning; a track -> the AI Roadmap list; a day -> its track
  const parent = trail.length >= 2 && trail[trail.length - 2].href ? trail[trail.length - 2] : null;
  const back = parent ? { href: parent.href as string, label: parent.label } : trail.length === 1 ? { href: "/roadmap", label: "AI Roadmap" } : { href: "/learn", label: "Curriculum" };
  const actions = (
    <Link href="/roadmap/neural-networks" className="hidden rounded-lg border border-violet-500/30 bg-violet-500/10 px-2.5 py-1 text-xs font-bold text-violet-700 hover:bg-violet-500/20 dark:text-violet-300 lg:inline-block">Neural networks</Link>
  );
  return <SectionNav current="roadmap" section="AI Roadmap" crumbs={trail} back={back} actions={actions} />;
}
