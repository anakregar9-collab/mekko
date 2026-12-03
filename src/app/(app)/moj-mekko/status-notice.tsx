"use client";

import { useSearchParams } from "next/navigation";

const messages: Record<string, string> = {
  geslo: "Geslo je spremenjeno.",
  obnovljen: "Račun je obnovljen. Dobrodošel/-a nazaj!",
};

/** One-off confirmation after a redirect (password change, restored account). */
export function StatusNotice() {
  const params = useSearchParams();
  const key = Object.keys(messages).find((k) => params.get(k) === "1");
  if (!key) return null;
  return (
    <p
      role="status"
      className="rounded-2xl bg-brand-soft p-3 text-sm text-brand-strong"
      data-testid="status-notice"
    >
      {messages[key]}
    </p>
  );
}
