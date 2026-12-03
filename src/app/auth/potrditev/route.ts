import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/validation";

const TYPES: EmailOtpType[] = ["signup", "recovery", "email_change", "email", "invite", "magiclink"];

/**
 * Links in Mekko e-mails land here: "<site>/auth/potrditev?token_hash=…&type=signup|recovery|email_change".
 * Works on any device (no browser-bound PKCE state), then continues to the right page.
 */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const fail = (reason: string) => NextResponse.redirect(new URL(`/prijava?napaka=${reason}`, url.origin));
  if (!tokenHash || !type || !TYPES.includes(type)) return fail("povezava");

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
  if (error) return fail("povezava");

  const target =
    type === "recovery"
      ? "/nastavi-geslo"
      : type === "email_change"
        ? "/moj-mekko/profil?email=1"
        : safeNext(url.searchParams.get("naprej"), "/onboarding");
  return NextResponse.redirect(new URL(target, url.origin));
}
