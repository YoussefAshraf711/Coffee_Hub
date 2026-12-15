"use client";

import { useActionState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2 } from "lucide-react";

import { resetPasswordAction } from "@/actions/auth";
import { Field } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialActionResult } from "@/lib/forms";
import { PASSWORD_MIN_LENGTH } from "@/lib/constants";

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, formAction] = useActionState(resetPasswordAction, initialActionResult);

  if (state.status === "success") {
    return (
      <div className="border-sage-200 bg-sage-50 rounded-3xl border p-6">
        <CheckCircle2 className="text-sage-700 size-8" aria-hidden="true" />
        <h2 className="mt-4 text-xl">Password updated</h2>
        <p className="text-bean-600 mt-2 text-sm leading-relaxed">{state.message}</p>
        <Link
          href="/login"
          className="bg-bean-950 text-cream-50 hover:bg-bean-800 mt-6 inline-flex rounded-full px-5 py-2.5 text-sm font-semibold"
        >
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      {state.status === "error" ? (
        <div
          className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          role="alert"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>{state.message}</p>
        </div>
      ) : null}

      <input type="hidden" name="token" value={token} />

      <Field
        label="New password"
        htmlFor="password"
        hint={`${PASSWORD_MIN_LENGTH}+ characters, one number`}
        error={state.errors?.password}
      >
        <PasswordInput
          id="password"
          name="password"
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

      <SubmitButton size="lg" pendingText="Updating…" className="w-full">
        Update password
      </SubmitButton>
    </form>
  );
}
