"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isFull } from "@/lib/mode";
import { useUser } from "@/lib/auth/useUser";

/** Wrap features that only make sense with an account (projects library, leagues, classrooms). In the demo it shows `demoFallback` instead. */
export default function RequireAuth({ children, demoFallback = null, what = "this" }: { children: React.ReactNode; demoFallback?: React.ReactNode; what?: string }) {
  const { user, ready } = useUser();
  const path = usePathname();
  if (!isFull()) return <>{demoFallback}</>;
  if (!ready) return <p className="text-sm text-gray-500" role="status">Loading…</p>;
  if (!user) {
    return (
      <div className="rounded-2xl border border-gray-200 dark:border-white/10 p-6 text-center">
        <p className="text-gray-700 dark:text-gray-300">Sign in to use {what}.</p>
        <Link href={`/login?next=${encodeURIComponent(path || "/learn")}`} className="mt-3 inline-block rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500">Sign in</Link>
      </div>
    );
  }
  return <>{children}</>;
}
