import Link from "next/link";

/** Required consent to the organizer agreement (space creation and re-acceptance). */
export function OrganizerTermsCheckbox({ error }: { error?: string }) {
  return (
    <div className="space-y-1">
      <label className="flex min-h-11 cursor-pointer items-start gap-3">
        <input
          type="checkbox"
          name="organizer_terms"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "organizer_terms-error" : undefined}
          className="mt-1 size-5 shrink-0 accent-[var(--color-brand)]"
        />
        <span>
          Sprejemam{" "}
          <Link
            href="/pogoji-za-organizatorje"
            target="_blank"
            className="font-semibold text-brand-strong underline"
          >
            Pogoje za organizatorje
          </Link>{" "}
          in potrjujem, da sem polnoleten/-tna in smem zastopati ta prostor.
        </span>
      </label>
      {error && (
        <p id="organizer_terms-error" className="text-sm font-medium text-brand-strong">
          {error}
        </p>
      )}
    </div>
  );
}
