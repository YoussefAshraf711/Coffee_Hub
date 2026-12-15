"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";

import { changeAccountPasswordAction } from "@/actions/account";
import { Field } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { SubmitButton } from "@/components/ui/submit-button";
import { PASSWORD_MIN_LENGTH } from "@/lib/constants";
import { initialActionResult } from "@/lib/forms";

export function PasswordSettingsForm() {
  const [state, formAction] = useActionState(changeAccountPasswordAction, initialActionResult);

  return (
    <form action={formAction} className="space-y-4">
      {state.status === "success" ? (
        <div className="border-sage-200 bg-sage-50 text-sage-800 flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>{state.message}</p>
        </div>
      ) : null}
      {state.status === "error" ? (
        <div className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>{state.message}</p>
        </div>
      ) : null}

      <Field
        label="Current password"
        htmlFor="currentPassword"
        error={state.errors?.currentPassword}
      >
        <PasswordInput
          id="currentPassword"
          name="currentPassword"
          autoComplete="current-password"
          required
        />
      </Field>

      <Field
        label="New password"
        htmlFor="newPassword"
        hint={`${PASSWORD_MIN_LENGTH}+ characters, one number`}
        error={state.errors?.newPassword}
      >
        <PasswordInput
          id="newPassword"
          name="newPassword"
          autoComplete="new-password"
          minLength={PASSWORD_MIN_LENGTH}
          required
        />
      </Field>

      <Field
        label="Confirm new password"
        htmlFor="confirmPassword"
        error={state.errors?.confirmPassword}
      >
        <PasswordInput
          id="confirmPassword"
          name="confirmPassword"
          autoComplete="new-password"
          minLength={PASSWORD_MIN_LENGTH}
          required
        />
      </Field>

      <SubmitButton pendingText="Updating…">Change password</SubmitButton>
    </form>
  );
}
