"use client";

import { useActionState } from "react";
import { AlertCircle, MapPin } from "lucide-react";

import { placeOrderAction } from "@/actions/orders";
import { CardFields } from "@/components/checkout/card-fields";
import { Field, Textarea } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialActionResult } from "@/lib/forms";

export function CheckoutForm({
  defaultAddress,
  defaultName,
}: {
  defaultAddress: string;
  defaultName: string;
}) {
  const [state, formAction] = useActionState(placeOrderAction, initialActionResult);

  return (
    <form action={formAction} className="space-y-8">
      {state.status === "error" ? (
        <div
          className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          role="alert"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>{state.message}</p>
        </div>
      ) : null}

      <section aria-labelledby="delivery-heading">
        <div className="flex items-center gap-2">
          <MapPin className="text-copper-600 size-4" aria-hidden="true" />
          <h2 id="delivery-heading" className="text-bean-950 text-lg font-semibold">
            Delivery
          </h2>
        </div>
        <div className="mt-4 space-y-4">
          <Field
            label="Delivery address"
            htmlFor="deliveryAddress"
            hint="Street, city, state, ZIP"
            error={state.errors?.deliveryAddress}
          >
            <Textarea
              id="deliveryAddress"
              name="deliveryAddress"
              autoComplete="street-address"
              defaultValue={defaultAddress}
              placeholder="221 Baker Street, Apt 2&#10;Portland, OR 97205"
              required
              minLength={10}
              maxLength={300}
              className="min-h-24"
            />
          </Field>
          <Field
            label="Order notes"
            htmlFor="notes"
            hint="Optional — grind for a specific recipe, leave at the door…"
            error={state.errors?.notes}
          >
            <Textarea
              id="notes"
              name="notes"
              maxLength={500}
              placeholder="Anything we should know?"
              className="min-h-20"
            />
          </Field>
        </div>
      </section>

      <section aria-labelledby="payment-heading">
        <div className="flex items-center gap-2">
          <h2 id="payment-heading" className="text-bean-950 text-lg font-semibold">
            Payment
          </h2>
        </div>
        <div className="mt-4">
          <CardFields errors={state.errors} defaultName={defaultName} />
        </div>
      </section>

      <div className="border-bean-900/10 border-t pt-6">
        <SubmitButton size="lg" pendingText="Authorising payment…" className="w-full">
          Place order
        </SubmitButton>
        <p className="text-bean-400 mt-3 text-center text-xs leading-relaxed">
          By placing the order you agree to our shipping and return policy. The card is charged by
          the external gateway; Coffee Hub stores only the last four digits and the gateway
          reference. Your details stay private.
        </p>
      </div>
    </form>
  );
}
