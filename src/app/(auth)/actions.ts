"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { credentialsSchema, safeNext } from "@/lib/validation";
import type { FormState } from "@/components/forms";

export interface AuthState extends FormState {
  mode?: "login" | "register";
  /** The account exists but the e-mail is not confirmed yet: offer to resend the link. */
  needsConfirmation?: boolean;
}

function read(formData: FormData) {
  return {
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  };
}

/** After a successful sign-in/up: new accounts go to onboarding, others to where they were going. */
async function continueAfterAuth(userId: string, formData: FormData): Promise<never> {
  const next = safeNext(String(formData.get("naprej") ?? ""));
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("onboarded_at")
    .eq("id", userId)
    .maybeSingle();
  if (!profile?.onboarded_at) redirect(`/onboarding?naprej=${encodeURIComponent(next)}`);
  redirect(next);
}

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const raw = read(formData);
  const parsed = credentialsSchema.safeParse(raw);
  if (!parsed.success) {
    const e = Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message]));
    return { mode: "login", errors: e, values: { email: raw.email } };
  }
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error?.code === "email_not_confirmed") {
    return {
      mode: "login",
      values: { email: raw.email },
      needsConfirmation: true,
      message: "E-pošta še ni potrjena. Klikni povezavo v mailu, ki smo ti ga poslali ob registraciji.",
    };
  }
  if (error || !data.user) {
    return {
      mode: "login",
      values: { email: raw.email },
      message:
        error?.status === 429
          ? "Preveč poskusov. Počakaj minuto in poskusi znova."
          : "E-pošta ali geslo ni pravilno.",
    };
  }
  return continueAfterAuth(data.user.id, formData);
}

export async function register(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const raw = read(formData);
  const parsed = credentialsSchema.safeParse(raw);
  if (!parsed.success) {
    const e = Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message]));
    return { mode: "register", errors: e, values: { email: raw.email } };
  }
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    ...parsed.data,
    // Used only if the e-mail template links to {{ .ConfirmationURL }}; our templates use /auth/potrditev.
    options: { emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/auth/potrditev` },
  });
  if (error) {
    // Log the reason (never the e-mail address) so production issues are visible in the server logs.
    console.error("signup_failed", { status: error.status, code: error.code, message: error.message });
    const exists = /already|registered|exists/i.test(error.message);
    const mailProblem = /email|smtp|mail/i.test(`${error.code ?? ""} ${error.message}`) && !exists;
    return {
      mode: "register",
      values: { email: raw.email },
      message: exists
        ? "Račun s tem e-poštnim naslovom že obstaja. Prijavi se."
        : error.status === 429
          ? "Preveč poskusov. Počakaj minuto in poskusi znova."
          : mailProblem
            ? "Registracija trenutno ne deluje, ker potrditvene e-pošte ne moremo poslati. Ekipa Mekko to že ureja – poskusi kasneje."
            : "Registracija ni uspela. Poskusi znova.",
    };
  }
  if (!data.session || !data.user) {
    // Only happens if e-mail confirmation is switched on in Supabase.
    return {
      mode: "register",
      ok: true,
      needsConfirmation: true,
      values: { email: raw.email },
      message:
        "Skoraj končano! Poslali smo ti mail s povezavo za potrditev e-pošte. Preveri tudi mapo z neželeno pošto.",
    };
  }
  return continueAfterAuth(data.user.id, formData);
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/prijava?odjava=1");
}

/** Google sign-in, step 1: ask Supabase for the Google consent URL and send the browser there. */
export async function signInWithGoogle(formData: FormData): Promise<never> {
  const next = safeNext(String(formData.get("naprej") ?? ""));
  const origin = (await headers()).get("origin") ?? process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${origin}/auth/google?naprej=${encodeURIComponent(next)}` },
  });
  if (error || !data.url) redirect("/prijava?napaka=google");
  redirect(data.url);
}
