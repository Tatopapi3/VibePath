"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isFull } from "@/lib/mode";
import { displayName, useUser } from "@/lib/auth/useUser";
import ThemeToggle from "@/components/ui/ThemeToggle";
import BackButton from "@/components/ui/BackButton";
import RequireAuth from "@/components/auth/RequireAuth";
import { useSyncStore } from "@/lib/sync/store";
import { deleteAccount } from "./actions";

function Account() {
  const router = useRouter();
  const { user } = useUser();
  const syncState = useSyncStore((s) => s.state);
  const last = useSyncStore((s) => s.lastSyncedAt);
  const [confirm, setConfirm] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  if (!user) return null;

  const providers = [...new Set((user.identities ?? []).map((i) => i.provider))];
  async function signOut() {
    await createClient().auth.signOut();
    router.push("/");
    router.refresh();
  }
  async function remove() {
    setBusy(true); setMsg(null);
    const res = await deleteAccount(confirm);
    if (res.ok) { await createClient().auth.signOut().catch(() => {}); router.push("/"); router.refresh(); } else { setMsg(res.message); setBusy(false); }
  }

  const card = "rounded-2xl border border-gray-200 dark:border-white/10 p-5";
  return (
    <div className="space-y-5">
      <section className={card}>
        <h2 className="font-semibold text-gray-900 dark:text-white">{displayName(user)}</h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">{user.email}</p>
        <p className="mt-2 text-xs text-gray-500">Signed in with {providers.length ? providers.join(", ") : "email link"}</p>
        <button onClick={signOut} className="mt-4 rounded-lg border border-gray-300 dark:border-white/15 px-3 py-1.5 text-sm text-gray-800 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-white/5">Sign out</button>
      </section>
      <section className={card}>
        <h2 className="font-semibold text-gray-900 dark:text-white">My Projects</h2>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">The apps you build are saved to your account with every version.</p>
        <Link href="/projects" className="mt-3 inline-block rounded-lg bg-violet-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-violet-500">Open My Projects</Link>
      </section>
      <section className={card}>
        <h2 className="font-semibold text-gray-900 dark:text-white">Progress sync</h2>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          {syncState === "saved" ? `Everything is saved to your account${last ? ` (${new Date(last).toLocaleTimeString()})` : ""}.` : syncState === "paused" ? "Paused. Your guest progress on this device hasn't been imported. Reload to be asked again." : "Your progress follows you to any device you sign in on."}
        </p>
      </section>
      <section className={`${card} border-red-500/30`}>
        <h2 className="font-semibold text-red-600 dark:text-red-400">Delete account</h2>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">Permanently deletes your account and everything saved to it. This can&apos;t be undone. Type your email to confirm.</p>
        <label htmlFor="del" className="sr-only">Type your email to confirm</label>
        <input id="del" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder={user.email ?? "your email"} className="mt-3 w-full rounded-lg border border-gray-300 dark:border-white/15 bg-white dark:bg-gray-900 px-3 py-2 text-sm text-gray-900 dark:text-white" />
        <button onClick={remove} disabled={busy || confirm.trim().toLowerCase() !== (user.email ?? "").toLowerCase()} className="mt-3 rounded-lg bg-red-600 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-40">{busy ? "Deleting…" : "Delete my account"}</button>
        {msg && <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">{msg}</p>}
      </section>
    </div>
  );
}

export default function AccountPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <header className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2">
          <BackButton fallback="/learn" label="Back" />
          <Link href="/" className="font-bold text-gray-900 dark:text-white">VibePath</Link>
        </div>
        <ThemeToggle />
      </header>
      <main className="mx-auto max-w-xl px-6 pt-6 pb-20">
        <h1 className="mb-5 text-2xl font-bold text-gray-900 dark:text-white">Your account</h1>
        {isFull() ? <RequireAuth what="your account"><Account /></RequireAuth> : <p className="text-sm text-gray-600 dark:text-gray-400">The demo version has no accounts; your progress is saved in this browser. <Link href="/learn" className="text-violet-600 dark:text-violet-400 hover:underline">Back to learning</Link>.</p>}
      </main>
    </div>
  );
}
