"use client";

import { useActionState } from "react";
import { describedBy, Field, FormMessage, inputCls, SubmitButton, type FormState } from "@/components/forms";
import { setNewPassword } from "../password-actions";

export function SetPasswordForm() {
  const [state, action] = useActionState<FormState, FormData>(setNewPassword, {});
  const e = state.errors ?? {};
  return (
    <form
      action={action}
      className="space-y-3 rounded-[var(--radius-card)] bg-surface p-5 shadow-[var(--shadow-card)]"
      noValidate
    >
      <FormMessage state={state} />
      <Field label="Novo geslo" htmlFor="np-1" error={e.password} hint="Vsaj 8 znakov.">
        <input
          id="np-1"
          name="password"
          type="password"
          autoComplete="new-password"
          className={inputCls}
          {...describedBy("np-1", e.password, true)}
        />
      </Field>
      <Field label="Ponovi geslo" htmlFor="np-2" error={e.password2}>
        <input
          id="np-2"
          name="password2"
          type="password"
          autoComplete="new-password"
          className={inputCls}
          {...describedBy("np-2", e.password2)}
        />
      </Field>
      <SubmitButton pendingText="Shranjujem …" className="w-full">
        Shrani novo geslo
      </SubmitButton>
    </form>
  );
}
