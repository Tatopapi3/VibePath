"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AppVersion } from "@/lib/builder/versions";
import { deriveTitle, versionsToBuilder } from "./logic";
import { saveVersionOnTop } from "./saveOnTop";
import { ProjectError, type Project, type ProjectRepo } from "./types";

export type SaveStatus = "idle" | "saving" | "saved" | "offline" | "error" | "limit";

const AUTOSAVE_KEY = "vp-autosave-v1";
const versionNo = (label: string) => Number(label.replace(/^v/, "")) || 0;

interface Opts {
  /** null in the demo and while loading: the hook then does nothing at all */
  repo: ProjectRepo | null;
  /** the builder's current app and history */
  versions: AppVersion[];
  prompt: string;
  /** false while generating, for a shared (read-only) app, or before there is an app */
  active: boolean;
  /** the project's history was rebuilt after a conflict with another device: replace the builder's copy */
  onReplace: (versions: AppVersion[], current: number) => void;
}

/**
 * Keeps the app being built in My Projects. Every new version in the builder is saved on top of the project's history, so what you
 * see in the builder's History is what you get on any device. Failures never block the builder: the app stays on screen and the
 * unsaved versions are retried when the connection returns or on the next change.
 */
export function useBuilderProject({ repo, versions, prompt, active, onReplace }: Opts) {
  const [projectId, setProjectId] = useState<string | null>(null);
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [autosave, setAutosaveState] = useState(true);
  const saved = useRef(0);                  // highest version number known to be in the project
  const idRef = useRef<string | null>(null);
  const chain = useRef<Promise<void>>(Promise.resolve());
  const [savedNo, setSavedNo] = useState(0);  // the same number as `saved`, for rendering
  const latest = useRef({ versions, prompt, repo, onReplace });
  useEffect(() => { latest.current = { versions, prompt, repo, onReplace }; });
  const mark = useCallback((n: number) => { saved.current = n; setSavedNo(n); }, []);
  const generation = useRef(0);             // bumped by reset() so a late save can't write into the next app

  useEffect(() => { try { setAutosaveState(localStorage.getItem(AUTOSAVE_KEY) !== "0"); } catch { /* default on */ } }, []);
  const setAutosave = useCallback((on: boolean) => { setAutosaveState(on); try { localStorage.setItem(AUTOSAVE_KEY, on ? "1" : "0"); } catch { /* ignore */ } }, []);

  const fail = useCallback((e: unknown) => {
    const err = e instanceof ProjectError ? e : new ProjectError("unknown", e instanceof Error ? e.message : "Couldn't save.");
    setStatus(err.code === "offline" ? "offline" : err.code === "limit" ? "limit" : "error");
    setMessage(err.message);
  }, []);

  const run = useCallback(async () => {
    const gen = generation.current;
    const { repo: r, versions: vs, prompt: pr } = latest.current;
    if (!r || vs.length === 0) return;
    const pending = vs.filter((v) => versionNo(v.label) > saved.current);
    if (pending.length === 0 && idRef.current) { setStatus("saved"); return; }
    setStatus("saving"); setMessage(null);
    try {
      let id = idRef.current;
      let rest = pending;
      let base = saved.current;
      if (!id) {
        const first = vs[0];
        const made = await r.create({ title: deriveTitle(pr, first.code), prompt: pr, code: first.code, note: first.note });
        if (gen !== generation.current) return;
        id = made.id; idRef.current = id; setProjectId(id);
        mark(versionNo(first.label));
        base = made.currentVersion;
        rest = vs.slice(1);
      }
      let current: Project | null = null;
      let conflicted = false;
      for (const v of rest) {
        // If another device saved meanwhile, this version goes on top of theirs instead of overwriting anything.
        const out = await saveVersionOnTop(r, id, v.code, v.note, base);
        current = out.project;
        conflicted = conflicted || out.conflicted;
        base = current.currentVersion;
        mark(current.currentVersion);
      }
      // The server's history is the truth after a conflict (their versions + ours on top): show that in the builder's History.
      if (conflicted && current && gen === generation.current) {
        // Versions the learner made while this save was running are not on the server yet: keep them, renumbered on top, so the next save picks them up.
        const extra = latest.current.versions.slice(vs.length).map((v, i) => ({ ...v, label: `v${current!.currentVersion + i + 1}` }));
        latest.current.onReplace([...versionsToBuilder(current), ...extra], current.currentVersion + extra.length);
      }
      if (current) mark(current.currentVersion);
      if (gen !== generation.current) return;
      setStatus("saved"); setSavedAt(Date.now());
    } catch (e) {
      if (gen === generation.current) {
        if (e instanceof ProjectError && e.code === "not_found" && idRef.current) { idRef.current = null; setProjectId(null); mark(0); }
        fail(e);
      }
    }
  }, [fail, mark]);

  const saveNow = useCallback(() => { chain.current = chain.current.then(run, run); return chain.current; }, [run]);

  // Autosave: whenever a new version appears in the builder.
  const newest = versions.length ? versions[versions.length - 1].label : "";
  useEffect(() => {
    if (!repo || !active || !autosave || !newest) return;
    void saveNow();
  }, [repo, active, autosave, newest, saveNow]);

  // Back online: retry whatever failed.
  useEffect(() => {
    if (!repo) return;
    const online = () => { if (autosave && active) void saveNow(); };
    window.addEventListener("online", online);
    return () => window.removeEventListener("online", online);
  }, [repo, autosave, active, saveNow]);

  /** Start tracking a project that was opened from the library (its history is already saved). */
  const adopt = useCallback((p: Project) => {
    generation.current += 1;
    idRef.current = p.id; setProjectId(p.id); mark(p.currentVersion); setStatus("saved"); setSavedAt(p.updatedAt); setMessage(null);
  }, [mark]);

  /** A new app starts: forget the current project. */
  const reset = useCallback(() => {
    generation.current += 1;
    idRef.current = null; setProjectId(null); mark(0); setStatus("idle"); setMessage(null); setSavedAt(null);
  }, [mark]);

  const unsaved = versions.some((v) => versionNo(v.label) > savedNo);
  return { projectId, status, message, savedAt, autosave, setAutosave, saveNow, adopt, reset, unsaved };
}
