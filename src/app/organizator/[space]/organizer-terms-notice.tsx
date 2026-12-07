"use client";

import { useActionState } from "react";
import Link from "next/link";
import { FormMessage, SubmitButton, type FormState } from "@/components/forms";
import { OrganizerTermsCheckbox } from "@/components/legal/organizer-terms-checkbox";
import { acceptOrganizerTerms } from "@/lib/actions/spaces";

/** Shown until the space has accepted the current organizer agreement. */
export function OrganizerTermsNotice({ slug, isOwner }: { slug: string; isOwner: boolean }) {
  const [state, action] = useActionState<FormState, FormData>(acceptOrganizerTerms.bind(null, slug), {});
  if (state.ok) return <FormMessage state={state} />;
  return (
    <section
      className="space-y-3 rounded-[var(--radius-card)] bg-sun-soft p-4 text-sun-ink"
      data-testid="organizer-terms-notice"
      aria-labelledby="organizer-terms-title"
    >
      <h2 id="organizer-terms-title" className="font-display text-lg font-bold">
        Novi Pogoji za organizatorje
      </h2>
      <p className="text-sm">
        Pogoji opisujejo, kaj Mekko je (posrednik, ki ne prejema denarja) in za kaj odgovarja organizator:
        plačila, računi, vračila in podatki udeležencev.{" "}
        <strong>Dokler jih lastnik ne potrdi, ni mogoče objaviti dogodkov, kart in tečajev.</strong>{" "}
        <Link href="/pogoji-za-organizatorje" className="font-semibold underline">
          Preberi pogoje
        </Link>
      </p>
      {isOwner ? (
        <form action={action} className="space-y-3">
          <FormMessage state={state} />
          <OrganizerTermsCheckbox error={state.errors?.organizer_terms} />
          <SubmitButton pendingText="Shranjujem …">Potrdi</SubmitButton>
        </form>
      ) : (
        <p className="text-sm font-semibold">Pogoje mora potrditi lastnik prostora.</p>
      )}
    </section>
  );
}
