// The list of things that follow a learner to their account. `key` is the row key in public.user_state.
import { MAX_RECORDS, parseRecords } from "@/lib/appcurriculum/storage";
import {
  EMPTY_CHEATS, EMPTY_PLAY, mergeApps, mergeCheats, mergeGuideSeen, mergePlay, mergeRoadmap,
  sanitizeApps, sanitizeCheats, sanitizeGuideSeen, sanitizePlay, sanitizeRoadmap,
  type AppsDoc, type CheatsDoc, type GuideSeenDoc, type PlayDoc, type RoadmapDoc,
} from "./merge";

/** Minimal localStorage surface so the engine can be tested without a browser. */
export interface LocalIO { get(key: string): string | null; set(key: string, value: string): void; keys(): string[] }

export interface SyncSpec<T = unknown> {
  key: string;
  label: string;
  read(io: LocalIO): T;
  write(io: LocalIO, v: T): void;
  sanitize(raw: unknown): T;
  merge(a: T, b: T): T;
  /** Number shown in the "import from this device" step (0 = nothing worth importing). */
  count(v: T): number;
  empty: T;
}

const parseJson = (s: string | null): unknown => { if (!s) return null; try { return JSON.parse(s); } catch { return null; } };

export const PLAY_KEY = "vp-play-v1";
export const CHEATS_KEY = "vp-cheats-v1";
export const ROADMAP_KEY = "vp-roadmap-v1";
export const APPS_KEY = "vp-app-curricula-v1";
export const GUIDE_SEEN_PREFIX = "vp-guide-seen:";

const play: SyncSpec<PlayDoc> = {
  key: "play", label: "Code Quest levels", empty: EMPTY_PLAY,
  read: (io) => sanitizePlay(parseJson(io.get(PLAY_KEY))),
  write: (io, v) => io.set(PLAY_KEY, JSON.stringify(v)),
  sanitize: sanitizePlay, merge: mergePlay,
  count: (v) => Object.keys(v.stars).length + Object.keys(v.chests).length + v.labDone.length,
};

const cheats: SyncSpec<CheatsDoc> = {
  key: "cheats", label: "cheat sheets explored", empty: EMPTY_CHEATS,
  read: (io) => sanitizeCheats(parseJson(io.get(CHEATS_KEY))),
  write: (io, v) => io.set(CHEATS_KEY, JSON.stringify(v)),
  sanitize: sanitizeCheats, merge: mergeCheats,
  count: (v) => Object.keys(v.seen).filter((k) => v.seen[k].length > 0).length,
};

const roadmap: SyncSpec<RoadmapDoc> = {
  key: "roadmap", label: "roadmap steps ticked", empty: { done: [] },
  read: (io) => sanitizeRoadmap(parseJson(io.get(ROADMAP_KEY))),
  write: (io, v) => io.set(ROADMAP_KEY, JSON.stringify(v)),
  sanitize: sanitizeRoadmap, merge: mergeRoadmap,
  count: (v) => v.done.length,
};

const apps: SyncSpec<AppsDoc> = {
  key: "apps", label: "apps you built", empty: { records: [] },
  read: (io) => ({ records: parseRecords(io.get(APPS_KEY)) }),
  write: (io, v) => io.set(APPS_KEY, JSON.stringify(v.records.slice(0, MAX_RECORDS))),
  sanitize: sanitizeApps, merge: mergeApps,
  count: (v) => v.records.length,
};

const guideSeen: SyncSpec<GuideSeenDoc> = {
  key: "guides", label: "walkthroughs seen", empty: { seen: {} },
  read: (io) => {
    const seen: Record<string, number> = {};
    for (const k of io.keys()) if (k.startsWith(GUIDE_SEEN_PREFIX)) { const n = Number(io.get(k)); if (Number.isFinite(n) && n > 0) seen[k.slice(GUIDE_SEEN_PREFIX.length)] = Math.min(99, Math.floor(n)); }
    return { seen };
  },
  write: (io, v) => { for (const [id, n] of Object.entries(v.seen)) io.set(GUIDE_SEEN_PREFIX + id, String(n)); },
  sanitize: sanitizeGuideSeen, merge: mergeGuideSeen,
  count: () => 0, // not worth a line in the import summary
};

export const SPECS: SyncSpec<any>[] = [play, cheats, roadmap, apps, guideSeen]; // eslint-disable-line @typescript-eslint/no-explicit-any
