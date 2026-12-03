import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAuthUserId } from "@/lib/auth/dal";
import { SetPasswordForm } from "./set-form";

export const metadata: Metadata = { title: "Novo geslo" };

export default function Page() {
  return (
    <div className="space-y-4">
      <h1 className="font-display text-3xl font-extrabold tracking-tight">Novo geslo</h1>
      <Suspense fallback={null}>
        <Gate />
      </Suspense>
    </div>
  );
}

async function Gate() {
  // Reached from the e-mail link (signed in by /auth/potrditev) or from Moj Mekko when signed in.
  if (!(await getAuthUserId())) redirect("/pozabljeno-geslo");
  return <SetPasswordForm />;
}
