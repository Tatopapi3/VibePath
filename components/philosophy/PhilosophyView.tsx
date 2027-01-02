"use client";

import Link from "next/link";
import SectionNav from "@/components/ui/SectionNav";
import CodeToApp from "./CodeToApp";
import AppParts from "./AppParts";
import { AUTHOR, CLOSING, HERO, HOW_I_STARTED, PATH, START, WHY, personal } from "@/content/philosophy";
import { PHILOSOPHY_GUIDE } from "@/lib/tutor/pageGuides";
import { useGuide } from "@/lib/tutor/useGuide";
import { useTutorContext } from "@/lib/tutor/useTutorContext";

const GRAD = "bg-gradient-to-r from-violet-500 to-fuchsia-500 bg-clip-text text-transparent";

/** A personal note from Juan. Renders nothing until he has written it in content/philosophy.ts. */
function Note({ id }: { id: string }) {
  const text = personal(id);
  if (!text) return null;
  return (
    <blockquote data-testid={`note-${id}`} className="mt-5 rounded-2xl border-l-4 border-violet-500 bg-violet-500/[0.07] px-5 py-4 text-base italic leading-relaxed text-gray-800 dark:text-gray-100">
      {text}
      <footer className="mt-2 text-xs not-italic font-bold text-violet-700 dark:text-violet-300">{AUTHOR.name}</footer>
    </blockquote>
  );
}

