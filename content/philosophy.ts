// The words on /philosophy ("Juan's Philosophy"). Edit this one file to change the page.
//
// Everything below is written only from what Juan said about how he started. Anything personal that is NOT in that brief
// (what he did before, the moment it clicked, his first app, his time as a Pursuit Fellow) is left as an empty field in
// PERSONAL. The page shows a field only when it has text, so nothing looks unfinished. Fill any of them in, in first
// person, and it appears in the right place. PLACEHOLDERS lists them so a test (and a reviewer) can see what is still open.

export const AUTHOR = { name: "Juan Fernandez", role: "AI Product Engineer", fellow: "Pursuit Fellow" };

export interface PersonalNote { id: string; where: string; prompt: string; text: string }

/** TODO(Juan): write these in your own words. Leave a field as "" to hide it. */
export const PERSONAL: PersonalNote[] = [
  { id: "before", where: "hero", prompt: "One or two sentences: what you did before technology, so career changers see themselves in you.", text: "" },
  { id: "click", where: "how-i-started", prompt: "The moment it clicked for you when you first watched an app being built in front of you.", text: "" },
  { id: "first-app", where: "how-i-started", prompt: "What the first thing you built was (no need to name any tool).", text: "" },
  { id: "pursuit", where: "closing", prompt: "A sentence about being a Pursuit Fellow and how it shaped this way of learning.", text: "" },
];

export const PLACEHOLDERS = PERSONAL.filter((p) => !p.text.trim()).map((p) => p.id);
export const personal = (id: string) => PERSONAL.find((p) => p.id === id)?.text.trim() || "";

export const HERO = {
  eyebrow: "Juan's Philosophy",
  title: "You don't need a technical background. You need a path.",
  lead: "This is for anyone making the switch into technology who has never programmed and wants to learn to code. It is the way I started, laid out as four steps you can follow here, in order, at your own speed.",
  who: ["Career changers", "Completely new to code", "Curious, but not sure where to begin"],
};

export const HOW_I_STARTED = {
  eyebrow: "How I started",
  title: "I started by vibe coding, and by watching the code appear.",
  body: [
    "Vibe coding means describing the app you want in plain words and letting AI build it. That alone gets you a working app on day one. But what turns it into a way to learn, not just a way to make things, is being able to see the code being added as the app is built in front of you.",
    "That is exactly how the VibePath builder works: you ask for an app, and you watch the code arrive while the app takes shape. Doing that again and again, you start to recognise what goes into building an app, and all the parts of the ecosystem around it.",
  ],
  partsTitle: "The parts you start to recognise",
  partsLead: "Almost every app you use is made of the same few pieces. You don't need to master them yet. You just need to know they exist, and what each one is for.",
  parts: [
    { id: "front", name: "Front end", what: "What you see and tap: the screen, the buttons, the colours.", made: "HTML, CSS and JavaScript", emoji: "🖥️" },
    { id: "api", name: "API", what: "How one program asks another for something, like a waiter carrying orders to the kitchen.", made: "Requests and responses", emoji: "🔌" },
    { id: "back", name: "Back end", what: "The logic that runs out of sight: checking a password, working out a total.", made: "Python or JavaScript on a server", emoji: "⚙️" },
    { id: "data", name: "Database", what: "Where the app remembers things: accounts, posts, scores.", made: "SQL", emoji: "🗄️" },
    { id: "host", name: "Hosting", what: "The computer on the internet that keeps the app running, so anyone can open it.", made: "A cloud service", emoji: "☁️" },
  ],
  watchTitle: "Try it: watch an app get built",
  watchBody: "Open the Builder, describe something small, and read the code as it arrives. Then open the Sandbox and use \"See how it's built\" to replay any code line by line.",
};

export interface PathStep {
  n: number; title: string; kicker: string; body: string; emoji: string;
  links: { label: string; href: string }[];
}

export const PATH = {
  eyebrow: "The path",
  title: "Four steps, each one small enough to finish.",
  lead: "No step asks you to memorise before you have built something. Each one is a place in VibePath, so you always know where to go next.",
  steps: [
    { n: 1, emoji: "✨", title: "Vibe code", kicker: "See what goes into an app", body: "Describe an app, watch it get built, read the code that appears. Change one thing and watch it rebuild. You are not trying to understand everything. You are getting a feel for the pieces.", links: [{ label: "Open the Builder", href: "/projects" }, { label: "Watch code get built in the Sandbox", href: "/sandbox" }] },
    { n: 2, emoji: "🧱", title: "Small projects in HTML, CSS and JavaScript", kicker: "Make the front end yours", body: "Build tiny things you can see: a profile card, a colour mixer, a counter. HTML is the structure, CSS is the look, JavaScript is what happens when you click. Read the cheat sheet first, then build.", links: [{ label: "HTML cheat sheet", href: "/cheatsheet/html" }, { label: "CSS cheat sheet", href: "/cheatsheet/css" }, { label: "JavaScript path", href: "/learn?lang=javascript" }, { label: "Make a game in Game Lab", href: "/play/lab" }] },
    { n: 3, emoji: "🐍", title: "Python and SQL", kicker: "The logic and the data", body: "Python is where you learn to think in steps: variables, loops, functions. SQL is how you ask a database questions. Together they are the back end of most apps, and the start of working with data and AI.", links: [{ label: "Python path", href: "/learn?lang=python" }, { label: "SQL path", href: "/learn?lang=sql" }, { label: "Practice what you learned", href: "/practice" }] },
    { n: 4, emoji: "🚀", title: "Your own projects", kicker: "Build what you care about", body: "Now ideas are cheap and you have the parts to build them. Make something for yourself, something for someone you know, and keep the ones you are proud of. When you want to go deeper, the AI Roadmap is the next climb.", links: [{ label: "Start a project", href: "/projects" }, { label: "See the AI Roadmap", href: "/roadmap" }] },
  ] as PathStep[],
};

export const WHY = {
  eyebrow: "Why it works",
  title: "Three ideas behind the path.",
  points: [
    { emoji: "👀", title: "Learn by seeing", body: "When you watch code appear as the app appears, the code stops being a wall of symbols. It becomes the cause of something you can see." },
    { emoji: "🔨", title: "Build before you memorise", body: "You meet a concept when you need it for something you are making. It sticks because it has a reason." },
    { emoji: "🌱", title: "Small wins add up", body: "Every step here ends with something that runs. A working counter on day one beats a perfect plan for a course you never start." },
  ],
};

export const START = {
  title: "Start here",
  body: "Step 1 is one sentence describing an app. You don't need to install anything, and you can't really break anything.",
  primary: { label: "Build my first app", href: "/projects" },
  secondary: { label: "Or just open the Sandbox", href: "/sandbox" },
};

export const CLOSING = {
  title: "A journey, not a shortcut.",
  body: [
    "Vibe coding can get you started quickly. It won't do the learning for you, and it isn't supposed to. The steps after it are how you end up understanding what you built, and being able to change it when something breaks.",
    "Go at your own pace. Come back to any step. Ask the tutor anything, as many times as you like.",
  ],
};
