import { create } from "zustand";

export interface TutorContext {
  kind: "build" | "lesson" | "learn" | "practice" | "play" | "journey" | "roadmap" | "cheatsheet" | "generic";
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
  startGuide: (g: Guide, at?: number) => void;
  goStep: (i: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  endGuide: (completed?: boolean) => void;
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
  startGuide: (guide, at = 0) => {
    const i = Math.max(0, Math.min(at, guide.steps.length - 1));
    set({ guide, stepIndex: i, open: true });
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
  endGuide: (completed = false) => {
    const { guide } = get();
    set({ guide: null, stepIndex: 0 });
    if (completed) guide?.onDone?.();
  },
}));
