import SectionNav, { type Crumb } from "@/components/ui/SectionNav";

export default function RoadmapNav({ trail = [] }: { trail?: Crumb[] }) {
  // index -> home of learning; a track -> the AI Roadmap list; a day -> its track
  const parent = trail.length >= 2 && trail[trail.length - 2].href ? trail[trail.length - 2] : null;
  const back = parent ? { href: parent.href as string, label: parent.label } : trail.length === 1 ? { href: "/roadmap", label: "AI Roadmap" } : { href: "/learn", label: "Curriculum" };
  return <SectionNav current="roadmap" section="AI Roadmap" crumbs={trail} back={back} />;
}
