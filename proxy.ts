import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isFull } from "@/lib/mode";

// Full mode only: keeps the Supabase session cookie fresh. In the demo deployment this is a no-op,
// so the public sample behaves exactly as before (no cookies, no Supabase round trip).
export async function proxy(request: NextRequest) {
  if (!isFull()) return NextResponse.next();

  let response = NextResponse.next({ request });
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(list) {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  // getUser() validates the token with Supabase (getSession() would trust the cookie blindly).
  try { await supabase.auth.getUser(); } catch { /* Supabase unreachable: serve the page anyway */ }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/tutor|api/generate|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|js|css|map|wasm)$).*)"],
};
