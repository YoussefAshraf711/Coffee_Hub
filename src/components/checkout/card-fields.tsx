"use client";

import { useState } from "react";
import { CreditCard, Lock } from "lucide-react";

import { Field, Input } from "@/components/ui/field";

type Errors = Record<string, string[]> | undefined;

function formatCardNumber(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 19);
  return digits.replace(/(.{4})/g, "$1 ").trim();
}

function formatExpiry(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function CardFields({ errors, defaultName }: { errors?: Errors; defaultName?: string }) {
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");

  return (
    <div className="space-y-4">
      <div className="bg-bean-950 text-cream-100 flex items-center justify-between gap-3 rounded-2xl px-4 py-3">
        <span className="flex items-center gap-2 text-xs font-medium">
          <Lock className="text-copper-300 size-3.5" aria-hidden="true" />
          Sandbox gateway · no card data is stored
        </span>
        <CreditCard className="text-cream-300/70 size-5" aria-hidden="true" />
      </div>

      <Field label="Name on card" htmlFor="nameOnCard" error={errors?.nameOnCard}>
        <Input
          id="nameOnCard"
          name="nameOnCard"
          autoComplete="cc-name"
          placeholder="As printed on the card"
          defaultValue={defaultName}
          required
        />
      </Field>

      <Field
        label="Card number"
        htmlFor="cardNumber"
        hint="Use 4242 4242 4242 4242 to test"
        error={errors?.cardNumber}
      >
        <Input
          id="cardNumber"
          name="cardNumber"
          inputMode="numeric"
          autoComplete="cc-number"
          placeholder="4242 4242 4242 4242"
          value={cardNumber}
          onChange={(event) => setCardNumber(formatCardNumber(event.target.value))}
          required
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Expiry" htmlFor="expiry" hint="MM/YY" error={errors?.expiry}>
          <Input
            id="expiry"
            name="expiry"
            inputMode="numeric"
            autoComplete="cc-exp"
            placeholder="12/28"
            value={expiry}
            onChange={(event) => setExpiry(formatExpiry(event.target.value))}
            required
          />
        </Field>
        <Field label="CVC" htmlFor="cvc" hint="3–4 digits" error={errors?.cvc}>
          <Input
            id="cvc"
            name="cvc"
            inputMode="numeric"
            autoComplete="cc-csc"
            placeholder="123"
            maxLength={4}
            required
          />
        </Field>
      </div>
    </div>
  );
}
