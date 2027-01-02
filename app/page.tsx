"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { isFull } from "@/lib/mode";
import { AI_ENGINEER_SUMMARY } from "@/lib/roadmap/summary";
import ThemeToggle from "@/components/ui/ThemeToggle";
import DuelBoard from "@/components/play/DuelBoard";
import { createClient } from "@/lib/supabase/client";
import { DUEL_LEVELS } from "@/lib/play/quest";
import { loadDuelEngine, type DuelResult } from "@/lib/play/duel";

const FLOATERS = [
  { t: "const app = build(idea)", x: "6%", y: "18%", r: "-6deg", d: "0s" },
  { t: "for i in range(10):", x: "78%", y: "14%", r: "5deg", d: "1.2s" },
  { t: "if (isClear('right'))", x: "84%", y: "52%", r: "-4deg", d: "2.1s" },
  { t: "def climb():", x: "4%", y: "58%", r: "4deg", d: "0.6s" },
  { t: "await claude.explain()", x: "70%", y: "80%", r: "-3deg", d: "1.8s" },
  { t: "print('Hello, VibePath')", x: "14%", y: "84%", r: "3deg", d: "2.7s" },
];

const PATHS = [
  { href: "/projects", icon: "🚀", tag: "Build + Learn", title: "Describe it. Build it. Understand it.", body: "Tell Claude the app you want. It generates a working app, then teaches you the exact code it wrote.", cta: "Start building", grad: "from-violet-500 to-fuchsia-600", accent: "text-violet-400" },
  { href: "/play", icon: "🥷", tag: "New: Code Quest", title: "Learn Python & JavaScript by playing", body: "Fight monsters with functions you write, build a real game piece by piece, and solve real-world coding jobs. Python or JavaScript.", cta: "Play now", grad: "from-emerald-400 to-teal-600", accent: "text-emerald-400" },
  { href: "/learn", icon: "🎓", tag: "Structured path", title: "A real curriculum, not a pile of videos", body: "Lessons, checkpoint quizzes and auto-graded coding challenges that run in your browser.", cta: "Open the curriculum", grad: "from-cyan-500 to-blue-600", accent: "text-cyan-400" },
];

const STEPS = [
  { n: "1", title: "Say what you want to make", body: "A habit tracker, a quiz, a landing page. Plain English is enough." },
  { n: "2", title: "Claude builds it, you read it", body: "Every generated app comes with a lesson that points at the real lines of code." },
  { n: "3", title: "Practice until it's yours", body: "Play Code Quest, pass the quizzes, solve graded challenges, and ask the tutor when stuck." },
];

// A looping demo of the real game board on the landing page.
const LAB_SHOWCASE = [
  { emoji: "⭐", name: "Star Catcher" }, { emoji: "🐍", name: "Snake" }, { emoji: "🥷", name: "Flappy Ninja" }, { emoji: "🏓", name: "Pong" },
  { emoji: "🧱", name: "Breakout" }, { emoji: "💎", name: "Gem Jumper" }, { emoji: "🛸", name: "Slime Blaster" }, { emoji: "🧪", name: "Sandbox" },
];
const LAB_CODE = `def update():
    global x
    if key_down("right"):
        x += speed        # @slider 1 10

def draw():
    sprite("ninja", x, 140)
    text("Score", 10, 8)`;

const DEMO_LEVEL = DUEL_LEVELS[2];
const DEMO_CODE = `def choose_action(hero, enemy):
    if enemy["charging"]:
        return "dodge"
    return "attack"`;

