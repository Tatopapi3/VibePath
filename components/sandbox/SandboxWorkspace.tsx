"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import SectionNav from "@/components/ui/SectionNav";
import CodeEditor from "@/components/play/CodeEditor";
import CheatSheetDrawer from "@/components/cheatsheet/CheatSheetDrawer";
import CodeView from "./CodeView";
import PadsPanel from "./PadsPanel";
import ResultTable from "./ResultTable";
import { runPython } from "@/lib/practice/runners";
import { runSql, type SqlRun } from "@/lib/sandbox/sql";
import { SANDBOX_MSG, buildWebDoc, userJsLine } from "@/lib/sandbox/webdoc";
import { applyBreak, starterById, startersFor } from "@/lib/sandbox/starters";
import { explainSandboxError, lineOfStatement, parsePythonError } from "@/lib/sandbox/help";
import { frameDelay, replayFrames } from "@/lib/sandbox/replay";
import { deletePad, draftKey, loadPads, savePad, writePads, type Pad } from "@/lib/sandbox/pads";
import { decodeSandbox, encodeSandbox, shareFromHash } from "@/lib/sandbox/share";
import { FILE_LABEL, LANG_FILES, LANG_LABEL, SHEET_SLUGS, emptyFiles, type BreakIt, type FileKey, type Files, type SandboxLang, type Starter } from "@/lib/sandbox/types";
import { SANDBOX_GUIDE } from "@/lib/tutor/pageGuides";
import { useGuide } from "@/lib/tutor/useGuide";
import { useTutorContext } from "@/lib/tutor/useTutorContext";
import { useTutorStore } from "@/lib/tutor/store";

const LANGS: SandboxLang[] = ["web", "python", "sql"];
const ICON: Record<SandboxLang, string> = { web: "🌐", python: "🐍", sql: "🗄️" };

type Out = { kind: "none" } | { kind: "python"; stdout: string; error: string | null; line: number | null } | { kind: "sql"; run: SqlRun };
interface Log { text: string; level: string }
interface Replay { frames: ReturnType<typeof replayFrames>; i: number; playing: boolean; speed: 1 | 2 | 3 }

const firstFiles = (l: SandboxLang): Files => ({ ...startersFor(l)[0].files });
const blankStarter = (lang: SandboxLang): Starter => ({ id: "", lang, title: "a blank page", emoji: "", blurb: "", files: emptyFiles(lang), whatToTry: [], breakIt: [] });

function useDebounced<T>(value: T, ms: number): T {
  const [v, setV] = useState(value);
  useEffect(() => { const t = setTimeout(() => setV(value), ms); return () => clearTimeout(t); }, [value, ms]);
  return v;
}

