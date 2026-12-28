"use client";

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { isFull } from "@/lib/mode";

/** The signed-in user (full mode only). In the demo there is no account, so `user` is always null and `ready` is immediate. */
export function useUser() {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(!isFull());

  useEffect(() => {
    if (!isFull()) return;
    const supabase = createClient();
    let alive = true;
    supabase.auth.getUser().then(({ data }) => { if (alive) { setUser(data.user ?? null); setReady(true); } }, () => { if (alive) setReady(true); });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => { if (alive) { setUser(session?.user ?? null); setReady(true); } });
    return () => { alive = false; sub.subscription.unsubscribe(); };
  }, []);

  return { user, ready };
}

export function displayName(user: User | null): string {
  if (!user) return "";
  const m = user.user_metadata as { full_name?: string; name?: string; user_name?: string } | undefined;
  return m?.full_name || m?.name || m?.user_name || user.email?.split("@")[0] || "Learner";
}
