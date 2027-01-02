import type { Metadata } from "next";
import SandboxWorkspace from "@/components/sandbox/SandboxWorkspace";

export const metadata: Metadata = {
  title: "Sandbox | VibePath",
  description: "A free beginner workspace for HTML, CSS, JavaScript, Python and SQL: start from a tiny project, change it, break it on purpose, and watch it get built line by line.",
};

export default function SandboxPage() {
  return <SandboxWorkspace />;
}
