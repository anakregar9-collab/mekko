import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/validation";

/**
 * Google sign-in, step 2: Google → Supabase → "<site>/auth/google?code=…&naprej=…".
 * Exchanges the one-time code (PKCE, same browser) for a session, then continues like a password login:
 * new people go to onboarding (terms + handle), others to where they were going.
 */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const next = safeNext(url.searchParams.get("naprej"));
  const code = url.searchParams.get("code");
  const fail = () => NextResponse.redirect(new URL("/prijava?napaka=google", url.origin));
  if (!code) return fail();

  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) return fail();

  const { data: profile } = await supabase
    .from("profiles")
    .select("onboarded_at")
    .eq("id", data.user.id)
    .maybeSingle();
  const target = profile?.onboarded_at ? next : `/onboarding?naprej=${encodeURIComponent(next)}`;
  return NextResponse.redirect(new URL(target, url.origin));
}
