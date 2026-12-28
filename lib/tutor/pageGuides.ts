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
