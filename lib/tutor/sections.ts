// Which part of VibePath a URL belongs to, and what the tutor should say and offer there.
// The tutor widget lives in the root layout, so it survives client-side navigation: everything it shows
// (header, opener, suggestions, the context sent to the model) is derived from the section so switching
// from Journey to Play to the builder never leaves the previous page's words on screen.
import type { TutorContext } from "./store";

export type SectionKey =
  | "build" | "learn" | "myapps" | "lesson" | "journey" | "roadmap" | "neural" | "practice" | "play" | "lab" | "quest" | "chest"
  | "cheatsheet" | "projects" | "philosophy" | "sandbox" | "account" | "home";

export interface Section {
  key: SectionKey;
  kind: TutorContext["kind"];
  /** Shown in the tutor header and sent to the model, e.g. "AI Roadmap". */
  label: string;
  /** The tutor's first line in this section. */
  hello: string;
  suggestions: string[];
}

export const SECTIONS: Record<SectionKey, Section> = {
  home: { key: "home", kind: "generic", label: "", hello: "Hi! I'm your tutor. Ask me anything about coding or where to start.", suggestions: ["How do I start learning to code?", "What's a variable?", "Explain functions simply"] },
  build: { key: "build", kind: "build", label: "App Builder", hello: "Hi! I'm your tutor for the App Builder. Tell me about the app you want, or ask how the one in your preview works.", suggestions: ["Explain the code in my preview", "What does this JavaScript do?", "How would I add a dark mode toggle?"] },
  learn: { key: "learn", kind: "learn", label: "Curriculum", hello: "Hi! I'm your tutor for the curriculum. Pick a language and start with its cheat sheet, then work down the units. Ask me what to learn next any time.", suggestions: ["What should I learn first?", "What's the difference between HTML and CSS?", "How long until I can build my own app?"] },
  myapps: { key: "myapps", kind: "learn", label: "My apps", hello: "Hi! This is the lesson plan made from your own app. Ask me about any piece of your app's code.", suggestions: ["Explain my app's code", "What should I learn from this app first?", "Quiz me on my app"] },
  lesson: { key: "lesson", kind: "lesson", label: "Lesson", hello: "Hi! I'm your tutor for this lesson. Ask me to explain it another way, give an example, or quiz you.", suggestions: ["Explain this a different way", "Give me another example", "Quiz me on this"] },
  journey: { key: "journey", kind: "journey", label: "Journey", hello: "Hi! This is your Journey: every lesson in order. Ask me what to do next and I'll look at your progress.", suggestions: ["What should I focus on next?", "Explain where I am in the journey"] },
  roadmap: { key: "roadmap", kind: "roadmap", label: "AI Roadmap", hello: "Hi! I'm your coach for the AI Roadmap, a week-by-week path to shipping real AI. Ask about any day, or have me quiz you like an interviewer.", suggestions: ["Explain this like I'm new to it", "Quiz me with one interview question", "What should I build to practice this?"] },
  neural: { key: "neural", kind: "roadmap", label: "Neural Networks", hello: "Hi! I'm your tutor for the neural network labs. Train a tiny network, break it, and ask me why it does what it does. I can also quiz you.", suggestions: ["Explain what I'm looking at", "Why did my loss go up?", "Quiz me with one question"] },
  practice: { key: "practice", kind: "practice", label: "Practice", hello: "Hi! I'm your tutor for Practice. Drill questions or solve code challenges, and ask me for a hint any time (I won't just give the answer).", suggestions: ["I'm stuck, give me a hint", "Why is my answer wrong?", "Explain the concept behind this"] },
  play: { key: "play", kind: "play", label: "Code Quest", hello: "Hi! I'm your tutor for Code Quest. Open a treasure chest to learn an idea, then use it in the game levels. Ask me for hints, not spoilers.", suggestions: ["Which chest should I open first?", "What does a loop do?", "Give me a hint without the answer"] },
  quest: { key: "quest", kind: "play", label: "Code Quest", hello: "Hi! I can give hints for this level without spoiling it. Tell me what you tried.", suggestions: ["Give me a hint without the answer", "Why did my ninja stop?", "What does a loop do?"] },
  chest: { key: "chest", kind: "play", label: "Treasure chest", hello: "Hi! This chest teaches one idea. Read the cheat sheet row first, then the lesson, then prove it with code.", suggestions: ["Explain this idea simply", "Give me a hint for the code task", "Quiz me on this chest"] },
  lab: { key: "lab", kind: "play", label: "Game Lab", hello: "Hi! I'm your tutor for Game Lab. Change the game, break it on purpose, and ask me what any error means.", suggestions: ["What should I change first?", "Why did my game break?", "How do I add a second enemy?"] },
  cheatsheet: { key: "cheatsheet", kind: "cheatsheet", label: "Cheat sheets", hello: "Hi! A cheat sheet is the code you'll use most, in one place. Ask me about any row, or press Walk me through it.", suggestions: ["Explain this section like I'm new", "Which of these do I need first?", "Quiz me on this section"] },
  projects: { key: "projects", kind: "learn", label: "Builder", hello: "Hi! This is the Builder's front door. Describe an app to start one, or reopen a project you saved. Ask me how to word your idea, or what to build next.", suggestions: ["How do I describe my app well?", "What should I build first?", "How do projects and the free limit work?"] },
  philosophy: { key: "philosophy", kind: "philosophy", label: "Juan's Philosophy", hello: "Hi! This page is Juan's story of how to get into technology from a non-technical background. Ask me where to start, or what the parts of an app are.", suggestions: ["Where should I start if I'm brand new?", "What are the parts of an app?", "Why start by building instead of reading?"] },
  sandbox: { key: "sandbox", kind: "sandbox", label: "Sandbox", hello: "Hi! This is your free workspace for HTML, CSS, JavaScript, Python and SQL. Run something, change it, break it on purpose, and ask me what any error means.", suggestions: ["What does this error mean?", "What should I change first?", "Explain my code line by line"] },
  account: { key: "account", kind: "generic", label: "Account", hello: "Hi! Ask me anything about your account, or head back to learning.", suggestions: ["What does signing in change?", "Where is my progress saved?"] },
};

