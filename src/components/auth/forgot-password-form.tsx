"use client";

import { useActionState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Mail } from "lucide-react";

import { forgotPasswordAction } from "@/actions/auth";
import { Field, Input } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialActionResult } from "@/lib/forms";

export function ForgotPasswordForm() {
  const [state, formAction] = useActionState(forgotPasswordAction, initialActionResult);

  if (state.status === "success") {
    return (
      <div className="border-sage-200 bg-sage-50 rounded-3xl border p-6">
        <CheckCircle2 className="text-sage-700 size-8" aria-hidden="true" />
        <h2 className="mt-4 text-xl">Check your inbox</h2>
        <p className="text-bean-600 mt-2 text-sm leading-relaxed">{state.message}</p>

        {state.meta?.resetUrl ? (
          <div className="border-copper-200 bg-cream-50 mt-5 rounded-2xl border p-4">
            <p className="text-copper-700 text-[0.68rem] font-semibold tracking-wider uppercase">
              Development preview
            </p>
            <p className="text-bean-500 mt-1.5 text-xs leading-relaxed">
              Email delivery is simulated locally. Use this link to continue:
            </p>
            <Link
              href={state.meta.resetUrl}
              className="text-copper-700 mt-2 block text-sm font-semibold break-all underline underline-offset-2"
            >
              {state.meta.resetUrl}
            </Link>
          </div>
        ) : null}

        <Link
          href="/login"
          className="text-copper-700 mt-6 inline-flex text-sm font-semibold hover:underline"
        >
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-5">
      {state.status === "error" ? (
        <div
          className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          role="alert"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>{state.message}</p>
        </div>
      ) : null}

      <div className="bg-cream-100 text-bean-600 flex items-start gap-3 rounded-2xl p-4 text-sm leading-relaxed">
        <Mail className="text-copper-600 mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <p>
          Enter the email on your account. If it is registered, we will send a link that lets you
          choose a new password. The link expires after 30 minutes.
        </p>
      </div>

      <Field label="Email" htmlFor="email" error={state.errors?.email}>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
        />
      </Field>

      <SubmitButton size="lg" pendingText="Sending…" className="w-full">
        Send reset link
      </SubmitButton>

      <p className="text-bean-500 text-center text-sm">
        Remembered it?{" "}
        <Link href="/login" className="text-copper-700 font-semibold hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
