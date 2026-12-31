// The 20-step "journey" staircase on the AI Roadmap page: the technologies an AI engineer climbs through, in order.
// Each step opens the closest thing VibePath has (a roadmap day, a neural-network lab, a cheat sheet or a curriculum path).
// `days` and `labs` say what has to be finished for the step to be ticked; steps with neither are never ticked on their own
// (the student simply stands above the furthest step that is).
import type { NnId } from "@/lib/nn/content";
import { progressKey } from "./tracks";

export interface JourneyStep {
  n: number;
  title: string;
  /** Short label for the stair itself. */
  short: string;
  blurb: string;
  href: string;
  kind: "cheatsheet" | "learn" | "roadmap" | "lab";
  /** Roadmap days (week, day) of the AI Engineer track that must be done. */
  days?: [number, number][];
  /** Neural-network labs that must be proved. */
  labs?: NnId[];
}

export const JOURNEY: JourneyStep[] = [
  { n: 1, title: "Python Fundamentals", short: "Python Fundamentals", blurb: "Variables, loops, functions: the language almost all AI work is written in.", href: "/cheatsheet/python", kind: "cheatsheet", days: [[1, 3]] },
  { n: 2, title: "Data Structures & Algorithms", short: "Data Structures & Algos", blurb: "Lists, dictionaries, sets and the habits for picking the right one.", href: "/learn?lang=python", kind: "learn" },
  { n: 3, title: "Statistics & Mathematics", short: "Statistics & Math", blurb: "Just enough maths to read a model: vectors, probability and slopes.", href: "/roadmap/ai-engineer/10/2", kind: "roadmap", days: [[10, 2]] },
  { n: 4, title: "Data Analysis (NumPy, Pandas)", short: "NumPy & Pandas", blurb: "Arrays and tables: how real data is loaded, sliced and summarised.", href: "/learn?lang=python", kind: "learn" },
  { n: 5, title: "Data Visualization", short: "Data Visualization", blurb: "Charts that show you what the numbers are really doing.", href: "/learn?lang=python", kind: "learn" },
  { n: 6, title: "SQL & Databases", short: "SQL & Databases", blurb: "Ask a database questions, and store what your app learns.", href: "/cheatsheet/sql", kind: "cheatsheet" },
  { n: 7, title: "Data Cleaning & Preprocessing", short: "Data Cleaning", blurb: "Missing values, typos and odd formats: most of the job is here.", href: "/learn?lang=python", kind: "learn" },
  { n: 8, title: "Machine Learning Fundamentals", short: "ML Fundamentals", blurb: "Training, testing, overfitting: how a model learns from examples.", href: "/roadmap/ai-engineer/10/1", kind: "roadmap", days: [[10, 1]] },
  { n: 9, title: "Classical ML Algorithms", short: "Classical ML", blurb: "Linear models, trees and nearest neighbours: still the right tool surprisingly often.", href: "/roadmap/ai-engineer#mldl-foundations", kind: "roadmap" },
  { n: 10, title: "Deep Learning Basics", short: "Deep Learning Basics", blurb: "Layers of neurons that learn their own features. Train one live.", href: "/roadmap/neural-networks/feedforward", kind: "lab", labs: ["feedforward"] },
  { n: 11, title: "PyTorch / TensorFlow", short: "PyTorch / TensorFlow", blurb: "Frameworks do the backpropagation for you. First see it by hand in numpy.", href: "/roadmap/neural-networks/feedforward#under-the-hood", kind: "lab" },
  { n: 12, title: "Computer Vision", short: "Computer Vision", blurb: "How convolutions turn pixels into edges, shapes and objects.", href: "/roadmap/neural-networks/convolutional", kind: "lab", labs: ["convolutional"] },
  { n: 13, title: "NLP & Sequences", short: "NLP & Sequences", blurb: "Reading text one step at a time, with a memory.", href: "/roadmap/neural-networks/recurrent", kind: "lab", labs: ["recurrent"] },
  { n: 14, title: "Autoencoders & GANs", short: "Autoencoders & GANs", blurb: "Compressing and creating: the roots of generative AI.", href: "/roadmap/neural-networks/gan", kind: "lab", labs: ["autoencoder", "gan"] },
  { n: 15, title: "Transformers & Hugging Face", short: "Transformers & HF", blurb: "Attention: how every word looks at every other word.", href: "/roadmap/neural-networks/transformer", kind: "lab", labs: ["transformer"], days: [[10, 4]] },
  { n: 16, title: "Large Language Models", short: "LLMs", blurb: "Prompting and calling a model from your own code.", href: "/roadmap/ai-engineer/1/5", kind: "roadmap", days: [[1, 5]] },
  { n: 17, title: "RAG (Retrieval-Augmented Generation)", short: "RAG", blurb: "Give the model your own data by searching it first.", href: "/roadmap/ai-engineer/4/1", kind: "roadmap", days: [[4, 1]] },
  { n: 18, title: "AI Agents & Tool Calling", short: "Agents & Tool Calling", blurb: "Let the model decide which tool to call, in a loop.", href: "/roadmap/ai-engineer/5/1", kind: "roadmap", days: [[5, 1]] },
  { n: 19, title: "MLOps & Deployment", short: "MLOps & Deployment", blurb: "Evaluate, monitor and ship without breaking things.", href: "/roadmap/ai-engineer/8/5", kind: "roadmap", days: [[8, 5]] },
  { n: 20, title: "Production AI Systems", short: "Production AI Systems", blurb: "Your own signal project, live and used by other people.", href: "/roadmap/ai-engineer/12/5", kind: "roadmap", days: [[12, 5]] },
];

export const KIND_LABEL: Record<JourneyStep["kind"], string> = { cheatsheet: "Cheat sheet", learn: "Curriculum", roadmap: "AI Roadmap lesson", lab: "Interactive lab" };

/** Is this step ticked, given the finished roadmap days and passed labs? Steps that track nothing are never ticked. */
export function isStepDone(step: JourneyStep, doneDays: Set<string>, passedLabs: Set<string>): boolean {
  const days = step.days ?? [], labs = step.labs ?? [];
  if (!days.length && !labs.length) return false;
  return days.every(([w, d]) => doneDays.has(progressKey("ai-engineer", w, d))) && labs.every((l) => passedLabs.has(l));
}

/** Where the student stands: just above the furthest ticked step (the bottom step if none). */
export function currentStep(done: boolean[]): number {
  let last = -1;
  done.forEach((d, i) => { if (d) last = i; });
  return Math.min(JOURNEY.length - 1, last + 1);
}