export default function Home() {
  const [stats, setStats] = useState({ lessons: 277, quizzes: 0, challenges: 0, units: 27 });
  const [runId, setRunId] = useState(1);
  const [demo, setDemo] = useState<DuelResult | null>(null);

  // a pre-recorded fight played by the reference solution, replayed every few seconds
  useEffect(() => {
    let alive = true;
    void loadDuelEngine()(DEMO_LEVEL.cfg, (hero: unknown, enemy: unknown) => ((enemy as { charging: boolean }).charging ? "dodge" : "attack"), true).then((r) => { if (alive) setDemo(r); });
    const id = setInterval(() => setRunId((n) => n + 1), 12000);
    return () => { alive = false; clearInterval(id); };
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const sb = createClient();
        const count = async (type?: string) => {
          let q = sb.from("lessons").select("id", { count: "exact", head: true });
          if (type) q = q.eq("type", type);
          const { count: c } = await q;
          return c ?? 0;
        };
        const [lessons, quizzes, challenges] = await Promise.all([count(), count("quiz"), count("challenge")]);
        if (alive && lessons > 0) setStats((s) => ({ ...s, lessons, quizzes, challenges }));
      } catch {
        /* keep the fallback numbers */
      }
    })();
    return () => { alive = false; };
  }, []);

  const nav = "hover:text-gray-900 dark:hover:text-white transition-colors";

  return (
    <div className="relative min-h-screen overflow-hidden bg-white dark:bg-gray-950 flex flex-col">
      {/* atmosphere */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="vp-grid absolute inset-0" />
        <div className="vp-blob absolute -top-40 -left-32 w-[34rem] h-[34rem] rounded-full bg-violet-600/25 blur-[110px]" />
        <div className="vp-blob absolute top-40 -right-40 w-[30rem] h-[30rem] rounded-full bg-fuchsia-500/20 blur-[110px]" style={{ animationDelay: "-5s" }} />
        <div className="vp-blob absolute top-[55%] left-1/3 w-[26rem] h-[26rem] rounded-full bg-cyan-500/15 blur-[110px]" style={{ animationDelay: "-9s" }} />
        {FLOATERS.map((f) => (
          <span key={f.t} className="vp-float hidden md:block absolute font-mono text-[11px] text-violet-500/70 dark:text-violet-300/60 border border-violet-500/20 bg-violet-500/5 rounded-md px-2 py-1 backdrop-blur-sm" style={{ left: f.x, top: f.y, animationDelay: f.d, ["--r" as string]: f.r }}>
            {f.t}
          </span>
        ))}
      </div>

      <nav className="relative z-10 flex items-center justify-between px-5 sm:px-8 py-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center text-sm font-black text-white shadow-lg shadow-violet-500/30">V</div>
          <span className="font-black text-gray-900 dark:text-white tracking-tight">VibePath</span>
        </div>
        <div className="flex items-center gap-3 sm:gap-5 text-sm text-gray-500 dark:text-gray-400">
          <Link href="/projects" className={nav}>Builder</Link>
          <Link href="/learn" className={nav}>Learn</Link>
          <Link href="/play" className="font-bold text-emerald-500 hover:text-emerald-400">Play</Link>
          <Link href="/journey" className={`${nav} hidden sm:block`}>Journey</Link>
          {isFull() && <Link href="/projects" className={`${nav} hidden sm:block`}>My Projects</Link>}
          <Link href="/roadmap" className={`${nav} hidden sm:block`}>AI Roadmap</Link>
          <Link href="/practice" className={`${nav} hidden sm:block`}>Practice</Link>
          <ThemeToggle />
        </div>
      </nav>

      {/* hero */}
      <header className="relative z-10 flex flex-col items-center text-center px-4 pt-14 sm:pt-20 pb-12">
        <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1.5 text-xs font-semibold text-violet-600 dark:text-violet-300 mb-7">
          <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse" />
          Build it. Learn it. Play it.
        </div>
        <h1 className="text-5xl sm:text-7xl font-black text-gray-900 dark:text-white tracking-tight max-w-4xl leading-[1.05]">
          Turn ideas into apps.
          <br />
          <span className="bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500 bg-clip-text text-transparent">Then master the code.</span>
        </h1>
        <p className="mt-6 text-lg text-gray-600 dark:text-gray-400 max-w-2xl leading-relaxed">
          VibePath puts it all in one place: AI builds your app, a lesson explains every line, and a pixel-art game makes the concepts stick. No setup, no login.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link href="/projects" className="px-7 py-3.5 rounded-2xl font-black text-sm text-white bg-gradient-to-r from-violet-500 to-fuchsia-600 shadow-xl shadow-violet-500/30 hover:brightness-110 transition">🚀 Build an app</Link>
          <Link href="/play" className="px-7 py-3.5 rounded-2xl font-black text-sm text-white bg-gradient-to-r from-emerald-500 to-teal-500 shadow-xl shadow-emerald-500/25 hover:brightness-110 transition">🥷 Play Code Quest</Link>
          <Link href="/learn" className="px-7 py-3.5 rounded-2xl font-bold text-sm text-gray-800 dark:text-white border border-black/10 dark:border-white/15 bg-white/60 dark:bg-white/5 backdrop-blur hover:bg-black/5 dark:hover:bg-white/10 transition">Browse lessons</Link>
        </div>

        <div className="mt-14 grid grid-cols-2 sm:grid-cols-4 gap-x-10 gap-y-5 text-center">
          {[
            [`${stats.lessons}+`, "Lessons, quizzes & challenges"],
            ["27", "Python & JavaScript units"],
            ["12", "Playable game levels"],
            ["0", "Setup steps or logins"],
          ].map(([num, label]) => (
            <div key={label}>
              <div className="text-3xl font-black text-gray-900 dark:text-white">{num}</div>
              <div className="text-xs text-gray-500 max-w-[9rem] mx-auto">{label}</div>
            </div>
          ))}
        </div>
      </header>

      {/* three paths */}
      <section className="relative z-10 w-full max-w-5xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-4">
        {PATHS.map((p) => (
          <Link key={p.href} href={p.href} className="group relative flex flex-col items-start p-6 rounded-3xl border border-black/10 dark:border-white/10 bg-white/70 dark:bg-white/[0.04] backdrop-blur hover:border-violet-500/40 hover:-translate-y-1 transition-all text-left">
            <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${p.grad} flex items-center justify-center text-xl mb-4 shadow-lg`}>{p.icon}</div>
            <div className={`text-[10px] font-bold uppercase tracking-widest mb-1 ${p.accent}`}>{p.tag}</div>
            <h3 className="text-base font-black text-gray-900 dark:text-white mb-2 leading-snug">{p.title}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{p.body}</p>
            <div className={`mt-4 text-sm font-bold ${p.accent}`}>{p.cta} →</div>
          </Link>
        ))}
      </section>

      {/* Code Quest showcase */}
      <section className="relative z-10 w-full max-w-5xl mx-auto px-4 mt-20 grid md:grid-cols-2 gap-8 items-center">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-500 mb-2">Code Quest</div>
          <h2 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white tracking-tight leading-tight">Write real code. Watch your ninja fight with it.</h2>
          <p className="mt-4 text-gray-600 dark:text-gray-400 leading-relaxed">
            Three realms, one story. In the Duel Arena, a 20-level adventure in three acts, you write the code Kai fights with, from your first if/else to loops, state, dictionaries and classes. In the Game Forge you build a playable game one rule at a time, now with combo streaks and a high-score table. In the Workshop you write functions that solve real-world problems. Every level has a story, a stepped lesson and a Try-it, and the AI tutor is one click away.
          </p>
          <ul className="mt-5 space-y-2 text-sm text-gray-700 dark:text-gray-300">
            <li>⚔️ Duel Arena: 20 levels, three acts, new moves and enemy tricks as you climb</li>
            <li>🛠️ Game Forge: your own functions run a live game (scoring, lives, combos, high scores)</li>
            <li>🧰 Workshop: real tasks like tips, forms and inventory, in Python or JavaScript</li>
            <li>🎁 19 lesson chests on a 🌱 beginner → 🔥 medium → 💀 hard path, so every level starts with something you have already learned</li>
          </ul>
          <Link href="/play" className="inline-block mt-6 px-6 py-3 rounded-2xl font-black text-sm text-white bg-gradient-to-r from-emerald-500 to-teal-500 shadow-lg shadow-emerald-500/25 hover:brightness-110 transition">Start the adventure →</Link>
        </div>
        <div className="relative">
          <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-emerald-500/30 via-violet-500/20 to-fuchsia-500/30 blur-2xl" aria-hidden />
          <div className="relative rounded-3xl bg-gray-950 border border-white/10 p-4 shadow-2xl">
            <DuelBoard cfg={DEMO_LEVEL.cfg} result={demo} runId={runId} onFinished={() => {}} />
            <pre className="mt-3 text-[11px] leading-relaxed font-mono text-emerald-200 bg-black/40 rounded-xl p-3 overflow-x-auto">{DEMO_CODE}</pre>
          </div>
        </div>
      </section>

      {/* Game Lab showcase */}
      <section className="relative z-10 w-full max-w-5xl mx-auto px-4 mt-20 grid md:grid-cols-2 gap-8 items-center" aria-label="Game Lab">
        <div className="order-2 md:order-1 relative">
          <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-violet-500/25 via-fuchsia-500/15 to-sky-500/25 blur-2xl" aria-hidden />
          <div className="relative rounded-3xl bg-gray-950 border border-white/10 p-4 shadow-2xl">
            <div className="grid grid-cols-4 gap-2 text-center">
              {LAB_SHOWCASE.map((g) => (
                <div key={g.name} className="rounded-xl bg-white/5 border border-white/10 py-2">
                  <div className="text-xl">{g.emoji}</div>
                  <div className="text-[10px] font-bold text-gray-300 leading-tight">{g.name}</div>
                </div>
              ))}
            </div>
            <pre className="mt-3 text-[11px] leading-relaxed font-mono text-emerald-200 bg-black/40 rounded-xl p-3 overflow-x-auto">{LAB_CODE}</pre>
            <p className="mt-2 text-[10px] text-gray-400">The same engine runs this in Python <i>and</i> JavaScript.</p>
          </div>
        </div>
        <div className="order-1 md:order-2">
          <div className="text-[10px] font-bold uppercase tracking-widest text-violet-500 mb-2">Game Lab</div>
          <h2 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white tracking-tight leading-tight">Open a real game. Break it. Make it yours.</h2>
          <p className="mt-4 text-gray-600 dark:text-gray-400 leading-relaxed">
            Seven playable games, from Snake and Pong to a platformer and a space shooter, written in the same small engine in both Python and JavaScript. Edit the code in a roomy editor, drag a slider to change gravity or speed, and the game restarts as you type.
          </p>
          <ul className="mt-5 space-y-2 text-sm text-gray-700 dark:text-gray-300">
            <li>🎚️ Tweak sliders, live reload and an error console that points at your line</li>
            <li>🎯 Beginner, medium and hard missions, some that check themselves while you play</li>
            <li>🔗 Save your own copy or share a remix as a link</li>
            <li>📱 On-screen touch controls on phones</li>
          </ul>
          <Link href="/play/lab" className="inline-block mt-6 px-6 py-3 rounded-2xl font-black text-sm text-white bg-gradient-to-r from-violet-500 to-fuchsia-600 shadow-lg shadow-violet-500/25 hover:brightness-110 transition">Open the Game Lab →</Link>
        </div>
      </section>

      {/* Juan's philosophy */}
      <section className="relative z-10 w-full max-w-5xl mx-auto px-4 mt-20" aria-label="Juan's Philosophy">
        <div className="rounded-3xl border border-violet-500/25 bg-gradient-to-br from-violet-500/[0.10] via-transparent to-fuchsia-500/[0.08] p-6 sm:p-10 grid md:grid-cols-[1.3fr_1fr] gap-8 items-center">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-violet-500 mb-2">Juan&apos;s Philosophy</div>
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white tracking-tight leading-tight">New to tech? Start by building, then learn how it works.</h2>
            <p className="mt-4 text-gray-600 dark:text-gray-400 leading-relaxed">A four-step path for career changers who have never programmed: vibe code an app and watch the code appear, build small projects in HTML, CSS and JavaScript, then Python and SQL, then your own.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/philosophy" className="px-6 py-3 rounded-2xl font-black text-sm text-white bg-gradient-to-r from-violet-500 to-fuchsia-600 shadow-lg shadow-violet-500/25 hover:brightness-110 transition">Read the path →</Link>
              <Link href="/sandbox" className="px-5 py-3 rounded-2xl font-bold text-sm border border-black/10 dark:border-white/15 text-gray-700 dark:text-gray-200 hover:bg-black/5 dark:hover:bg-white/10 transition">Try the Sandbox</Link>
            </div>
          </div>
          <ol className="space-y-2 text-sm" aria-label="The four steps">
            {["Vibe code and watch the code appear", "Small projects: HTML, CSS, JavaScript", "Python and SQL", "Your own projects"].map((t, i) => (
              <li key={t} className="flex items-center gap-3 rounded-2xl border border-black/10 dark:border-white/10 bg-white/70 dark:bg-white/[0.04] px-4 py-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-600 text-xs font-black text-white">{i + 1}</span>
                <span className="font-semibold text-gray-800 dark:text-gray-100">{t}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* roadmaps */}
      <section className="relative z-10 w-full max-w-5xl mx-auto px-4 mt-24">
        <div className="rounded-3xl border border-black/10 dark:border-white/10 bg-gradient-to-br from-violet-500/10 via-transparent to-cyan-500/10 p-6 sm:p-10 grid md:grid-cols-[1.4fr_1fr] gap-8 items-center">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-violet-500 mb-2">AI Roadmap</div>
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white tracking-tight leading-tight">Ready to go from coding to shipping AI?</h2>
            <p className="mt-4 text-gray-600 dark:text-gray-400 leading-relaxed">
              The AI Engineer roadmap is {AI_ENGINEER_SUMMARY.weeks} weeks of build-first lessons: LLM apps, RAG, agents, evaluation and safety. One focused task a day, a checkpoint at the end of every phase, interview tips, and a coach on every lesson.
            </p>
            <Link href="/roadmap" className="inline-block mt-6 px-6 py-3 rounded-2xl font-black text-sm text-white bg-gradient-to-r from-violet-500 to-fuchsia-600 shadow-lg shadow-violet-500/25 hover:brightness-110 transition">Explore the roadmaps →</Link>
          </div>
          <div className="grid grid-cols-2 gap-3 text-center">
            {[[AI_ENGINEER_SUMMARY.weeks, "weeks"], [AI_ENGINEER_SUMMARY.phases, "phases"], [AI_ENGINEER_SUMMARY.lessons, "lessons"], [AI_ENGINEER_SUMMARY.checkpoints, "checkpoints"]].map(([n, l]) => (
              <div key={l} className="rounded-2xl border border-black/10 dark:border-white/10 bg-white/70 dark:bg-white/[0.04] py-4">
                <div className="text-2xl font-black bg-gradient-to-r from-violet-500 to-fuchsia-500 bg-clip-text text-transparent tabular-nums">{n}</div>
                <div className="text-xs font-medium text-gray-500 dark:text-gray-400">{l}</div>
              </div>
            ))}
            <div className="col-span-2 rounded-2xl border border-dashed border-black/15 dark:border-white/15 py-3 text-xs text-gray-500 dark:text-gray-400">🧭 AI Product Engineer roadmap: coming soon</div>
          </div>
        </div>
      </section>

      {/* how it works */}
      <section className="relative z-10 w-full max-w-5xl mx-auto px-4 mt-24">
        <h2 className="text-center text-3xl font-black text-gray-900 dark:text-white tracking-tight">How it works</h2>
        <div className="mt-8 grid md:grid-cols-3 gap-4">
          {STEPS.map((s) => (
            <div key={s.n} className="rounded-3xl border border-black/10 dark:border-white/10 bg-white/70 dark:bg-white/[0.04] backdrop-blur p-6">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white font-black flex items-center justify-center text-sm">{s.n}</div>
              <h3 className="mt-4 font-black text-gray-900 dark:text-white">{s.title}</h3>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* why different */}
      <section className="relative z-10 w-full max-w-5xl mx-auto px-4 mt-24">
        <h2 className="text-center text-3xl font-black text-gray-900 dark:text-white tracking-tight">Why VibePath is different</h2>
        <p className="text-center text-gray-600 dark:text-gray-400 mt-2 text-sm max-w-xl mx-auto">AI app builders ship code you can&apos;t read. Learning apps teach code you never use. VibePath closes the loop.</p>
        <div className="mt-8 overflow-x-auto rounded-3xl border border-black/10 dark:border-white/10 bg-white/70 dark:bg-white/[0.04] backdrop-blur">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="text-[11px] uppercase tracking-widest text-gray-500">
                <th className="p-4 font-bold"> </th>
                <th className="p-4 font-bold">AI app builders</th>
                <th className="p-4 font-bold">Coding-lesson apps</th>
                <th className="p-4 font-bold text-violet-500">VibePath</th>
              </tr>
            </thead>
            <tbody className="text-gray-700 dark:text-gray-300">
              {[
                ["Builds a working app from a prompt", "✓", "✗", "✓"],
                ["Explains the generated code to you", "✗", "—", "✓"],
                ["Structured curriculum with quizzes", "✗", "✓", "✓"],
                ["Auto-graded challenges in the browser", "✗", "some", "✓"],
                ["Game that teaches Python & JavaScript", "✗", "some", "✓"],
                ["AI tutor grounded in the lessons", "✗", "some", "✓"],
              ].map((row) => (
                <tr key={row[0]} className="border-t border-black/5 dark:border-white/10">
                  <td className="p-4 font-semibold">{row[0]}</td>
                  {row.slice(1).map((c, i) => (
                    <td key={i} className={`p-4 ${i === 2 ? "font-black text-violet-500" : c === "✗" ? "text-gray-400" : ""}`}>{c}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <footer className="relative z-10 mt-24 pb-10 text-center text-xs text-gray-500">
        VibePath · built with Next.js, Supabase and Claude
      </footer>
    </div>
  );
}