export default function PhilosophyView() {
  useGuide(PHILOSOPHY_GUIDE, { auto: true, maxAuto: 1, delayMs: 1600 });
  useTutorContext("philosophy", "Juan's Philosophy", `${HERO.title}\n${HERO.lead}\nThe path: ${PATH.steps.map((s) => `${s.n}. ${s.title}`).join("; ")}.`);

  return (
    <div className="min-h-screen bg-white text-gray-900 dark:bg-gray-950 dark:text-white">
      <SectionNav current="philosophy" section="Juan's Philosophy" back={{ href: "/", label: "Home" }} />
      <main id="main" className="mx-auto max-w-5xl px-4 pb-28 sm:px-6">
        {/* hero */}
        <section data-guide="philosophy-hero" aria-labelledby="ph-title" className="grid items-center gap-8 py-10 sm:py-14 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="inline-flex rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-[11px] font-black uppercase tracking-widest text-violet-700 dark:text-violet-300">{HERO.eyebrow}</p>
            <h1 id="ph-title" className="mt-4 text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl">
              You don&apos;t need a technical background. <span className={GRAD}>You need a path.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-gray-600 dark:text-gray-300">{HERO.lead}</p>
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="Who this is for">
              {HERO.who.map((w) => <li key={w} className="rounded-full border border-black/10 bg-black/[0.03] px-3 py-1 text-xs font-bold text-gray-700 dark:border-white/10 dark:bg-white/[0.06] dark:text-gray-200">{w}</li>)}
            </ul>
            <Note id="before" />
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href={START.primary.href} data-testid="ph-start" className="rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-3 text-sm font-black text-white shadow-lg shadow-violet-500/25 transition hover:brightness-110">{START.primary.label} →</Link>
              <Link href="#path" className="rounded-2xl border border-black/10 px-5 py-3 text-sm font-bold text-gray-700 hover:bg-black/5 dark:border-white/15 dark:text-gray-200 dark:hover:bg-white/10">See the four steps</Link>
            </div>
            <p className="mt-6 text-sm text-gray-600 dark:text-gray-400">By <b className="text-gray-800 dark:text-gray-100">{AUTHOR.name}</b> · {AUTHOR.role} · {AUTHOR.fellow}</p>
          </div>
          <CodeToApp className="mx-auto h-auto w-full max-w-lg" />
        </section>

        {/* how I started */}
        <section aria-labelledby="ph-started" className="border-t border-black/5 py-12 dark:border-white/5">
          <p className="text-[11px] font-black uppercase tracking-widest text-fuchsia-700 dark:text-fuchsia-300">{HOW_I_STARTED.eyebrow}</p>
          <h2 id="ph-started" className="mt-2 max-w-3xl text-3xl font-black tracking-tight sm:text-4xl">{HOW_I_STARTED.title}</h2>
          <div className="mt-5 max-w-3xl space-y-4 text-base leading-relaxed text-gray-600 dark:text-gray-300">
            {HOW_I_STARTED.body.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
          </div>
          <Note id="click" />
          <Note id="first-app" />
          <h3 className="mt-10 text-xl font-black">{HOW_I_STARTED.partsTitle}</h3>
          <p className="mb-5 mt-1 max-w-3xl text-sm leading-relaxed text-gray-600 dark:text-gray-300">{HOW_I_STARTED.partsLead}</p>
          <AppParts />
          <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.07] p-4">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-black text-emerald-800 dark:text-emerald-200">{HOW_I_STARTED.watchTitle}</p>
              <p className="mt-1 text-sm text-gray-700 dark:text-gray-200">{HOW_I_STARTED.watchBody}</p>
            </div>
            <Link href="/projects" className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-black text-white hover:bg-emerald-600">Open the Builder</Link>
            <Link href="/sandbox" className="rounded-xl border border-emerald-600/40 px-4 py-2 text-xs font-black text-emerald-800 hover:bg-emerald-500/10 dark:text-emerald-200">Open the Sandbox</Link>
          </div>
        </section>

        {/* the path */}
        <section id="path" data-guide="philosophy-path" aria-labelledby="ph-path" className="scroll-mt-24 border-t border-black/5 py-12 dark:border-white/5">
          <p className="text-[11px] font-black uppercase tracking-widest text-violet-600 dark:text-violet-300">{PATH.eyebrow}</p>
          <h2 id="ph-path" className="mt-2 max-w-3xl text-3xl font-black tracking-tight sm:text-4xl">{PATH.title}</h2>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-gray-600 dark:text-gray-300">{PATH.lead}</p>
          <ol className="relative mt-8 space-y-5 before:absolute before:bottom-6 before:left-[27px] before:top-6 before:w-0.5 before:bg-gradient-to-b before:from-violet-500 before:via-fuchsia-500 before:to-emerald-500 sm:before:left-[31px]">
            {PATH.steps.map((s) => (
              <li key={s.n} data-testid={`path-step-${s.n}`} className="relative grid grid-cols-[56px_1fr] gap-4 sm:grid-cols-[64px_1fr]">
                <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-600 text-2xl shadow-lg shadow-violet-500/25 sm:h-16 sm:w-16" aria-hidden>{s.emoji}</div>
                <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-gray-900">
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400">Step {s.n} · {s.kicker}</p>
                  <h3 className="mt-1 text-xl font-black">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-300">{s.body}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {s.links.map((l) => <Link key={l.href + l.label} href={l.href} className="rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1.5 text-xs font-bold text-violet-700 hover:bg-violet-500/20 dark:text-violet-200">{l.label} →</Link>)}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* why it works */}
        <section aria-labelledby="ph-why" className="border-t border-black/5 py-12 dark:border-white/5">
          <p className="text-[11px] font-black uppercase tracking-widest text-amber-700 dark:text-amber-300">{WHY.eyebrow}</p>
          <h2 id="ph-why" className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">{WHY.title}</h2>
          <ul className="mt-6 grid gap-4 md:grid-cols-3">
            {WHY.points.map((p) => (
              <li key={p.title} className="rounded-2xl border border-black/10 bg-gradient-to-br from-amber-500/[0.06] to-transparent p-5 dark:border-white/10">
                <span className="text-3xl" aria-hidden>{p.emoji}</span>
                <h3 className="mt-2 text-lg font-black">{p.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-gray-600 dark:text-gray-300">{p.body}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* start + closing */}
        <section data-guide="philosophy-start" aria-labelledby="ph-start" className="rounded-3xl border border-violet-500/30 bg-gradient-to-br from-violet-600/10 via-fuchsia-500/[0.07] to-transparent p-7 sm:p-10">
          <h2 id="ph-start" className="text-3xl font-black tracking-tight">{START.title}</h2>
          <p className="mt-2 max-w-2xl text-base text-gray-700 dark:text-gray-200">{START.body}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href={START.primary.href} className="rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-3 text-sm font-black text-white shadow-lg shadow-violet-500/25 hover:brightness-110">{START.primary.label} →</Link>
            <Link href={START.secondary.href} className="rounded-2xl border border-black/10 px-5 py-3 text-sm font-bold text-gray-700 hover:bg-black/5 dark:border-white/15 dark:text-gray-200 dark:hover:bg-white/10">{START.secondary.label}</Link>
          </div>
        </section>

        <section aria-labelledby="ph-closing" className="mx-auto mt-14 max-w-3xl text-center">
          <h2 id="ph-closing" className="text-3xl font-black tracking-tight sm:text-4xl"><span className={GRAD}>{CLOSING.title}</span></h2>
          <div className="mt-4 space-y-3 text-base leading-relaxed text-gray-600 dark:text-gray-300">
            {CLOSING.body.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
          </div>
          <Note id="pursuit" />
          <p className="mt-6 text-sm font-bold text-gray-600 dark:text-gray-400">{AUTHOR.name} · {AUTHOR.role} · {AUTHOR.fellow}</p>
        </section>
      </main>
    </div>
  );
}
