import "server-only";

import { randomBytes } from "node:crypto";

import { SANDBOX_CARDS } from "@/lib/constants";

export type CardDetails = {
  nameOnCard: string;
  cardNumber: string;
  expiry: string;
  cvc: string;
};

export type PaymentOutcome =
  { ok: true; reference: string; method: string } | { ok: false; reason: string; method: string };

export function luhnValid(cardNumber: string): boolean {
  const digits = cardNumber.replace(/\D/g, "");
  if (digits.length < 12 || digits.length > 19) return false;

  let sum = 0;
  let double = false;
  for (let index = digits.length - 1; index >= 0; index -= 1) {
    let digit = Number(digits[index]);
    if (double) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    double = !double;
  }
  return sum % 10 === 0;
}

export function expiryIsFuture(expiry: string, now = new Date()): boolean {
  const match = /^(\d{2})\s*\/\s*(\d{2})$/.exec(expiry.trim());
  if (!match) return false;

  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;

  // A card is valid through the last day of its expiry month.
  const endOfMonth = new Date(Date.UTC(year, month, 1));
  return endOfMonth.getTime() > now.getTime();
}

/**
 * Sandbox payment provider.
 *
 * This simulates the external gateway described in the SRS. Card details are
 * validated and then discarded — they are never persisted or logged. Swap this
 * function for a real provider client without touching the order flow.
 */
export async function chargeCard(input: {
  amountCents: number;
  currency: string;
  orderNumber: string;
  card: CardDetails;
}): Promise<PaymentOutcome> {
  const digits = input.card.cardNumber.replace(/\D/g, "");
  const declineCard = SANDBOX_CARDS.decline.replace(/\D/g, "");
  const method = `card ···· ${digits.slice(-4)}`;

  if (input.amountCents <= 0) {
    return { ok: false, reason: "The payment amount is invalid.", method };
  }

  if (!luhnValid(digits)) {
    return { ok: false, reason: "The card number is invalid.", method };
  }

  if (!expiryIsFuture(input.card.expiry)) {
    return { ok: false, reason: "The card has expired.", method };
  }

  if (digits === declineCard) {
    return {
      ok: false,
      reason: "The card was declined by the issuing bank.",
      method,
    };
  }

  return {
    ok: true,
    method,
    reference: `SBX-${new Date().getUTCFullYear()}-${randomBytes(5).toString("hex").toUpperCase()}`,
  };
}
