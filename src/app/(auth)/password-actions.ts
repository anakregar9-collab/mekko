"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/components/forms";

const email = z.email("Vpiši veljaven e-poštni naslov.");
const password = z.string().min(8, "Geslo naj ima vsaj 8 znakov.").max(72, "Geslo je predolgo.");

/** Always the same answer, so the form does not reveal who has an account. */
export async function requestPasswordReset(_prev: FormState, fd: FormData): Promise<FormState> {
  const value = String(fd.get("email") ?? "").trim();
  const parsed = email.safeParse(value);
  if (!parsed.success) return { errors: { email: parsed.error.issues[0].message }, values: { email: value } };
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data);
  if (error?.status === 429) {
    return { message: "Preveč poskusov. Počakaj nekaj minut in poskusi znova.", values: { email: value } };
  }
  if (error) console.error("password_reset_failed", { status: error.status, code: error.code });
  return {
    ok: true,
    message:
      "Če račun s tem naslovom obstaja, smo ti poslali povezavo za novo geslo. Preveri tudi mapo z neželeno pošto.",
  };
}

export async function setNewPassword(_prev: FormState, fd: FormData): Promise<FormState> {
  const p1 = String(fd.get("password") ?? "");
  const p2 = String(fd.get("password2") ?? "");
  const parsed = password.safeParse(p1);
  if (!parsed.success) return { errors: { password: parsed.error.issues[0].message } };
  if (p1 !== p2) return { errors: { password2: "Gesli se ne ujemata." } };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: p1 });
  if (error) {
    return {
      message: /different|same/i.test(error.message)
        ? "Novo geslo mora biti drugačno od starega."
        : "Gesla ni bilo mogoče spremeniti. Povezava je morda potekla – zahtevaj novo.",
    };
  }
  redirect("/moj-mekko?geslo=1");
}

/** Resend the sign-up confirmation e-mail. */
export async function resendConfirmation(_prev: FormState, fd: FormData): Promise<FormState> {
  const value = String(fd.get("email") ?? "").trim();
  const parsed = email.safeParse(value);
  if (!parsed.success) return { message: "Vpiši veljaven e-poštni naslov." };
  const supabase = await createClient();
  const { error } = await supabase.auth.resend({ type: "signup", email: parsed.data });
  if (error?.status === 429) return { message: "Preveč poskusov. Počakaj nekaj minut." };
  return { ok: true, message: "Potrditveno sporočilo smo poslali znova." };
}
