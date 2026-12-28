"use server";

import { createClient as createAdmin } from "@supabase/supabase-js";
import { createServerSupabase } from "@/lib/supabase/server";
import { isFull } from "@/lib/mode";
import { DELETE_MESSAGES, validateDelete } from "@/lib/auth/deleteAccount";

export type DeleteResult = { ok: true } | { ok: false; message: string };

/**
 * Permanently deletes the signed-in user's account and everything keyed on it (the tables cascade from auth.users).
 * Needs SUPABASE_SERVICE_ROLE_KEY (server only, never sent to the browser) and VP_ALLOW_ACCOUNT_DELETE=1.
 */
export async function deleteAccount(typedEmail: string): Promise<DeleteResult> {
  if (!isFull()) return { ok: false, message: DELETE_MESSAGES.disabled };
  const supabase = await createServerSupabase();
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  const check = validateDelete({ enabled: process.env.VP_ALLOW_ACCOUNT_DELETE === "1" && !!process.env.SUPABASE_SERVICE_ROLE_KEY, userEmail: user?.email, typedEmail, lastSignInAt: user?.last_sign_in_at });
  if (!check.ok || !user) return { ok: false, message: DELETE_MESSAGES[check.ok ? "no-user" : check.reason] };

  const admin = createAdmin(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) return { ok: false, message: "Couldn't delete the account. Try again, or contact the site owner." };
  await supabase.auth.signOut();
  return { ok: true };
}
