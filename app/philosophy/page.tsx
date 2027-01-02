import type { Metadata } from "next";
import PhilosophyView from "@/components/philosophy/PhilosophyView";

export const metadata: Metadata = {
  title: "Juan's Philosophy | VibePath",
  description: "How to switch into technology from a non-technical background and learn to code: start by vibe coding, build small projects, then Python and SQL, then your own.",
};

export default function PhilosophyPage() {
  return <PhilosophyView />;
}
