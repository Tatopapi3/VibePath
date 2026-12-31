import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { isFull } from "@/lib/mode";
import { fetchSharedProject } from "@/lib/projects/remote";
import { PREVIEW_STORAGE_SHIM, addCrossOriginToExternalScripts } from "@/lib/previewShim";

// A shared project: read-only, rendered in a sealed iframe (no same-origin access, so the app can't touch VibePath or its cookies).
// The page is never indexed or cached: turning sharing off must make the link stop working immediately.
export const metadata: Metadata = { title: "Shared app · VibePath", robots: { index: false, follow: false } };

async function load(slug: string) {
  if (!isFull()) return null;
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: (i, init) => fetch(i, { ...init, cache: "no-store" }) } });
  try { return await fetchSharedProject(supabase, slug); } catch { return undefined; }
}

export default async function SharedProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const app = await load(slug);
  if (app === null) notFound();
  if (app === undefined) {
    return (
      <main className="min-h-screen grid place-items-center bg-white dark:bg-gray-950 p-6 text-center">
        <div><h1 className="text-xl font-black text-gray-900 dark:text-white">We couldn&apos;t load this app</h1><p className="mt-2 text-sm text-gray-500">Please try again in a moment.</p></div>
      </main>
    );
  }
  return (
    <div className="h-screen flex flex-col bg-white dark:bg-gray-950">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 sm:px-6 py-3 border-b border-black/5 dark:border-white/10">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <div className="w-6 h-6 rounded-md bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center text-xs font-bold text-white">V</div>
          <span className="font-bold text-sm text-gray-900 dark:text-white">VibePath</span>
        </Link>
        <h1 className="flex-1 min-w-0 truncate text-sm font-black text-gray-900 dark:text-white">{app.title}</h1>
        <span className="text-[11px] text-gray-500 dark:text-gray-400">Shared app · view only</span>
        <Link href="/projects" className="px-3 py-1.5 rounded-lg text-xs font-black text-white bg-gradient-to-r from-violet-600 to-fuchsia-600">Build your own →</Link>
      </header>
      <p role="note" className="px-4 sm:px-6 py-2 text-[11px] bg-amber-500/10 text-amber-900 dark:text-amber-100 border-b border-amber-500/20">Someone built this with VibePath. It runs in a sealed box, but only enter information you are happy to share with its author.</p>
      <iframe title={`${app.title} (shared app)`} sandbox="allow-scripts" referrerPolicy="no-referrer" srcDoc={PREVIEW_STORAGE_SHIM + addCrossOriginToExternalScripts(app.code)} className="flex-1 w-full border-0 bg-white" />
    </div>
  );
}
