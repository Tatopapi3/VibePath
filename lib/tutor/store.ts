import { create } from "zustand";
import { sectionFor, type SectionKey } from "./sections";

export interface TutorContext {
  kind: "build" | "lesson" | "learn" | "practice" | "play" | "journey" | "roadmap" | "cheatsheet" | "philosophy" | "sandbox" | "generic";
  title?: string;
  detail?: string;
}

/** One stop in a tutor-led walkthrough. */
export interface GuideStep {
  id: string;
  /** Short heading shown above the messages. */
  title?: string;
  /** What the tutor says at this stop (short, plain messages; shown one after another). */
  say: string[];
  /** CSS selector of the thing on the page the tutor is talking about: it is scrolled into view and highlighted. */
  selector?: string;
  /** Optional button inside the step (for example "Open the cheat sheet"). */
  cta?: { label: string; href: string };
  /** Context the free-chat tutor should use while this step is showing (otherwise the page context). */
  context?: { title?: string; detail?: string };
}

export interface Guide {
  id: string;
  title: string;
  steps: GuideStep[];
  /** Called every time a step becomes the current one (use it to scroll, open a tab, expand a section). */
  onStep?: (index: number, step: GuideStep) => void;
  onDone?: () => void;
}

interface TutorState {
  open: boolean;
  setOpen: (open: boolean) => void;
  context: TutorContext;
  /** Pages call this from an effect to tell the tutor what's on screen. */
  setContext: (context: TutorContext) => void;

  /** The walkthrough that is running right now, if any. */
  guide: Guide | null;
  stepIndex: number;
  /** The "walk me through this page" guide the current page offers. */
  pageGuide: Guide | null;
  setPageGuide: (g: Guide | null) => void;
  /** Pathname the running walkthrough was started on (a walkthrough belongs to one page). */
  guidePath: string | null;
  /** The section the tutor is currently in, and a counter that bumps whenever the section changes (the chat resets on it). */
  section: SectionKey;
  epoch: number;
  /** Called by TutorMount on every navigation: ends a walkthrough from another page and starts a fresh chat in a new section. */
  enterRoute: (pathname: string) => void;
  startGuide: (g: Guide, at?: number) => void;
  goStep: (i: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  endGuide: (completed?: boolean) => void;
  /** Open the tutor and send this message for the learner (for example "Explain this error"). */
  pendingAsk: string | null;
  askTutor: (text: string) => void;
  clearAsk: () => void;
}

export const useTutorStore = create<TutorState>((set, get) => ({
  open: false,
  setOpen: (open) => set({ open }),
  context: { kind: "generic" },
  setContext: (context) => set({ context }),

  guide: null,
  stepIndex: 0,
  pageGuide: null,
  setPageGuide: (pageGuide) => set({ pageGuide }),
  guidePath: null,
  section: "home",
  epoch: 0,
  enterRoute: (pathname) => {
    const { guide, guidePath, section, epoch } = get();
    const next = sectionFor(pathname).key;
    const patch: Partial<TutorState> = {};
    // A walkthrough that started on this very page (the cheat-sheet walkthrough opens right after arriving) stays; any other ends.
    if (guide && guidePath !== pathname) { patch.guide = null; patch.stepIndex = 0; patch.guidePath = null; patch.open = false; }
    if (next !== section) { patch.section = next; patch.epoch = epoch + 1; }
    if (Object.keys(patch).length) set(patch);
  },
  startGuide: (guide, at = 0) => {
    const i = Math.max(0, Math.min(at, guide.steps.length - 1));
    set({ guide, stepIndex: i, open: true, guidePath: typeof window !== "undefined" ? window.location.pathname : null });
    guide.onStep?.(i, guide.steps[i]);
  },
  goStep: (i) => {
    const { guide } = get();
    if (!guide) return;
    const n = Math.max(0, Math.min(i, guide.steps.length - 1));
    set({ stepIndex: n });
    guide.onStep?.(n, guide.steps[n]);
  },
  nextStep: () => {
    const { guide, stepIndex, goStep, endGuide } = get();
    if (!guide) return;
    if (stepIndex >= guide.steps.length - 1) endGuide(true);
    else goStep(stepIndex + 1);
  },
  prevStep: () => get().goStep(get().stepIndex - 1),
  pendingAsk: null,
  askTutor: (text) => set({ pendingAsk: text, open: true }),
  clearAsk: () => set({ pendingAsk: null }),
  endGuide: (completed = false) => {
    const { guide } = get();
    set({ guide: null, stepIndex: 0, guidePath: null });
    if (completed) guide?.onDone?.();
  },
}));
