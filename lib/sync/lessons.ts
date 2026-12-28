// Lesson completion. The demo writes user_progress keyed on the browser's device id. In full mode, a signed-in
// learner's completions are also saved to lesson_progress (keyed on their account) so they follow them to any device.
import type { SupabaseClient } from "@supabase/supabase-js";
import { isFull } from "@/lib/mode";
import { getDeviceId } from "@/lib/deviceId";

type Row = { lesson_id: string };

/** Ids of lessons completed by this browser, plus (full mode, signed in) by this account. Never throws. */
export async function fetchCompletedLessonIds(supabase: SupabaseClient): Promise<Set<string>> {
  const out = new Set<string>();
  try {
    const { data } = await supabase.from("user_progress").select("lesson_id").eq("device_id", getDeviceId());
    (data as Row[] | null)?.forEach((r) => out.add(r.lesson_id));
  } catch { /* progress is non-critical */ }
  if (isFull()) {
    try {
      const { data: auth } = await supabase.auth.getUser();
      if (auth.user) {
        const { data } = await supabase.from("lesson_progress").select("lesson_id").eq("user_id", auth.user.id).eq("completed", true);
        (data as Row[] | null)?.forEach((r) => out.add(r.lesson_id));
      }
    } catch { /* table not migrated yet, or offline: fall back to the device rows */ }
  }
  return out;
}

/** Saves a finished lesson (and, signed in on the full build, to the account too). */
export async function recordLesson(supabase: SupabaseClient, lessonId: string, score: number | null): Promise<void> {
  const completed_at = new Date().toISOString();
  const { error } = await supabase.from("user_progress").upsert({ device_id: getDeviceId(), lesson_id: lessonId, completed: true, score, completed_at }, { onConflict: "device_id,lesson_id" });
  if (error) console.error("Failed to save lesson progress:", error);
  if (!isFull()) return;
  try {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return;
    const res = await supabase.from("lesson_progress").upsert({ user_id: auth.user.id, lesson_id: lessonId, completed: true, score, completed_at }, { onConflict: "user_id,lesson_id" });
    if (res.error) console.error("Failed to save lesson progress to the account:", res.error);
  } catch { /* offline: the device row above still counts and the import step can copy it later */ }
}
