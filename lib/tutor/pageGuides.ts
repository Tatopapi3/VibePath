// Tutor walkthroughs for the main pages. Each one answers "what is this page and what do I do here?" in plain words.
// Selectors point at data-guide / data-tour attributes on the page, and the spotlight skips a step's highlight if
// the element is not on screen (so a step never gets stuck).
import type { Guide } from "./store";

export const BUILD_START_GUIDE: Guide = {
  id: "build-start",
  title: "How the builder works",
  steps: [
    { id: "welcome", title: "Describe it, and Claude builds it", say: ["This is the App Builder. You tell it what you want in plain words, and a few seconds later you have a working app to click around in.", "You do not need to know how to code. Afterwards I can show you how it works, line by line, if you want to learn."], selector: '[data-tour="build-modes"]' },
    { id: "modes", title: "Two ways to start", say: ["Just describe it: type what you want, like \"a to-do list with a dark mode\". Good for your first try.", "Build a PRD first: three short questions that help you think through what you are making before it builds. Better when you have a bigger idea."], selector: '[data-tour="build-modes"]' },
    { id: "examples", title: "Not sure what to build?", say: ["Pick one of these examples and change it afterwards. Seeing what is possible is the fastest way to get ideas."], selector: '[data-tour="examples"]' },
    { id: "after", title: "After it is built", say: ["Your app appears right here with a Preview tab and a Code tab. Click around the preview like a real app. Then you can ask for changes, open the code, or turn what you built into a lesson plan made from your own app."] },
  ],
};

export const BUILD_DONE_GUIDE: Guide = {
  id: "build-done",
  title: "Your app is ready: what now?",
  steps: [
    { id: "preview", title: "Try your app", say: ["This is your app, running for real. Click every button, type in every box, and try to break it. Finding what is missing is the first step to making it better."], selector: '[data-guide="build-preview"]' },
    { id: "tabs", title: "Preview and Code", say: ["Preview is the app. Code is exactly what was written. You can copy it and use it anywhere. If the code looks like a foreign language right now, that is normal, and it is what the curriculum is for."], selector: '[data-guide="build-tabs"]' },
    { id: "next", title: "Three good next steps", say: ["Keep improving it: ask for a change and I rebuild it from your current version.", "Go to the curriculum for a structured path, starting with the cheat sheet for your language.", "Or build a personal curriculum: lessons and quizzes made from your own app, so everything you learn is something you can see on screen."], selector: '[data-guide="build-next"]' },
    { id: "tutor", title: "Ask me about any line", say: ["I can see your app's code. Ask me things like \"how does the save button work?\" or \"how do I make this blue?\" and I will answer using your actual code."], selector: '[data-tour="tutor"]' },
  ],
};

export const PRACTICE_GUIDE: Guide = {
  id: "practice",
  title: "How Practice works",
  steps: [
    { id: "what", title: "Practice makes it stick", say: ["This is where you drill what you have learned. Nothing here is graded for a mark: it is for building speed and confidence.", "If you have not read the cheat sheet for your language yet, do that first. It makes practice much easier."], cta: { label: "Open the cheat sheets", href: "/cheatsheet" } },
    { id: "drill", title: "Quiz Drill", say: ["Ten random questions from the lessons you can unlock, with instant feedback. Great for a quick five minutes. Wrong answers show the explanation straight away."], selector: '[data-guide="practice-drill"]' },
    { id: "play", title: "Code Playground", say: ["Pick a coding challenge, write your solution, and run it for real. It checks your code against test cases, including tricky ones, and tells you which test failed so you can fix it."], selector: '[data-guide="practice-play"]' },
    { id: "sandbox", title: "Sandbox", say: ["The Sandbox is a free workspace with no questions and no score. Run a tiny web page, Python or SQL project, change it, and break it on purpose to see what errors look like."], selector: '[data-guide="practice-sandbox"]' },
  ],
};

