import type { SupabaseClient } from "@supabase/supabase-js";
import type { RemoteStore } from "./engine";

/** user_state rows for one account. RLS ensures a user can only ever touch their own rows; user_id is still set explicitly. */
export function supabaseRemote(supabase: SupabaseClient, userId: string): RemoteStore {
  return {
    async fetchAll() {
      const { data, error } = await supabase.from("user_state").select("key,value").eq("user_id", userId);
      if (error) throw error;
      const out: Record<string, unknown> = {};
      for (const r of (data ?? []) as { key: string; value: unknown }[]) out[r.key] = r.value;
      return out;
    },
    async upsert(rows) {
      const { error } = await supabase.from("user_state").upsert(rows.map((r) => ({ user_id: userId, key: r.key, value: r.value })), { onConflict: "user_id,key" });
      if (error) throw error;
    },
  };
}

type DeviceLesson = { lesson_id: string; score: number | null; completed_at: string | null };

/** Lessons finished in this browser before signing in (the demo's user_progress rows). */
export async function fetchDeviceLessons(supabase: SupabaseClient, deviceId: string): Promise<DeviceLesson[]> {
  try {
    const { data } = await supabase.from("user_progress").select("lesson_id,score,completed_at").eq("device_id", deviceId).eq("completed", true).limit(2000);
    return (data ?? []) as DeviceLesson[];
  } catch { return []; }
}

/** Copies them to the account without touching anything already there. */
export async function importDeviceLessons(supabase: SupabaseClient, userId: string, rows: DeviceLesson[]): Promise<void> {
  for (let i = 0; i < rows.length; i += 500) {
    const chunk = rows.slice(i, i + 500).map((r) => ({ user_id: userId, lesson_id: r.lesson_id, completed: true, score: r.score, completed_at: r.completed_at ?? new Date().toISOString() }));
    const { error } = await supabase.from("lesson_progress").upsert(chunk, { onConflict: "user_id,lesson_id", ignoreDuplicates: true });
    if (error) throw error;
  }
}
