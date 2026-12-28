import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SheetPage from "@/components/cheatsheet/SheetPage";
import { availableSheets, getCheatSheet } from "@/lib/cheatsheets";

export const dynamicParams = false;

export function generateStaticParams() {
  return availableSheets().map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const s = getCheatSheet(slug);
  if (!s || !s.sections.length) return {};
  return { title: `${s.title} cheat sheet | VibePath`, description: s.intro };
}

export default async function CheatSheetPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const sheet = getCheatSheet(slug);
  if (!sheet || !sheet.sections.length) notFound();
  return <SheetPage sheet={sheet} />;
}
