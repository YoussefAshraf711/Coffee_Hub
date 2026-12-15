"use client";

import { useActionState } from "react";
import Link from "next/link";
import { AlertCircle } from "lucide-react";

import { loginAction } from "@/actions/auth";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialActionResult } from "@/lib/forms";

export function LoginForm({ next }: { next?: string }) {
  const [state, formAction] = useActionState(loginAction, initialActionResult);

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

      <Field label="Email" htmlFor="email" error={state.errors?.email}>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
          aria-invalid={Boolean(state.errors?.email)}
        />
      </Field>

      <Field label="Password" htmlFor="password" error={state.errors?.password}>
        <PasswordInput
          id="password"
          name="password"
          autoComplete="current-password"
          placeholder="Your password"
          required
          aria-invalid={Boolean(state.errors?.password)}
        />
      </Field>

      {next ? <input type="hidden" name="next" value={next} /> : null}

      <div className="flex items-center justify-between gap-4">
        <Link
          href="/forgot-password"
          className="text-copper-700 text-sm font-medium hover:underline"
        >
          Forgot your password?
        </Link>
      </div>

      <SubmitButton size="lg" pendingText="Signing in…" className="w-full">
        Sign in
      </SubmitButton>

      <p className="text-bean-500 text-center text-sm">
        New to Coffee Hub?{" "}
        <Link
          href={next ? `/register?next=${encodeURIComponent(next)}` : "/register"}
          className="text-copper-700 font-semibold hover:underline"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
}