export const JOURNEY_GUIDE: Guide = {
  id: "journey",
  title: "How the Journey works",
  steps: [
    { id: "what", title: "Your whole path in one list", say: ["The Journey is every lesson in order, so you can see how far you have come and what is next.", "Completed lessons are ticked. The next one is highlighted. Click any lesson to open it."], selector: "main" },
    { id: "cheat", title: "Cheat sheet first", say: ["Open any language and the first row is its cheat sheet. Read it before the lessons: it is a short map of the code you will use, and I walk you through it."], selector: '[data-testid="journey-cheat"]' },
    { id: "next", title: "Not sure where to go?", say: ["Follow the highlighted lesson, or ask me \"what should I do next?\" and I will look at your progress and suggest one."] },
  ],
};

export const PLAY_GUIDE: Guide = {
  id: "play",
  title: "How Code Quest works",
  steps: [
    { id: "welcome", title: "Learn to code by playing", say: ["Code Quest teaches real Python or JavaScript through a game. You write the code, and the code decides what happens on screen.", "Start at the top. Each part is a little harder than the last, and it unlocks as you go."], selector: '[data-guide="play-start"]' },
    { id: "cheat", title: "Cheat sheet first", say: ["Before the chests, read the cheat sheet for the language you picked. Every chest also opens it at the part it needs, so nothing is a surprise."], selector: '[data-guide="play-cheat"]' },
    { id: "stats", title: "Pick your language and see your score", say: ["Choose Python or JavaScript at the top-left. The same levels exist in both, so you can switch any time. The numbers show your streak, stars, chests opened and XP."], selector: '[data-guide="play-stats"]' },
    { id: "chests", title: "Treasure chests: learn first", say: ["Each chest teaches one idea: a short lesson, a small coding task, then a quiz. They are in order, and some game levels are locked until you open the chest that teaches what they use.", "Already comfortable with code? Use the Already coding? Unlock everything link."], selector: 'section[aria-label="Treasure room"]' },
    { id: "duel", title: "Duel Arena", say: ["Here you write the brain of a ninja called Kai. Your code decides each move in a fight. It is a fun way to learn if/else, loops, functions and more, one level at a time."], selector: 'section[aria-label="Duel Arena"]' },
    { id: "forge", title: "Game Forge", say: ["Build a real game one piece at a time: scoring, collisions, speed, lives. When your functions pass, the game runs on your code."], selector: 'section[aria-label="Game Forge"]' },
    { id: "workshop", title: "Workshop", say: ["Real-world tasks: tip calculators, cleaning emails, checking forms, finding low stock. The kind of small programs people write at work."], selector: 'section[aria-label="Workshop"]' },
    { id: "lab", title: "Game Lab", say: ["When you want to build instead of solve puzzles, open Game Lab: real games you can change, with sliders, sound, and a share link for your remix."], selector: 'a[href="/play/lab"]' },
  ],
};

export const QUEST_GUIDE: Guide = {
  id: "quest-level",
  title: "How a level works",
  steps: [
    { id: "left", title: "Story and lesson on the left", say: ["Read the story, then the lesson. Each lesson is a few short steps, and the last one has a Try it card: a small experiment to run before you solve the level."], selector: '[data-guide="split-left"]' },
    { id: "right", title: "Game and code on the right", say: ["Your code goes in the editor. Press Run or Fight to see the result play out. If something goes wrong, the red message says which line to look at."], selector: '[data-guide="split-right"]' },
    { id: "stars", title: "Stars and hints", say: ["You earn up to three stars: one for finishing, and more for doing it well. The Hint button is there when you are stuck, and after a few tries you can peek at a solution. Nobody is keeping score against you."] },
  ],
};

export const CHEST_GUIDE: Guide = {
  id: "treasure-chest",
  title: "How a treasure chest works",
  steps: [
    { id: "steps", title: "Five short steps", say: ["Open the chest, look at the cheat sheet, read the short lesson, prove it with a little code, then pass the quiz. The bar at the top shows where you are.", "In the quiz you may miss one question and still open the last lock."], selector: 'ol[aria-label="Chest progress"]' },
    { id: "cheat", title: "Need a reminder?", say: ["Every language has a cheat sheet with the commands in one place. It is in the Cheat sheets page, and I can walk you through it."], cta: { label: "Open the cheat sheets", href: "/cheatsheet" } },
  ],
};

