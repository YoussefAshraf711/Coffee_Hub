"use client";

import { useActionState } from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";

import { updateAccountProfileAction } from "@/actions/account";
import { Field, Input, Textarea } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialActionResult } from "@/lib/forms";

export function ProfileSettingsForm({
  defaultName,
  defaultPhone,
  defaultAddress,
}: {
  defaultName: string;
  defaultPhone: string;
  defaultAddress: string;
}) {
  const [state, formAction] = useActionState(updateAccountProfileAction, initialActionResult);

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

      <Field label="Full name" htmlFor="name" error={state.errors?.name}>
        <Input id="name" name="name" defaultValue={defaultName} autoComplete="name" required />
      </Field>

      <Field
        label="Phone"
        htmlFor="phone"
        hint="Optional — for delivery updates"
        error={state.errors?.phone}
      >
        <Input id="phone" name="phone" type="tel" defaultValue={defaultPhone} autoComplete="tel" />
      </Field>

      <Field
        label="Default delivery address"
        htmlFor="address"
        hint="Pre-fills checkout"
        error={state.errors?.address}
      >
        <Textarea
          id="address"
          name="address"
          defaultValue={defaultAddress}
          autoComplete="street-address"
          maxLength={300}
          className="min-h-24"
        />
      </Field>

      <SubmitButton pendingText="Saving…">Save profile</SubmitButton>
    </form>
  );
}
