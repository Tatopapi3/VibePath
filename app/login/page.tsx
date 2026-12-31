"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isFull } from "@/lib/mode";
import { safeNext } from "@/lib/auth/redirect";
import { AUTH_FAILURE_TEXT, classifyAuthError, isEmail, type AuthFailure } from "@/lib/auth/email";
import ThemeToggle from "@/components/ui/ThemeToggle";
import BackButton from "@/components/ui/BackButton";

type Provider = "google" | "github";
type Status = { kind: "idle" } | { kind: "busy" } | { kind: "sent"; email: string } | { kind: "error"; failure: AuthFailure };

const URL_ERRORS: Record<string, string> = {
  "missing-code": "That sign-in link was incomplete. Request a new one.",
  "exchange-failed": "That sign-in link expired or was already used. Request a new one.",
};

function LoginForm() {
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const urlError = URL_ERRORS[params.get("error") ?? ""];
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const callback = () => `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;

  async function oauth(provider: Provider) {
    setStatus({ kind: "busy" });
    const { error } = await createClient().auth.signInWithOAuth({ provider, options: { redirectTo: callback() } });
    if (error) setStatus({ kind: "error", failure: classifyAuthError(error) });
  }

  async function emailLink(e: React.FormEvent) {
    e.preventDefault();
    if (!isEmail(email)) return setStatus({ kind: "error", failure: "invalid-email" });
    setStatus({ kind: "busy" });
    try {
      const { error } = await createClient().auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: callback() } });
      setStatus(error ? { kind: "error", failure: classifyAuthError(error) } : { kind: "sent", email: email.trim() });
    } catch {
      setStatus({ kind: "error", failure: "network" });
    }
  }

  const busy = status.kind === "busy";
  const btn = "w-full flex items-center justify-center gap-2 rounded-xl border border-gray-300 dark:border-white/15 bg-white dark:bg-white/5 px-4 py-2.5 text-sm font-medium text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-white/10 disabled:opacity-50 transition-colors";

  if (status.kind === "sent") {
    return (
      <div role="status" className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center">
        <div className="text-3xl mb-2">📬</div>
        <h2 className="font-semibold text-gray-900 dark:text-white">Check your email</h2>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">We sent a sign-in link to <strong>{status.email}</strong>. Open it on this device. It works once and expires soon.</p>
        <button onClick={() => setStatus({ kind: "idle" })} className="mt-4 text-sm text-violet-600 dark:text-violet-400 hover:underline">Use a different email</button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {urlError && <p role="alert" className="rounded-lg bg-amber-500/10 border border-amber-500/30 px-3 py-2 text-sm text-amber-700 dark:text-amber-300">{urlError}</p>}
      <button className={btn} disabled={busy} onClick={() => oauth("google")}>Continue with Google</button>
      <button className={btn} disabled={busy} onClick={() => oauth("github")}>Continue with GitHub</button>
      <div className="flex items-center gap-3 text-xs text-gray-400"><span className="h-px flex-1 bg-gray-200 dark:bg-white/10" />or<span className="h-px flex-1 bg-gray-200 dark:bg-white/10" /></div>
      <form onSubmit={emailLink} className="space-y-3" noValidate>
        <label className="block text-sm text-gray-700 dark:text-gray-300" htmlFor="email">Email me a sign-in link</label>
        <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com"
          aria-invalid={status.kind === "error" && status.failure === "invalid-email"}
          className="w-full rounded-xl border border-gray-300 dark:border-white/15 bg-white dark:bg-gray-900 px-3 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500" />
        <button type="submit" disabled={busy} className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50">{busy ? "Working…" : "Send sign-in link"}</button>
      </form>
      {status.kind === "error" && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{AUTH_FAILURE_TEXT[status.failure]}</p>}
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <header className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2">
          <BackButton fallback="/" label="Back" />
          <Link href="/" className="font-bold text-gray-900 dark:text-white">VibePath</Link>
        </div>
        <ThemeToggle />
      </header>
      <main className="mx-auto max-w-sm px-6 pt-10 pb-20">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Sign in to VibePath</h1>
        {isFull() ? (
          <>
            <p className="mt-2 mb-6 text-sm text-gray-600 dark:text-gray-400">Save your progress across devices. No password to remember.</p>
            <Suspense fallback={null}><LoginForm /></Suspense>
            <p className="mt-8 text-center text-sm"><Link href="/learn" className="text-gray-500 dark:text-gray-400 hover:underline">Continue as guest</Link><span className="block mt-1 text-xs text-gray-400">Guest progress stays in this browser. Sign in later and we&apos;ll offer to keep it.</span></p>
          </>
        ) : (
          <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">This is the demo version of VibePath, which needs no account. Your progress is saved in this browser. <Link href="/learn" className="text-violet-600 dark:text-violet-400 hover:underline">Start learning</Link>.</p>
        )}
      </main>
    </div>
  );
}