export const LAB_GUIDE: Guide = {
  id: "game-lab",
  title: "How Game Lab works",
  steps: [
    { id: "welcome", title: "Real games you can change", say: ["Game Lab is a small game engine with the same tools in Python and JavaScript. Pick a game, change it, and watch what happens. Breaking things on purpose is the best way to learn."], selector: '[aria-label="Pick a game"]' },
    { id: "editor", title: "The code", say: ["This is the whole game. It saves itself as you type, and with live reload on, the game restarts a moment after you stop typing. Press Cmd or Ctrl + Enter to run it right away."], selector: '[data-guide="split-left"]' },
    { id: "game", title: "The game", say: ["Click the game first, then use the keyboard (or the on-screen pad on a phone). If your code has a mistake, the error appears below the screen with the line number."], selector: '[role="application"]' },
    { id: "sliders", title: "Sliders", say: ["Numbers marked with the slider comment become sliders. Drag one and the game restarts with the new value, so you can feel what each number does without typing."], selector: '[data-guide="lab-sliders"]' },
    { id: "break", title: "Break it", say: ["Below the game is a second sandbox with a scratch copy of your game. Press Break it on an experiment to make a mistake on purpose, then read what the error means in plain words.", "Reset to working version and Restore last working are always there, so you can never lose your game. The recommendations list gives you ideas for what to try next."], selector: '[data-guide="lab-break"]' },
    { id: "missions", title: "Missions and docs", say: ["Missions are small challenges from easy to hard. Some tick themselves when you reach the goal in the game. The Docs tab lists everything you can call, with a search box."], selector: '[data-guide="lab-side"]' },
  ],
};

export const ROADMAP_INDEX_GUIDE: Guide = {
  id: "roadmap-index",
  title: "How the AI Roadmap works",
  steps: [
    { id: "poster", title: "The big picture", say: ["This poster is the shape of modern AI work: you start by prompting a model, add your own data with RAG, let it use tools as an agent, connect it to the world with MCP, measure it with evaluation, and finally orchestrate it all."], selector: '[data-guide="roadmap-hero"]' },
    { id: "journey", title: "Your journey in 20 steps", say: ["Here is a student climbing from Python up to production AI. Every step is a technology, and it opens the lesson, lab or cheat sheet for it. Steps you have finished get a tick, and the student stands on the next one."], selector: '[data-guide="roadmap-journey"]' },
    { id: "what", title: "A path, not a pile of videos", say: ["Each roadmap below is a week-by-week plan with one focused task a day and a checkpoint at the end of each phase. Pick the one that matches the job you want."], selector: '[data-guide="roadmap-cards"]' },
    { id: "nn", title: "Neural networks, up close", say: ["Want to see how the models actually work? These six labs let you train a real tiny network in your browser: feedforward, convolutional, recurrent, autoencoder, GAN and transformer."], selector: '[data-guide="roadmap-nn"]', cta: { label: "Open the neural network labs", href: "/roadmap/neural-networks" } },
    { id: "more", title: "More coming", say: ["The AI Engineer roadmap is ready now. The AI Product Engineer roadmap is on its way."] },
  ],
};

export const NN_OVERVIEW_GUIDE: Guide = {
  id: "nn-overview",
  title: "How the neural network labs work",
  steps: [
    { id: "panels", title: "Six families of network", say: ["Almost every AI system is built from a few kinds of network. Each card shows one and what it is good at: tables, images, sequences, compressing, creating, and language."], selector: '[data-guide="nn-panels"]' },
    { id: "labs", title: "Open any lab", say: ["Each card opens a lab where a real, tiny network runs live in your browser. You can train it, change it and break it. Start with the feedforward network, then pick whichever sounds most interesting.", "Every lab ends with the key code in Python and a three-question check. Pass it and the card gets a tick."] },
  ],
};