/** Map a pathname to its section. Unknown paths fall back to "home" (the generic tutor). */
export function sectionFor(pathname: string): Section {
  const p = pathname.replace(/\/+$/, "") || "/";
  const is = (base: string) => p === base || p.startsWith(base + "/");
  if (is("/build")) return SECTIONS.build;
  if (p === "/learn/my-app" || p.startsWith("/learn/my-app/")) return SECTIONS.myapps;
  if (is("/learn")) return SECTIONS.learn;
  if (is("/lesson")) return SECTIONS.lesson;
  if (is("/journey")) return SECTIONS.journey;
  if (is("/roadmap/neural-networks")) return SECTIONS.neural;
  if (is("/roadmap")) return SECTIONS.roadmap;
  if (is("/practice")) return SECTIONS.practice;
  if (is("/play/lab")) return SECTIONS.lab;
  if (is("/play/quest")) return SECTIONS.quest;
  if (is("/play/treasure")) return SECTIONS.chest;
  if (is("/play")) return SECTIONS.play;
  if (is("/cheatsheet")) return SECTIONS.cheatsheet;
  if (is("/projects")) return SECTIONS.projects;
  if (is("/philosophy")) return SECTIONS.philosophy;
  if (is("/sandbox")) return SECTIONS.sandbox;
  if (is("/account") || is("/login")) return SECTIONS.account;
  return SECTIONS.home;
}

/** The header line: "Section · what's on screen", without repeating the section name ("App Builder · App Builder"). */
export function headerLine(label: string, title?: string): string {
  if (!label) return title ?? "";
  const t = (title ?? "").trim();
  if (!t || t.toLowerCase() === label.toLowerCase()) return label;
  // "Game Lab: Sandbox" already starts with its section name
  if (t.toLowerCase().startsWith(label.toLowerCase())) return t;
  return `${label} · ${t}`;
}

/** What the tutor widget should treat as the current context: the page's own if it set one, else the section default. */
export function effectiveContext(pageContext: TutorContext, pathname: string): TutorContext & { section: SectionKey; label: string } {
  const s = sectionFor(pathname);
  const own = pageContext.kind !== "generic";
  return { ...(own ? pageContext : { kind: s.kind }), section: s.key, label: s.label };
}
