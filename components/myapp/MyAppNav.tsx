import Link from "next/link";
import ThemeToggle from "@/components/ui/ThemeToggle";
import GuideButton from "@/components/tutor/GuideButton";

export default function MyAppNav({ title }: { title?: string }) {
  return (
    <nav className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-black/5 dark:border-white/5 sticky top-0 z-20 bg-white/90 dark:bg-gray-950/90 backdrop-blur-sm">
      <div className="flex items-center gap-2 text-sm min-w-0">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <div className="w-6 h-6 rounded-md bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center text-xs font-bold text-white">V</div>
          <span className="font-bold text-gray-900 dark:text-white">VibePath</span>
        </Link>
        <span className="text-gray-300 dark:text-gray-700">/</span>
        <Link href="/learn" className="text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">Learn</Link>
        <span className="text-gray-300 dark:text-gray-700">/</span>
        {title ? <Link href="/learn/my-app" className="text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">My apps</Link> : <span className="text-gray-700 dark:text-gray-200 font-semibold">My apps</span>}
        {title && <><span className="text-gray-300 dark:text-gray-700">/</span><span className="text-gray-700 dark:text-gray-200 font-semibold truncate">{title}</span></>}
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <GuideButton />
        <Link href="/build" className="hidden sm:block text-xs text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white font-medium">← Builder</Link>
        <ThemeToggle />
      </div>
    </nav>
  );
}