export const NN_LAB_GUIDE: Guide = {
  id: "nn-lab",
  title: "How a neural network lab works",
  steps: [
    { id: "lab", title: "Play with it", say: ["This is a real network running live. Press Train and watch the numbers move, then change something: the data, the size, the speed. Each lab lists a few things worth trying right below it."], selector: '[data-guide="nn-lab"]' },
    { id: "code", title: "The same idea in Python", say: ["Under the lab is the key idea in plain numpy. It runs exactly as written, so you can paste it into the Python sandbox and change it."], selector: '[data-guide="nn-code"]' },
    { id: "quiz", title: "Prove it", say: ["Three multiple-choice questions check that the idea stuck. Every answer needs to be right to earn the tick, and each wrong answer tells you why. The honest notes at the bottom say exactly what the lab simplifies."], selector: '[data-guide="nn-quiz"]' },
  ],
};

export const ROADMAP_TRACK_GUIDE: Guide = {
  id: "roadmap-track",
  title: "How this AI Roadmap track works",
  steps: [
    { id: "progress", title: "Your progress", say: ["This bar tracks the lessons you have finished. The big button always jumps to your next lesson, so you never have to wonder where you stopped."], selector: '[data-guide="roadmap-progress"]' },
    { id: "phases", title: "Phases", say: ["The coloured chips jump to each phase of the journey, from foundations to getting hired."], selector: '[aria-label="Jump to a phase"]' },
    { id: "grid", title: "Weeks and days", say: ["Each row is a week, with one card per day. Pink cards are checkpoints: a small project that proves you can use what you learned. Greyed days are rest days, and they matter."], selector: '[data-guide="roadmap-grid"]' },
  ],
};

export const ROADMAP_DAY_GUIDE: Guide = {
  id: "roadmap-day",
  title: "How an AI Roadmap day works",
  steps: [
    { id: "lesson", title: "Today's lesson", say: ["Start with the task at the top, then read the lesson. It is written to be done in an hour or two, not rushed."], selector: '[data-guide="roadmap-lesson"]' },
    { id: "resources", title: "Resources and the interview tip", say: ["The links go deeper if you want more. The interview tip is how to explain this topic out loud, which is what interviewers actually ask."], selector: '[aria-label="Resources"]' },
    { id: "done", title: "Mark it done", say: ["When you have finished the task, mark the lesson done and move on to the next one. I can quiz you like an interviewer first if you want to check yourself."], selector: '[data-guide="roadmap-done"]' },
  ],
};

export const CHEATSHEET_INDEX_GUIDE: Guide = {
  id: "cheatsheet-index",
  title: "How cheat sheets work",
  steps: [
    { id: "what", title: "A map before the journey", say: ["A cheat sheet is a short list of the code you will use most, with what each line does. Read the one for your language before you start the lessons.", "You do not memorise it. You look things up in it, like a dictionary."] },
    { id: "pick", title: "Pick a language", say: ["Press a card to open its sheet, then Walk me through it, and I will explain every section: how to read it, the mistake to avoid, and something to try."], selector: '[data-guide="sheet-cards"]' },
  ],
};

export const PROJECTS_GUIDE: Guide = {
  id: "projects",
  title: "How the Builder home works",
  steps: [
    { id: "prompt", title: "Say what you want to build", say: ["Describe the app in your own words and press the arrow. Pick Plan first if you would like three short questions before we build.", "You can improve it as many times as you like once it is on screen."], selector: '[data-guide="projects-prompt"]' },
    { id: "tabs", title: "Your projects and ideas", say: ["My projects holds every app you saved, Recently viewed shows what you opened last, and Templates are ready-made ideas that start a build with one click.", "The search box looks through all of them."], selector: '[data-guide="projects-tabs"]' },
    { id: "card", title: "A project card", say: ["The preview is your app, running. Open continues in the builder from your newest version, and every older version is kept in its history.", "Use the menu to rename, copy, share or delete. Deleted projects can be undone for a short while."], selector: '[data-guide="projects-card"]' },
    { id: "limit", title: "How many projects", say: ["The free plan keeps up to 3 projects. This meter shows how many you have used.", "At the limit you can delete one you no longer need, and your new app is never lost while you decide."], selector: '[data-guide="projects-usage"]' },
  ],
};

