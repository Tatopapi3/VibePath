import { NextResponse, type NextRequest } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { isFull } from "@/lib/mode";
import { safeNext } from "@/lib/auth/redirect";

// OAuth (Google, GitHub) and email-link sign-ins land here with ?code=...; we trade it for a session cookie.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  if (!isFull()) return NextResponse.redirect(`${origin}/`);

  const next = safeNext(searchParams.get("next"));
  const code = searchParams.get("code");
  if (!code) return NextResponse.redirect(`${origin}/login?error=missing-code`);

  const supabase = await createServerSupabase();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(`${origin}/login?error=exchange-failed`);

  return NextResponse.redirect(`${origin}${next}`);
}
