import type { Metadata } from "next";
import Link from "next/link";
import { ForgotPasswordForm } from "./forgot-form";

export const metadata: Metadata = { title: "Pozabljeno geslo" };

export default function Page() {
  return (
    <div className="space-y-4">
      <h1 className="font-display text-3xl font-extrabold tracking-tight">Pozabljeno geslo</h1>
      <p className="text-ink-muted">
        Vpiši e-pošto, s katero si se registriral/-a. Poslali ti bomo povezavo za novo geslo.
      </p>
      <ForgotPasswordForm />
      <Link
        href="/prijava"
        className="inline-flex min-h-11 items-center font-semibold text-brand-strong underline"
      >
        Nazaj na prijavo
      </Link>
    </div>
  );
}