export const PROVE_IT_GUIDE: Guide = {
  id: "prove-it",
  title: "How Prove it works",
  steps: [
    { id: "what", title: "Show you can use it", say: ["After every lesson you prove you can use what it taught. It is not a trap: it is how the idea sticks.", "First a few multiple-choice questions, then a couple of small coding questions with real tests."], selector: '[data-testid="prove-it"]' },
    { id: "mc", title: "Questions first", say: ["Answer each one, and read the explanation even when you are right. You can miss one and still move on, and the answers change order if you try again."] },
    { id: "code", title: "Then code", say: ["The coding questions run in the same sandbox as everywhere else. Press Check to run the tests, use Hints when you are stuck, and peek at a solution only as a last step (it lowers your stars).", "Every question is checked against a known-good solution before you see it."] },
    { id: "skip", title: "Never stuck", say: ["You can re-read the lesson or skip for now. Skipping just means the lesson is not marked as proven yet, and you can come back any time."], selector: '[data-testid="prove-skip"]' },
  ],
};

export const PHILOSOPHY_GUIDE: Guide = {
  id: "philosophy",
  title: "Juan's Philosophy: how to read this page",
  steps: [
    { id: "what", title: "A path for people new to tech", say: ["This page is Juan's idea of how to break into technology if you have no technical background and have never programmed. It starts with how he began, and ends with steps you can follow right here.", "You don't need to read it all at once. Come back to any part."], selector: '[data-guide="philosophy-hero"]' },
    { id: "parts", title: "The parts of an app", say: ["Almost every app is made of the same few pieces: the front end you see, an API that carries requests, the back end that does the work, a database that remembers, and hosting that keeps it online.", "Tap a part to see what it is. You will spot all of them in the code the Builder writes."], selector: '[data-guide="philosophy-parts"]' },
    { id: "path", title: "Four steps", say: ["Step 1 is vibe coding: describe an app and watch the code appear. Step 2 is small projects in HTML, CSS and JavaScript. Step 3 is Python and SQL. Step 4 is building your own.", "Each step links to the place in VibePath where you do it."], selector: '[data-guide="philosophy-path"]' },
    { id: "start", title: "Start small", say: ["If you are brand new, press Build my first app and type one sentence. Or open the Sandbox to run and change your first few lines of code.", "Ask me anything at any point. There are no silly questions."], selector: '[data-guide="philosophy-start"]', cta: { label: "Open the Sandbox", href: "/sandbox" } },
  ],
};

export const SANDBOX_GUIDE: Guide = {
  id: "sandbox",
  title: "How the Sandbox works",
  steps: [
    { id: "what", title: "A free place to try things", say: ["The Sandbox is a workspace where you can write and run code with nothing to install. It is for playing: you cannot break anything, and breaking things on purpose is a good way to learn.", "There are three tabs: a web page (HTML, CSS and JavaScript), Python, and SQL."], selector: '[data-guide="sandbox-tabs"]' },
    { id: "starter", title: "Start from a tiny project", say: ["Pick a starter to load a small working project. Each one has things to try and ways to break it.", "Or clear it and write your own from scratch."], selector: '[data-guide="sandbox-starters"]' },
    { id: "run", title: "Write, run, read", say: ["Change the code, then press Run (or Ctrl or Cmd plus Enter). Web pages update live as you type. Python and SQL show their output underneath.", "When something goes wrong, read the message: it says what and where. I will explain it in plain words."], selector: '[data-guide="sandbox-editor"]' },
    { id: "break", title: "Break it on purpose", say: ["Press one of the break-it buttons to make a single mistake, then run it. You will see what the error looks like, and you can press Undo to fix it.", "Some mistakes show an error and some are silent and just give a wrong answer. Learning the difference is a big part of coding."], selector: '[data-guide="sandbox-break"]' },
    { id: "replay", title: "See how it's built", say: ["See how it's built replays the code being added one line at a time, like the Builder does. Watch how the page takes shape as each line arrives.", "You can slow it down, pause it, or jump to the end."], selector: '[data-guide="sandbox-replay"]' },
    { id: "save", title: "Keep what you make", say: ["Save gives your scratchpad a name, and it is kept in this browser (up to 20). Share copies a link that holds your code, so anyone can open it.", "Your work is also saved automatically as you type."], selector: '[data-guide="sandbox-pads"]' },
  ],
};
