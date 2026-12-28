"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isFull } from "@/lib/mode";
import { displayName, useUser } from "@/lib/auth/useUser";
import SyncStatus from "@/components/auth/SyncStatus";

/** Nav entry for full mode: "Sign in" when signed out, avatar link to /account when signed in. Renders nothing in the demo. */
export default function AccountMenu() {
  if (!isFull()) return null;
  return <AccountMenuInner />;
}

function AccountMenuInner() {
  const { user, ready } = useUser();
  const path = usePathname();
  if (!ready) return <span className="w-16" aria-hidden />;
  if (!user) {
    const href = path && path !== "/" ? `/login?next=${encodeURIComponent(path)}` : "/login";
    return <Link href={href} className="px-3 py-1.5 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-black/5 dark:hover:bg-white/10">Sign in</Link>;
  }
  const name = displayName(user);
  return (
    <div className="flex items-center gap-2">
      <SyncStatus />
      <Link href="/account" title="Your account" className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10">
        <span className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white text-xs font-bold flex items-center justify-center">{name.slice(0, 1).toUpperCase()}</span>
        <span className="hidden sm:inline text-sm text-gray-700 dark:text-gray-200 max-w-[8rem] truncate">{name}</span>
      </Link>
    </div>
  );
}
