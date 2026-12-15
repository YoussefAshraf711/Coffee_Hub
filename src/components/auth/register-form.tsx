"use client";

import { useActionState } from "react";
import Link from "next/link";
import { AlertCircle } from "lucide-react";

import { registerAction } from "@/actions/auth";
import { Field, Input } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialActionResult } from "@/lib/forms";
import { PASSWORD_MIN_LENGTH } from "@/lib/constants";

export function RegisterForm({ next }: { next?: string }) {
  const [state, formAction] = useActionState(registerAction, initialActionResult);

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

      <Field label="Full name" htmlFor="name" error={state.errors?.name}>
        <Input id="name" name="name" autoComplete="name" placeholder="Omar Nasser" required />
      </Field>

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

      <Field
        label="Phone"
        htmlFor="phone"
        hint="Optional — for delivery updates"
        error={state.errors?.phone}
      >
        <Input
          id="phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder="+1 555 000 0000"
        />
      </Field>

      <Field
        label="Password"
        htmlFor="password"
        hint={`${PASSWORD_MIN_LENGTH}+ characters, one number`}
        error={state.errors?.password}
      >
        <PasswordInput
          id="password"
          name="password"
          autoComplete="new-password"
          placeholder="Create a password"
          minLength={PASSWORD_MIN_LENGTH}
          required
        />
      </Field>

      {next ? <input type="hidden" name="next" value={next} /> : null}

      <p className="text-bean-400 text-xs leading-relaxed">
        By creating an account you agree to receive essential order notifications. We never sell
        your data, and card details are handled only by the payment gateway.
      </p>

      <SubmitButton size="lg" pendingText="Creating account…" className="w-full">
        Create account
      </SubmitButton>

      <p className="text-bean-500 text-center text-sm">
        Already have an account?{" "}
        <Link
          href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"}
          className="text-copper-700 font-semibold hover:underline"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
