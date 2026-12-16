export type DayStatus = "content" | "checkpoint" | "rest";

export interface Resource {
  label: string;
  url: string;
}

export interface RoadmapDay {
  day: number;
  status: DayStatus;
  title: string;
  /** Short task prompt shown on the card. */
  description?: string;
  /** Full lesson, markdown. */
  content?: string;
  resources?: Resource[];
  interviewTip?: string;
}

export interface RoadmapWeek {
  week: number;
  phase: string;
  theme: string;
  goal: string;
  days: RoadmapDay[];
}

export type TrackStatus = "live" | "coming-soon";

export interface RoadmapTrack {
  id: string;
  title: string;
  /** Short name for chips and breadcrumbs. */
  short: string;
  emoji: string;
  status: TrackStatus;
  blurb: string;
  audience: string;
  outcomes: string[];
  weeks: RoadmapWeek[];
}
