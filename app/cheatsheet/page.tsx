import type { Metadata } from "next";
import SheetNav from "@/components/cheatsheet/SheetNav";
import SheetIndex, { type SheetCard } from "@/components/cheatsheet/SheetIndex";
import { CHEATSHEETS } from "@/lib/cheatsheets";

export const metadata: Metadata = {
  title: "Cheat sheets | VibePath",
  description: "Short, friendly code references for Python, JavaScript, TypeScript, HTML, CSS, SQL, React and Git. Read one before you start, and let the tutor walk you through it.",
};

export default function CheatSheetIndex() {
  const cards: SheetCard[] = CHEATSHEETS.map((s) => ({
    slug: s.slug, title: s.title, emoji: s.emoji, intro: s.intro || `A friendly ${s.title} reference is on its way.`,
    sections: s.sections.length, rows: s.sections.reduce((a, x) => a + x.tables.reduce((b, t) => b + t.rows.length, 0), 0), ready: s.sections.length > 0,
  }));
  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <SheetNav />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 pb-24">
        <p className="inline-block text-[11px] font-bold uppercase tracking-widest text-violet-700 dark:text-violet-300 bg-violet-500/10 border border-violet-500/25 rounded-full px-3 py-1">Start here</p>
        <h1 className="mt-4 text-4xl sm:text-5xl font-black tracking-tight text-gray-900 dark:text-white leading-[1.05]">
          Read the map <span className="bg-gradient-to-r from-violet-500 to-fuchsia-500 bg-clip-text text-transparent">before you start the journey.</span>
        </h1>
        <p className="mt-4 text-base text-gray-500 dark:text-gray-400 max-w-2xl leading-relaxed">
          A cheat sheet is a short list of the code you will use most, with what each line does. Pick a language, press <b>Walk me through it</b>, and the tutor explains every section: how to read it, the mistake to avoid, and something to try. You do not have to memorise anything. It is a map you will keep coming back to.
        </p>
        <SheetIndex cards={cards} />
      </main>
    </div>
  );
}
