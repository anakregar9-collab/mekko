"use client";

import { useActionState } from "react";
import { describedBy, Field, FormMessage, inputCls, SubmitButton, type FormState } from "@/components/forms";
import { requestPasswordReset } from "../password-actions";

export function ForgotPasswordForm() {
  const [state, action] = useActionState<FormState, FormData>(requestPasswordReset, {});
  if (state.ok) return <FormMessage state={state} />;
  return (
    <form
      action={action}
      className="space-y-3 rounded-[var(--radius-card)] bg-surface p-5 shadow-[var(--shadow-card)]"
      noValidate
    >
      <FormMessage state={state} />
      <Field label="E-pošta" htmlFor="fp-email" error={state.errors?.email}>
        <input
          id="fp-email"
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={state.values?.email}
          className={inputCls}
          {...describedBy("fp-email", state.errors?.email)}
        />
      </Field>
      <SubmitButton pendingText="Pošiljam …" className="w-full">
        Pošlji povezavo
      </SubmitButton>
    </form>
  );
}
