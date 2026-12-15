"use client";

import { useActionState } from "react";
import { AlertCircle } from "lucide-react";

import { retryPaymentAction } from "@/actions/orders";
import { CardFields } from "@/components/checkout/card-fields";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialActionResult } from "@/lib/forms";

export function RetryPaymentForm({
  orderNumber,
  defaultName,
}: {
  orderNumber: string;
  defaultName: string;
}) {
  const [state, formAction] = useActionState(retryPaymentAction, initialActionResult);

  return (
    <form action={formAction} className="space-y-6">
      <input type="hidden" name="orderNumber" value={orderNumber} />

      {state.status === "error" ? (
        <div
          className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          role="alert"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>{state.message}</p>
        </div>
      ) : null}

      <CardFields errors={state.errors} defaultName={defaultName} />

      <SubmitButton size="lg" pendingText="Trying the card again…" className="w-full">
        Retry payment
      </SubmitButton>
    </form>
  );
}
