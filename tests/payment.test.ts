import { describe, expect, it } from "vitest";

import { SANDBOX_CARDS } from "@/lib/constants";
import { chargeCard, expiryIsFuture, luhnValid } from "@/lib/payment";

const validCard = {
  nameOnCard: "Omar Nasser",
  cardNumber: "4242 4242 4242 4242",
  expiry: "12/40",
  cvc: "123",
};

describe("luhnValid", () => {
  it("accepts valid card numbers with or without separators", () => {
    expect(luhnValid("4242424242424242")).toBe(true);
    expect(luhnValid("4242 4242 4242 4242")).toBe(true);
    expect(luhnValid("5555-5555-5555-4444")).toBe(true);
  });

  it("rejects invalid lengths and checksums", () => {
    expect(luhnValid("4242")).toBe(false);
    expect(luhnValid("4242424242424243")).toBe(false);
    expect(luhnValid("1234567890123456")).toBe(false);
  });
});

describe("expiryIsFuture", () => {
  const now = new Date("2026-06-15T12:00:00Z");

  it("accepts the current month and future months", () => {
    expect(expiryIsFuture("06/26", now)).toBe(true);
    expect(expiryIsFuture("07/26", now)).toBe(true);
    expect(expiryIsFuture("01/40", now)).toBe(true);
  });

  it("rejects past months and malformed values", () => {
    expect(expiryIsFuture("05/26", now)).toBe(false);
    expect(expiryIsFuture("12/25", now)).toBe(false);
    expect(expiryIsFuture("13/30", now)).toBe(false);
    expect(expiryIsFuture("00/30", now)).toBe(false);
    expect(expiryIsFuture("6/26", now)).toBe(false);
    expect(expiryIsFuture("not-a-date", now)).toBe(false);
  });
});

describe("chargeCard (sandbox gateway)", () => {
  it("approves the sandbox success card and stores only a masked method", async () => {
    const outcome = await chargeCard({
      amountCents: 4500,
      currency: "USD",
      orderNumber: "CH-261201-0042",
      card: validCard,
    });

    expect(outcome.ok).toBe(true);
    if (outcome.ok) {
      expect(outcome.method).toBe("card ···· 4242");
      expect(outcome.reference).toMatch(/^SBX-\d{4}-[A-F0-9]{10}$/);
    }
  });

  it("declines the sandbox decline card without throwing", async () => {
    const outcome = await chargeCard({
      amountCents: 4500,
      currency: "USD",
      orderNumber: "CH-261201-0042",
      card: { ...validCard, cardNumber: SANDBOX_CARDS.decline },
    });

    expect(outcome.ok).toBe(false);
    if (!outcome.ok) {
      expect(outcome.reason).toMatch(/declined/i);
      expect(outcome.method).toBe("card ···· 0002");
    }
  });

  it("rejects invalid amounts before contacting the gateway", async () => {
    for (const amountCents of [0, -100]) {
      const outcome = await chargeCard({
        amountCents,
        currency: "USD",
        orderNumber: "CH-261201-0042",
        card: validCard,
      });
      expect(outcome.ok).toBe(false);
      if (!outcome.ok) expect(outcome.reason).toMatch(/amount/i);
    }
  });

  it("rejects bad card numbers and expired cards", async () => {
    const badNumber = await chargeCard({
      amountCents: 4500,
      currency: "USD",
      orderNumber: "CH-261201-0042",
      card: { ...validCard, cardNumber: "4242 4242 4242 4241" },
    });
    expect(badNumber.ok).toBe(false);
    if (!badNumber.ok) expect(badNumber.reason).toMatch(/invalid/i);

    const expired = await chargeCard({
      amountCents: 4500,
      currency: "USD",
      orderNumber: "CH-261201-0042",
      card: { ...validCard, expiry: "01/20" },
    });
    expect(expired.ok).toBe(false);
    if (!expired.ok) expect(expired.reason).toMatch(/expired/i);
  });

  it("never echoes the full card number in its outcome", async () => {
    const outcome = await chargeCard({
      amountCents: 4500,
      currency: "USD",
      orderNumber: "CH-261201-0042",
      card: validCard,
    });
    expect(JSON.stringify(outcome)).not.toContain("4242424242424242");
    expect(JSON.stringify(outcome)).not.toContain("123");
  });
});
