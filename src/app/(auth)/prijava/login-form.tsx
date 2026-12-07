"use client";

import { useActionState, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { describedBy, Field, FormMessage, inputCls, SubmitButton, type FormState } from "@/components/forms";
import { resendConfirmation } from "../password-actions";
import { signInWithGoogle } from "../actions";
import { cn } from "@/lib/cn";
import { register, signIn, type AuthState } from "../actions";

export function LoginForm() {
  const params = useSearchParams();
  const next = params.get("naprej") ?? "";
  const signedOut = params.get("odjava") === "1";
  const deletionRequested = params.get("izbris") === "1";
  const badLink = params.get("napaka") === "povezava";
  const googleFailed = params.get("napaka") === "google";
  const [mode, setMode] = useState<"login" | "register">("login");
  const [loginState, loginAction] = useActionState<AuthState, FormData>(signIn, { mode: "login" });
  const [registerState, registerAction] = useActionState<AuthState, FormData>(register, { mode: "register" });
  const state = mode === "login" ? loginState : registerState;
  const e = state.errors ?? {};

  return (
    <div className="space-y-4 rounded-[var(--radius-card)] bg-surface p-5 shadow-[var(--shadow-card)]">
      <div
        role="group"
        aria-label="Prijava ali registracija"
        className="grid grid-cols-2 rounded-full bg-cream p-1"
      >
        {(
          [
            ["login", "Prijava"],
            ["register", "Nov račun"],
          ] as const
        ).map(([m, label]) => (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            onClick={() => setMode(m)}
            className={cn(
              "min-h-10 rounded-full text-sm font-semibold",
              mode === m ? "bg-ink text-cream" : "text-ink-muted",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {deletionRequested && !state.message && (
        <p
          role="status"
          className="rounded-2xl bg-sage-soft p-3 text-sm text-sage-ink"
          data-testid="deletion-requested"
        >
          Račun bo izbrisan čez 30 dni. Do takrat se lahko prijaviš in izbris prekličeš.
        </p>
      )}
      {badLink && !state.message && (
        <p
          role="alert"
          className="rounded-2xl bg-brand-soft p-3 text-sm text-brand-strong"
          data-testid="bad-link"
        >
          Povezava ni veljavna ali je potekla. Prijavi se ali zahtevaj novo povezavo.
        </p>
      )}
      {googleFailed && !state.message && (
        <p
          role="alert"
          className="rounded-2xl bg-brand-soft p-3 text-sm text-brand-strong"
          data-testid="google-failed"
        >
          Prijava z Googlom ni uspela. Poskusi znova ali se prijavi z e-pošto.
        </p>
      )}
      {signedOut && mode === "login" && !state.message && (
        <p role="status" className="rounded-2xl bg-sage-soft p-3 text-sm text-sage-ink">
          Odjava je uspela.
        </p>
      )}
      <FormMessage state={state} />

      {process.env.NEXT_PUBLIC_GOOGLE_LOGIN === "1" && (
        <>
          <form action={signInWithGoogle}>
            <input type="hidden" name="naprej" value={next} />
            <SubmitButton
              variant="secondary"
              size="lg"
              pendingText="Preusmerjam na Google …"
              className="w-full"
            >
              <GoogleIcon />
              Nadaljuj z Googlom
            </SubmitButton>
          </form>
          <p className="flex items-center gap-3 text-sm text-ink-muted" aria-hidden="true">
            <span className="h-px flex-1 bg-line" />
            ali z e-pošto
            <span className="h-px flex-1 bg-line" />
          </p>
        </>
      )}

      <form
        key={mode}
        action={mode === "login" ? loginAction : registerAction}
        noValidate
        className="space-y-4"
      >
        <input type="hidden" name="naprej" value={next} />
        <Field label="E-pošta" htmlFor="email" error={e.email}>
          <input
            id="email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            defaultValue={state.values?.email}
            className={inputCls}
            {...describedBy("email", e.email)}
          />
        </Field>
        <Field
          label="Geslo"
          htmlFor="password"
          hint={mode === "register" ? "Vsaj 8 znakov." : undefined}
          error={e.password}
        >
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            required
            minLength={8}
            className={inputCls}
            {...describedBy("password", e.password, mode === "register")}
          />
        </Field>
        <SubmitButton
          pendingText={mode === "login" ? "Prijavljam …" : "Ustvarjam račun …"}
          className="w-full"
        >
          {mode === "login" ? "Prijavi se" : "Ustvari račun"}
        </SubmitButton>
      </form>
      {mode === "login" && (
        <Link
          href="/pozabljeno-geslo"
          className="inline-flex min-h-11 items-center text-sm font-semibold text-brand-strong underline"
        >
          Pozabljeno geslo?
        </Link>
      )}
      {state.needsConfirmation && state.values?.email && <ResendConfirmation email={state.values.email} />}
    </div>
  );
}

function ResendConfirmation({ email }: { email: string }) {
  const [state, action] = useActionState<FormState, FormData>(resendConfirmation, {});
  return (
    <form action={action} className="space-y-2" data-testid="resend-confirmation">
      <input type="hidden" name="email" value={email} />
      <FormMessage state={state} />
      {!state.ok && (
        <SubmitButton variant="secondary" size="sm" pendingText="Pošiljam …">
          Pošlji potrditveni mail znova
        </SubmitButton>
      )}
    </form>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="size-5" aria-hidden="true" focusable="false">
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"
      />
    </svg>
  );
}