export default function SandboxWorkspace() {
  const [lang, setLang] = useState<SandboxLang>("web");
  const [files, setFiles] = useState<Record<SandboxLang, Files>>(() => ({ web: firstFiles("web"), python: firstFiles("python"), sql: firstFiles("sql") }));
  const [starterId, setStarterId] = useState<Record<SandboxLang, string>>(() => ({ web: startersFor("web")[0].id, python: startersFor("python")[0].id, sql: startersFor("sql")[0].id }));
  const [file, setFile] = useState<FileKey>("html");
  const [ready, setReady] = useState(false);
  const [pads, setPads] = useState<Pad[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState<Starter | null>(null);
  const [lastBreak, setLastBreak] = useState<{ b: BreakIt; before: string } | null>(null);
  const [out, setOut] = useState<Out>({ kind: "none" });
  const [running, setRunning] = useState(false);
  const [logs, setLogs] = useState<Log[]>([]);
  const [webError, setWebError] = useState<{ message: string; line: number | null } | null>(null);
  const [nonce, setNonce] = useState(0);
  const [replay, setReplay] = useState<Replay | null>(null);
  const iframe = useRef<HTMLIFrameElement>(null);
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const finishedRef = useRef(false);
  const askTutor = useTutorStore((s) => s.askTutor);

  useGuide(SANDBOX_GUIDE, { auto: true, maxAuto: 1, delayMs: 1600 });

  const flash = useCallback((m: string) => {
    setMessage(m);
    if (flashTimer.current) clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setMessage(null), 4000);
  }, []);

  // restore drafts, saved pads and a shared link (after mount: localStorage and the URL hash are not there on the server)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const next = { web: firstFiles("web"), python: firstFiles("python"), sql: firstFiles("sql") } as Record<SandboxLang, Files>;
      const ids = { web: startersFor("web")[0].id, python: startersFor("python")[0].id, sql: startersFor("sql")[0].id } as Record<SandboxLang, string>;
      for (const l of LANGS) {
        try {
          const raw = localStorage.getItem(draftKey(l));
          if (!raw) continue;
          const d = JSON.parse(raw) as { files?: Files; starter?: string };
          if (d.files && typeof d.files === "object") {
            const keep = Object.entries(d.files).filter(([k, v]) => LANG_FILES[l].includes(k as FileKey) && typeof v === "string");
            next[l] = { ...emptyFiles(l), ...Object.fromEntries(keep) };
            ids[l] = typeof d.starter === "string" ? d.starter : "";
          }
        } catch { /* a broken draft is ignored */ }
      }
      let startLang: SandboxLang = "web";
      let sharedOk: boolean | null = null;
      const h = shareFromHash(window.location.hash);
      if (h) {
        const shared = await decodeSandbox(h);
        sharedOk = !!shared;
        if (shared) { next[shared.lang] = { ...emptyFiles(shared.lang), ...shared.files }; ids[shared.lang] = ""; startLang = shared.lang; }
      }
      if (cancelled) return;
      setFiles(next); setStarterId(ids); setLang(startLang); setFile(LANG_FILES[startLang][0]);
      setPads(loadPads(localStorage));
      setReady(true);
      if (sharedOk !== null) flash(sharedOk ? "Opened a shared sandbox. Your own work is still saved under its tab." : "That share link could not be read.");
    })();
    return () => { cancelled = true; };
  }, [flash]);

  // keep the work as you type
  useEffect(() => {
    if (!ready || replay) return;
    const t = setTimeout(() => {
      for (const l of LANGS) { try { localStorage.setItem(draftKey(l), JSON.stringify({ files: files[l], starter: starterId[l] })); } catch { /* private mode */ } }
    }, 500);
    return () => clearTimeout(t);
  }, [files, starterId, ready, replay]);

  const view: Files = replay ? replay.frames[replay.i].files : files[lang];
  const webView = useDebounced(view, replay ? 120 : 350);
  const built = useMemo(() => buildWebDoc(webView), [webView]);
  const starter = starterById(starterId[lang]);

  // a new preview page means new console output
  useEffect(() => { setLogs([]); setWebError(null); }, [built.doc, nonce]);
  useEffect(() => {
    const on = (e: MessageEvent) => {
      const d = e.data as { __vp?: string; type?: string; level?: string; text?: string; message?: string; line?: number | null } | null;
      if (!d || d.__vp !== SANDBOX_MSG || e.source !== iframe.current?.contentWindow) return;
      if (d.type === "log") setLogs((l) => [...l.slice(-99), { text: String(d.text ?? "").slice(0, 2000), level: String(d.level ?? "log") }]);
      else if (d.type === "error") setWebError((prev) => prev ?? { message: String(d.message ?? "Error").slice(0, 500), line: d.line ?? null });
    };
    window.addEventListener("message", on);
    return () => window.removeEventListener("message", on);
  }, []);

  const run = useCallback(async (code?: string) => {
    if (lang === "web") { setNonce((n) => n + 1); return; }
    const src = code ?? files[lang].code ?? "";
    setRunning(true);
    if (lang === "python") {
      const r = await runPython(src);
      const p = r.error ? parsePythonError(r.error) : null;
      setOut({ kind: "python", stdout: r.stdout.join("\n"), error: p ? p.short : null, line: p?.line ?? null });
    } else {
      setOut({ kind: "sql", run: await runSql(src) });
    }
    setRunning(false);
  }, [lang, files]);

  const setFile1 = (k: FileKey, v: string) => setFiles((f) => ({ ...f, [lang]: { ...f[lang], [k]: v } }));

  const switchLang = (l: SandboxLang) => { if (replay) return; setLang(l); setFile(LANG_FILES[l][0]); setOut({ kind: "none" }); setLastBreak(null); setPending(null); };

  const dirty = useMemo(() => {
    const cur = files[lang];
    const base = starter?.files ?? emptyFiles(lang);
    return LANG_FILES[lang].some((k) => (cur[k] ?? "") !== (base[k] ?? "")) && LANG_FILES[lang].some((k) => (cur[k] ?? "").trim() !== "");
  }, [files, lang, starter]);

  const loadStarter = (s: Starter | null) => {
    const f = s && s.id ? { ...s.files } : emptyFiles(lang);
    setFiles((all) => ({ ...all, [lang]: f })); setStarterId((ids) => ({ ...ids, [lang]: s?.id ?? "" }));
    setFile(LANG_FILES[lang][0]); setOut({ kind: "none" }); setLastBreak(null); setPending(null);
  };
  const pick = (s: Starter | null) => { if (dirty) setPending(s ?? blankStarter(lang)); else loadStarter(s); };

  const doBreak = (b: BreakIt) => {
    const next = applyBreak(files[lang], b);
    if (!next) { flash("That part of the code has changed, so this mistake can't be made automatically. Pick the starter again to try it."); return; }
    setLastBreak({ b, before: files[lang][b.file] ?? "" });
    setFiles((f) => ({ ...f, [lang]: next })); if (lang === "web") setFile(b.file);
    if (lang !== "web") void run(next.code ?? "");
  };
  const undoBreak = () => {
    if (!lastBreak) return;
    const { b, before } = lastBreak;
    const restored = { ...files[lang], [b.file]: before };
    setFiles((f) => ({ ...f, [lang]: restored })); setLastBreak(null);
    if (lang !== "web") void run(restored.code ?? "");
  };

  // "see how it's built"
  const startReplay = () => {
    const frames = replayFrames(lang, files[lang]);
    setOut({ kind: "none" });
    setReplay({ frames, i: 0, playing: true, speed: 2 });
    if (lang === "web") setFile(frames[0].building ?? "html");
  };
  useEffect(() => {
    if (!replay?.playing) return;
    if (replay.i >= replay.frames.length - 1) { setReplay((r) => (r ? { ...r, playing: false } : r)); return; }
    const t = setTimeout(() => setReplay((r) => (r && r.playing ? { ...r, i: r.i + 1 } : r)), frameDelay(replay.speed));
    return () => clearTimeout(t);
  }, [replay]);
  const replayFile = replay ? replay.frames[replay.i].building : null;
  useEffect(() => { if (replayFile && lang === "web") setFile(replayFile); }, [replayFile, lang]);
  const atEnd = !!replay && replay.i >= replay.frames.length - 1;
  useEffect(() => {
    if (atEnd && !finishedRef.current && lang !== "web") { finishedRef.current = true; void run(); }
    if (!atEnd) finishedRef.current = false;
  }, [atEnd, lang, run]);

  // pads and sharing
  const savePadNamed = (name: string) => {
    const r = savePad(pads, name, lang, files[lang]);
    if (!r.ok) { flash(r.reason === "full" ? "You have 20 scratchpads. Delete one to make room." : r.reason === "too-big" ? "That is too big to save." : "Give it a name first."); return; }
    setPads(r.pads); writePads(localStorage, r.pads); flash(`Saved "${r.pad.name}".`);
  };
  const openPad = (p: Pad) => {
    setLang(p.lang); setFiles((f) => ({ ...f, [p.lang]: { ...emptyFiles(p.lang), ...p.files } })); setStarterId((s) => ({ ...s, [p.lang]: "" }));
    setFile(LANG_FILES[p.lang][0]); setOut({ kind: "none" }); setLastBreak(null); flash(`Opened "${p.name}".`);
  };
  const removePad = (p: Pad) => { const n = deletePad(pads, p.id); setPads(n); writePads(localStorage, n); flash(`Deleted "${p.name}".`); };
  const share = async () => {
    const enc = await encodeSandbox({ v: 1, lang, files: files[lang] });
    const url = `${location.origin}/sandbox#s=${enc}`;
    try { await navigator.clipboard.writeText(url); flash(url.length > 8000 ? "Link copied. It is long, so some apps may cut it off." : "Link copied. Anyone who opens it gets your code."); } catch { flash("Couldn't copy automatically."); }
  };

  // errors, in plain words
  const errMessage = lang === "web" ? webError?.message ?? null : out.kind === "python" ? out.error : out.kind === "sql" ? out.run.error : null;
  const help = explainSandboxError(lang, errMessage);
  const errLine: number | null = lang === "web" ? userJsLine(webError?.line ?? null, built.jsLineOffset, (view.js ?? "").split("\n").length) : out.kind === "python" ? out.line : out.kind === "sql" ? lineOfStatement(view.code ?? "", out.run.failedSql) : null;
  const errFile: FileKey = lang === "web" ? "js" : "code";
  const codeText = LANG_FILES[lang].map((k) => (lang === "web" ? `--- ${FILE_LABEL[k]} ---\n` : "") + (view[k] ?? "")).join("\n");

  const ctxCode = useDebounced(codeText, 800);
  useTutorContext("sandbox", `${LANG_LABEL[lang]} sandbox`, `${ctxCode}${errMessage ? `\n\nERROR: ${errMessage}` : ""}`);

  const ask = (text: string) => askTutor(`${text}\n\nMy ${LANG_LABEL[lang]} code:\n${codeText.slice(0, 3500)}`);

  const editable = !replay;
  const visibleFile: FileKey = lang === "web" ? file : "code";

  return (
    <div className="min-h-screen bg-white text-gray-900 dark:bg-gray-950 dark:text-white">
      <SectionNav current="sandbox" section="Sandbox" back={{ href: "/philosophy", label: "Juan's Philosophy" }} />
      <main id="main" className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6">
        <header className="max-w-3xl">
          <p className="text-[11px] font-black uppercase tracking-widest text-emerald-700 dark:text-emerald-300">Sandbox</p>
          <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">Try code. Change it. <span className="bg-gradient-to-r from-emerald-500 to-teal-500 bg-clip-text text-transparent">Break it on purpose.</span></h1>
          <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-300">A free workspace for your first web page, Python and SQL. Nothing to install, nothing you can break for real. Start from a tiny project, or write your own.</p>
        </header>

        <div data-guide="sandbox-tabs" role="tablist" aria-label="Language" className="mt-6 inline-flex rounded-2xl border border-black/10 bg-black/[0.03] p-1 dark:border-white/10 dark:bg-white/[0.05]">
          {LANGS.map((l) => (
            <button key={l} type="button" role="tab" id={`sb-tab-${l}`} aria-selected={lang === l} aria-controls="sb-panel" data-testid={`tab-${l}`} onClick={() => switchLang(l)} disabled={!!replay && lang !== l}
              className={`rounded-xl px-4 py-2 text-sm font-black transition ${lang === l ? "bg-white text-gray-900 shadow dark:bg-gray-800 dark:text-white" : "text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"} disabled:opacity-40`}>
              <span aria-hidden>{ICON[l]}</span> {LANG_LABEL[l]}
            </button>
          ))}
        </div>

        <div id="sb-panel" role="tabpanel" aria-labelledby={`sb-tab-${lang}`} className="mt-4">
          {/* starters */}
          <div data-guide="sandbox-starters" className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-black uppercase tracking-wider text-gray-600 dark:text-gray-400">Start from</span>
            {startersFor(lang).map((s) => (
              <button key={s.id} type="button" data-testid={`starter-${s.id}`} disabled={!!replay} onClick={() => pick(s)} aria-pressed={starterId[lang] === s.id}
                className={`rounded-full border px-3 py-1.5 text-xs font-bold transition disabled:opacity-40 ${starterId[lang] === s.id ? "border-violet-500 bg-violet-500/10 text-violet-700 dark:text-violet-200" : "border-black/10 text-gray-700 hover:border-violet-400/60 dark:border-white/15 dark:text-gray-200"}`}>
                <span aria-hidden>{s.emoji}</span> {s.title}
              </button>
            ))}
            <button type="button" data-testid="starter-blank" disabled={!!replay} onClick={() => pick(null)} className="rounded-full border border-dashed border-black/30 px-3 py-1.5 text-xs font-bold text-gray-700 hover:border-violet-400/60 disabled:opacity-40 dark:border-white/30 dark:text-gray-300">✏️ Blank</button>
          </div>
          {starter && <p className="mt-2 text-xs text-gray-600 dark:text-gray-400"><b className="text-gray-800 dark:text-gray-200">{starter.title}:</b> {starter.blurb}</p>}
          {pending && (
            <div role="alertdialog" aria-label="Replace your code?" data-testid="starter-confirm" className="mt-3 flex flex-wrap items-center gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-900 dark:text-amber-100">
              <span className="min-w-0 flex-1">Replace what is in the editor with <b>{pending.title}</b>? Save it as a scratchpad first if you want to keep it.</span>
              <button type="button" data-testid="starter-replace" onClick={() => loadStarter(pending.id ? pending : null)} className="rounded-lg bg-amber-700 px-3 py-1.5 text-xs font-black text-white hover:bg-amber-600">Replace</button>
              <button type="button" onClick={() => setPending(null)} className="rounded-lg border border-amber-700/50 px-3 py-1.5 text-xs font-bold">Keep mine</button>
            </div>
          )}

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            {/* editor */}
            <div data-guide="sandbox-editor" className="dark min-w-0 overflow-hidden rounded-2xl border border-black/10 bg-gray-950 dark:border-white/10">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-white/5 px-3 py-2">
                {lang === "web" ? (
                  <div role="tablist" aria-label="Files" className="flex gap-1">
                    {LANG_FILES.web.map((k) => (
                      <button key={k} type="button" role="tab" aria-selected={file === k} data-testid={`file-${k}`} disabled={!editable} onClick={() => setFile(k)}
                        className={`rounded-lg px-2.5 py-1 font-mono text-[11px] ${file === k ? "bg-white/15 text-white" : "text-gray-300 hover:text-white"} disabled:cursor-default`}>
                        {FILE_LABEL[k]}
                      </button>
                    ))}
                  </div>
                ) : <span className="font-mono text-[11px] text-gray-300">{lang === "python" ? "main.py" : "query.sql"}</span>}
                <div className="flex flex-wrap items-center gap-2">
                  {lang !== "web" && <button type="button" data-testid="sb-run" onClick={() => void run()} disabled={running || !!replay} className="rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-1.5 text-xs font-black text-white disabled:opacity-50">{running ? "Running…" : "▶ Run"}</button>}
                  {lang === "web" && <button type="button" data-testid="sb-restart" onClick={() => setNonce((n) => n + 1)} className="rounded-lg border border-white/20 px-3 py-1.5 text-xs font-bold text-gray-100 hover:bg-white/10">↻ Restart preview</button>}
                  <button type="button" data-guide="sandbox-replay" data-testid="sb-replay" onClick={startReplay} disabled={!!replay} className="rounded-lg border border-white/20 px-3 py-1.5 text-xs font-bold text-gray-100 hover:bg-white/10 disabled:opacity-40">🎬 See how it&apos;s built</button>
                </div>
              </div>
              {replay ? (
                <>
                  <CodeView code={view[visibleFile] ?? ""} label={`${lang === "web" ? FILE_LABEL[visibleFile] : LANG_LABEL[lang]} being built`} highlightLast minHeight={320} />
                  <div data-testid="replay-bar" className="flex flex-wrap items-center gap-2 border-t border-white/10 bg-white/5 px-3 py-2 text-xs text-gray-100">
                    <button type="button" data-testid="replay-toggle" onClick={() => setReplay((r) => (r ? { ...r, playing: !r.playing, i: r.i >= r.frames.length - 1 ? 0 : r.i } : r))} className="rounded-lg bg-white/15 px-3 py-1 font-black">{replay.playing ? "⏸ Pause" : atEnd ? "↺ Again" : "▶ Play"}</button>
                    <button type="button" onClick={() => setReplay((r) => (r ? { ...r, speed: (r.speed === 3 ? 1 : r.speed + 1) as 1 | 2 | 3 } : r))} className="rounded-lg border border-white/20 px-3 py-1 font-bold" aria-label="Change speed">Speed: {["", "slow", "normal", "fast"][replay.speed]}</button>
                    <button type="button" data-testid="replay-skip" onClick={() => setReplay((r) => (r ? { ...r, i: r.frames.length - 1, playing: false } : r))} className="rounded-lg border border-white/20 px-3 py-1 font-bold">Skip to end</button>
                    <progress className="h-2 min-w-[80px] flex-1 accent-emerald-400" max={replay.frames.length} value={replay.i + 1} aria-label="Replay progress" />
                    <span className="tabular-nums text-gray-300">{replay.i + 1}/{replay.frames.length}</span>
                    <button type="button" data-testid="replay-done" onClick={() => setReplay(null)} className="rounded-lg bg-emerald-400 px-3 py-1 font-black text-gray-950">{atEnd ? "Done: edit it" : "Stop"}</button>
                  </div>
                </>
              ) : (
                <CodeEditor key={`${lang}-${visibleFile}`} onDark value={files[lang][visibleFile] ?? ""} onChange={(v) => setFile1(visibleFile, v)} onRun={() => void run()} errorLine={errFile === visibleFile ? errLine : null} minHeight={320}
                  label={lang === "web" ? `${FILE_LABEL[visibleFile]} code` : `${LANG_LABEL[lang]} code`} />
              )}
            </div>

            {/* output */}
            <div className="min-w-0 space-y-3">
              {lang === "web" ? (
                <>
                  <div className="overflow-hidden rounded-2xl border border-black/10 bg-white dark:border-white/10">
                    <div className="flex items-center justify-between bg-gray-100 px-3 py-2 text-[11px] font-bold text-gray-700"><span>Live preview</span><span className="font-mono font-normal">updates as you type</span></div>
                    <iframe ref={iframe} key={nonce} title="Live preview of your web page" sandbox="allow-scripts" srcDoc={built.doc} data-testid="preview" className="block h-[300px] w-full bg-white" />
                  </div>
                  <div className="dark overflow-hidden rounded-2xl border border-black/10 bg-gray-950 dark:border-white/10">
                    <div className="bg-white/5 px-3 py-1.5 font-mono text-[11px] text-gray-300">console</div>
                    <ul data-testid="console" aria-live="polite" className="max-h-32 min-h-[44px] space-y-0.5 overflow-auto px-3 py-2 font-mono text-xs">
                      {logs.length === 0 && !webError && <li className="text-gray-400">Messages from console.log appear here.</li>}
                      {logs.map((l, i) => <li key={i} className={l.level === "error" ? "text-rose-300" : l.level === "warn" ? "text-amber-300" : "text-gray-100"}>{l.text}</li>)}
                      {webError && <li className="text-rose-300">✖ {webError.message}{errLine ? ` (line ${errLine} of script.js)` : ""}</li>}
                    </ul>
                  </div>
                </>
              ) : (
                <div className="dark overflow-hidden rounded-2xl border border-black/10 bg-gray-950 dark:border-white/10">
                  <div className="bg-white/5 px-3 py-1.5 font-mono text-[11px] text-gray-300">{lang === "python" ? "output" : "results"}</div>
                  <div data-testid="output" aria-live="polite" className="min-h-[320px] space-y-2 p-3">
                    {out.kind === "none" && <p className="text-sm text-gray-300">{running ? "Running… the first time can take a few seconds while the runtime loads." : "Press Run to see what your code does."}</p>}
                    {out.kind === "python" && (
                      <>
                        {out.stdout ? <pre data-testid="py-out" className="whitespace-pre-wrap font-mono text-[13px] leading-relaxed text-gray-100">{out.stdout}</pre> : !out.error && <p className="text-sm text-gray-300">Ran with nothing printed. Use print(...) to show something.</p>}
                        {out.error && <pre data-testid="py-error" className="whitespace-pre-wrap rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 font-mono text-[13px] text-rose-200">{out.error}{out.line ? `\n(line ${out.line})` : ""}</pre>}
                      </>
                    )}
                    {out.kind === "sql" && (
                      <>
                        {out.run.pieces.map((p, i) => <ResultTable key={i} piece={p} />)}
                        {out.run.error && <pre data-testid="sql-error" className="whitespace-pre-wrap rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 font-mono text-[13px] text-rose-200">Error: {out.run.error}{out.run.failedSql ? `\nin: ${out.run.failedSql.split("\n")[0]}` : ""}</pre>}
                      </>
                    )}
                  </div>
                </div>
              )}

              {help && errMessage && !replay && (
                <div role="status" data-testid="error-help" className="rounded-2xl border border-rose-500/30 bg-rose-500/[0.07] p-4">
                  <p className="text-[10px] font-black uppercase tracking-widest text-rose-700 dark:text-rose-300">In plain words</p>
                  <p className="mt-1 text-sm font-black text-gray-900 dark:text-white">{help.name}</p>
                  <p className="mt-1 text-sm text-gray-700 dark:text-gray-200">{help.plain}</p>
                  <p className="mt-2 text-sm text-gray-700 dark:text-gray-200"><b>Try:</b> {help.fix}</p>
                  <button type="button" data-testid="ask-error" onClick={() => ask(`My code just gave this error: "${errMessage}". Explain what it means in plain words, point at the line, and tell me the smallest fix.`)} className="mt-3 rounded-lg bg-gradient-to-r from-violet-600 to-fuchsia-600 px-3 py-1.5 text-xs font-black text-white">🎓 Ask the tutor about this</button>
                </div>
              )}
            </div>
          </div>

          {/* try + break */}
          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            <section aria-label="What to try" className="rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.06] p-4">
              <h2 className="text-sm font-black text-emerald-800 dark:text-emerald-200">🎯 What to try</h2>
              {starter ? (
                <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-gray-700 dark:text-gray-200">{starter.whatToTry.map((t) => <li key={t}>{t}</li>)}</ul>
              ) : <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">You are on a blank page. Start small: one line, run it, then add the next.</p>}
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" data-testid="ask-explain" onClick={() => ask("Explain this code line by line, for a complete beginner.")} className="rounded-lg border border-violet-500/40 bg-violet-500/10 px-3 py-1.5 text-xs font-black text-violet-700 dark:text-violet-200">🎓 Explain my code</button>
              </div>
            </section>
            <section data-guide="sandbox-break" aria-label="Break it on purpose" className="rounded-2xl border border-rose-500/25 bg-rose-500/[0.06] p-4">
              <h2 className="text-sm font-black text-rose-800 dark:text-rose-200">💥 Break it on purpose</h2>
              {starter && starter.breakIt.length > 0 ? (
                <>
                  <p className="mt-1 text-xs text-gray-700 dark:text-gray-300">Each button makes one small mistake. Run it, read what happens, then press Undo.</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {starter.breakIt.map((b) => (
                      <button key={b.id} type="button" data-testid={`break-${b.id}`} disabled={!!replay} onClick={() => doBreak(b)} className="rounded-lg border border-rose-600/40 px-3 py-1.5 text-xs font-bold text-rose-800 hover:bg-rose-500/10 disabled:opacity-40 dark:text-rose-200">
                        {b.title} <span className="ml-1 rounded bg-rose-500/15 px-1 text-[10px] uppercase">{b.kind === "silent" ? "silent" : b.kind === "syntax" ? "won't start" : "fails"}</span>
                      </button>
                    ))}
                    <button type="button" data-testid="break-undo" onClick={undoBreak} disabled={!lastBreak} className="rounded-lg border border-black/20 px-3 py-1.5 text-xs font-black text-gray-800 disabled:opacity-40 dark:border-white/25 dark:text-gray-100">↩ Undo</button>
                  </div>
                  {lastBreak && <p data-testid="break-expect" className="mt-3 rounded-lg bg-white/60 p-3 text-xs leading-relaxed text-gray-800 dark:bg-white/5 dark:text-gray-100"><b>What you should see:</b> {lastBreak.b.expect}</p>}
                </>
              ) : <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">Pick a starter to get guided ways to break it. On a blank page, try leaving out a quote or a bracket and read the error.</p>}
            </section>
          </div>

          <div className="mt-5 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
            <PadsPanel pads={pads} onSave={savePadNamed} onLoad={openPad} onDelete={removePad} onShare={() => void share()} message={message} />
            <section aria-label="Keep learning" className="rounded-2xl border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-gray-900">
              <h2 className="text-sm font-black text-gray-900 dark:text-white">📚 Keep learning</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {SHEET_SLUGS[lang].map((s) => <CheatSheetDrawer key={s.slug} slug={s.slug} variant="inline" label={`${s.label} cheat sheet`} />)}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {SHEET_SLUGS[lang].map((s) => <Link key={s.slug} href={`/learn?lang=${s.slug}`} className="rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1.5 text-xs font-bold text-violet-700 hover:bg-violet-500/20 dark:text-violet-200">Learn {s.label} →</Link>)}
              </div>
              <p className="mt-3 text-xs text-gray-600 dark:text-gray-400">Scratchpads are separate from your Builder projects, and stay in this browser.</p>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
