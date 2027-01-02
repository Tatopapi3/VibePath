"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import GuideButton from "@/components/tutor/GuideButton";
import ThemeToggle from "./ThemeToggle";
import BackButton from "./BackButton";

export type NavKey = "build" | "journey" | "roadmap" | "play" | "practice" | "projects" | "learn" | "cheatsheet" | "philosophy" | "sandbox";

/** One list of places, used by every page so the top bar reads the same everywhere. */
export const NAV_LINKS: { key: NavKey; href: string; label: string; tone?: "play" }[] = [
  { key: "build", href: "/projects", label: "Builder" },
  { key: "journey", href: "/journey", label: "Journey" },
  { key: "roadmap", href: "/roadmap", label: "AI Roadmap" },
  { key: "play", href: "/play", label: "Play", tone: "play" },
  { key: "practice", href: "/practice", label: "Practice" },
  { key: "philosophy", href: "/philosophy", label: "Juan's Philosophy" },
  { key: "learn", href: "/learn", label: "Go to Learning →" },
];

export interface Crumb { label: string; href?: string }

/**
 * The top bar for every section: a Back button, the brand, where you are, the same links everywhere
 * (Builder, Journey, AI Roadmap, Play, Practice, Go to Learning), the tutor's Guide button and the theme switch.
 */
export default function SectionNav({
  current, section, crumbs = [], back, actions, sticky = true,
}: {
  /** Which link is "you are here". */
  current?: NavKey;
  /** The name of this section, shown after the brand. */
  section?: string;
  /** Pages below the section, e.g. a lesson title; the last one is plain text. */
  crumbs?: Crumb[];
  /** Where Back goes when there is no in-app history. */
  back: { href: string; label?: string };
  /** Extra controls (XP, a New App button...). */
  actions?: ReactNode;
  sticky?: boolean;
}) {
  const [menu, setMenu] = useState(false);
  const links = NAV_LINKS;
  // the Builder link opens the projects home, so the builder itself and the projects pages both light it up
  const here = (l: (typeof NAV_LINKS)[number]) => l.key === current || (l.key === "build" && current === "projects");
  const linkCls = (l: (typeof NAV_LINKS)[number]) =>
    `text-xs font-medium transition-colors ${here(l) ? "text-gray-900 dark:text-white font-bold" : l.tone === "play" ? "text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 font-bold" : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"}`;

  return (
    <header className={`@container ${sticky ? "sticky top-0 z-20 bg-white/90 dark:bg-gray-950/90 backdrop-blur-sm" : ""} border-b border-black/5 dark:border-white/5`}>
      <nav aria-label="Main" className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3">
        <div className="flex min-w-0 items-center gap-2 text-sm">
          <BackButton fallback={back.href} label={back.label ?? "Back"} />
          <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="VibePath home">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-br from-violet-500 to-fuchsia-600 text-xs font-bold text-white">V</span>
            <span className="hidden font-bold text-gray-900 dark:text-white sm:inline">VibePath</span>
          </Link>
          {/* the trail needs room: with the tutor docked beside the page it gives way to the links */}
          <div className="hidden min-w-0 items-center gap-2 @4xl:flex">
          {section && (
              <>
                <span className="text-gray-300 dark:text-gray-700">/</span>
                {crumbs.length === 0 ? <span className="truncate font-semibold text-gray-700 dark:text-gray-200" aria-current="page">{section}</span> : <span className="truncate text-gray-500 dark:text-gray-400">{section}</span>}
              </>
            )}
            {crumbs.map((c, i) => (
              <span key={`${c.label}-${i}`} className="flex min-w-0 items-center gap-2">
                <span className="text-gray-300 dark:text-gray-700">/</span>
                {c.href && i < crumbs.length - 1 ? <Link href={c.href} className="truncate text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white">{c.label}</Link> : <span className="truncate font-semibold text-gray-700 dark:text-gray-200" aria-current={i === crumbs.length - 1 ? "page" : undefined}>{c.label}</span>}
              </span>
            ))}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <div className="hidden items-center gap-3 @3xl:flex">
            {links.map((l) => <Link key={l.key} href={l.href} aria-current={here(l) ? "page" : undefined} className={linkCls(l)}>{l.label}</Link>)}
          </div>
          {actions}
          <GuideButton />
          <button
            type="button"
            className="rounded-lg px-2 py-1 text-xs font-bold text-gray-600 hover:bg-black/5 dark:text-gray-300 dark:hover:bg-white/10 @3xl:hidden"
            aria-expanded={menu}
            aria-controls="vp-nav-menu"
            onClick={() => setMenu((v) => !v)}
          >{menu ? "Close" : "Menu"}</button>
          <ThemeToggle />
        </div>
      </nav>
      {menu && (
        <div id="vp-nav-menu" className="grid grid-cols-2 gap-1 border-t border-black/5 px-4 py-2 dark:border-white/5 @xl:grid-cols-3 @3xl:hidden">
          {links.map((l) => <Link key={l.key} href={l.href} onClick={() => setMenu(false)} aria-current={here(l) ? "page" : undefined} className={`rounded-lg px-3 py-2 ${linkCls(l)} hover:bg-black/5 dark:hover:bg-white/10`}>{l.label}</Link>)}
        </div>
      )}
    </header>
  );
}
