// "See how it's built": replays code being added line by line, like the builder does. Pure, so it can be tested.
import { LANG_FILES, type FileKey, type Files, type SandboxLang } from "./types";

export const MAX_FRAMES = 160;

/**
 * Every state the code goes through while it is typed in: files are built in order (HTML, then CSS, then JavaScript),
 * one line at a time. Long programs add several lines per frame so a replay never takes more than MAX_FRAMES steps.
 * The last frame is always the complete code.
 */
export function replayFrames(lang: SandboxLang, files: Files): { files: Files; building: FileKey | null; line: number }[] {
  const keys = LANG_FILES[lang];
  const lines: Record<string, string[]> = {};
  let total = 0;
  for (const k of keys) { const l = (files[k] ?? "").replace(/\n$/, "").split("\n"); lines[k] = (files[k] ?? "") === "" ? [] : l; total += lines[k].length; }
  const step = Math.max(1, Math.ceil(total / MAX_FRAMES));
  const frames: { files: Files; building: FileKey | null; line: number }[] = [];
  const state: Files = Object.fromEntries(keys.map((k) => [k, ""])) as Files;
  let counter = 0;
  for (const k of keys) {
    for (let i = 0; i < lines[k].length; i++) {
      state[k] = lines[k].slice(0, i + 1).join("\n") + "\n";
      counter++;
      const last = i === lines[k].length - 1;
      if (counter % step === 0 || last) frames.push({ files: { ...state }, building: k, line: i + 1 });
    }
  }
  if (!frames.length) frames.push({ files: { ...state }, building: null, line: 0 });
  // the final frame is the learner's exact code (including a missing trailing newline)
  frames[frames.length - 1] = { files: { ...files }, building: frames[frames.length - 1].building, line: frames[frames.length - 1].line };
  return frames;
}

/** How long each frame shows, in milliseconds, for a speed of 1 (slow), 2 or 3 (fast). */
export const frameDelay = (speed: 1 | 2 | 3) => (speed === 1 ? 520 : speed === 2 ? 240 : 90);
