import { describe, expect, it } from "vitest";

import {
  addToCartSchema,
  cardPaymentSchema,
  changePasswordSchema,
  checkoutSchema,
  coffeeProfileSchema,
  registerSchema,
  reportSchema,
  resetPasswordSchema,
  reviewSchema,
  wizardAnswersSchema,
} from "@/lib/validation";

describe("registerSchema", () => {
  it("normalises the email and trims the name", () => {
    const parsed = registerSchema.parse({
      name: "  Omar Nasser ",
      email: "  Omar@Example.COM ",
      password: "Coffee123!",
      phone: "  +1 503 555 0100 ",
    });

    expect(parsed.name).toBe("Omar Nasser");
    expect(parsed.email).toBe("omar@example.com");
    expect(parsed.phone).toBe("+1 503 555 0100");
  });

  it("turns an empty phone into undefined", () => {
    const parsed = registerSchema.parse({
      name: "Omar",
      email: "omar@example.com",
      password: "Coffee123!",
      phone: "   ",
    });
    expect(parsed.phone).toBeUndefined();
  });

  it("rejects short passwords, passwords without a digit, and bad emails", () => {
    const base = { name: "Omar Nasser", email: "omar@example.com", password: "Coffee123!" };

    expect(registerSchema.safeParse({ ...base, password: "Cof1" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, password: "CoffeeTime" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, password: "12345678" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, email: "not-an-email" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, name: "A" }).success).toBe(false);
  });
});

describe("password reset and change schemas", () => {
  it("requires matching passwords", () => {
    const result = resetPasswordSchema.safeParse({
      token: "a".repeat(32),
      password: "Coffee123!",
      confirmPassword: "Coffee124!",
    });
    expect(result.success).toBe(false);

    expect(
      resetPasswordSchema.safeParse({
        token: "a".repeat(32),
        password: "Coffee123!",
        confirmPassword: "Coffee123!",
      }).success,
    ).toBe(true);
  });

  it("validates a password change against the same strength rules", () => {
    expect(
      changePasswordSchema.safeParse({
        currentPassword: "Coffee123!",
        newPassword: "weak",
        confirmPassword: "weak",
      }).success,
    ).toBe(false);
  });
});

describe("addToCartSchema", () => {
  const base = {
    productId: "4",
    grindSize: "MEDIUM",
    roastLevel: "MEDIUM",
    weightGrams: "500",
    quantity: "2",
  };

  it("coerces form strings into numbers", () => {
    const parsed = addToCartSchema.parse(base);
    expect(parsed.productId).toBe(4);
    expect(parsed.weightGrams).toBe(500);
    expect(parsed.quantity).toBe(2);
  });

  it("defaults quantity to one", () => {
    expect(addToCartSchema.parse({ ...base, quantity: undefined }).quantity).toBe(1);
  });

  it("rejects unsupported weights, quantities, and enum values", () => {
    expect(addToCartSchema.safeParse({ ...base, weightGrams: "333" }).success).toBe(false);
    expect(addToCartSchema.safeParse({ ...base, quantity: "0" }).success).toBe(false);
    expect(addToCartSchema.safeParse({ ...base, quantity: "13" }).success).toBe(false);
    expect(addToCartSchema.safeParse({ ...base, grindSize: "POWDER" }).success).toBe(false);
    expect(addToCartSchema.safeParse({ ...base, productId: "-1" }).success).toBe(false);
  });
});

describe("checkoutSchema", () => {
  it("requires a delivery address of at least 10 characters", () => {
    expect(
      checkoutSchema.safeParse({ deliveryAddress: "12 Juniper Court, Portland, OR" }).success,
    ).toBe(true);
    expect(checkoutSchema.safeParse({ deliveryAddress: "Short" }).success).toBe(false);
  });

  it("turns blank notes into undefined", () => {
    const parsed = checkoutSchema.parse({
      deliveryAddress: "12 Juniper Court, Portland, OR",
      notes: "   ",
    });
    expect(parsed.notes).toBeUndefined();
  });
});

describe("cardPaymentSchema", () => {
  it("strips spaces from the card number", () => {
    const parsed = cardPaymentSchema.parse({
      nameOnCard: "Omar Nasser",
      cardNumber: "4242 4242 4242 4242",
      expiry: "12/40",
      cvc: "123",
    });
    expect(parsed.cardNumber).toBe("4242424242424242");
  });

  it("accepts the MM/YY format with a slash", () => {
    for (const expiry of ["01/30", "12 / 40", "09/99"]) {
      expect(
        cardPaymentSchema.safeParse({
          nameOnCard: "Omar Nasser",
          cardNumber: "4242424242424242",
          expiry,
          cvc: "123",
        }).success,
      ).toBe(true);
    }
  });

  it("rejects malformed card details", () => {
    const base = {
      nameOnCard: "Omar Nasser",
      cardNumber: "4242424242424242",
      expiry: "12/40",
      cvc: "123",
    };

    expect(cardPaymentSchema.safeParse({ ...base, cardNumber: "4242" }).success).toBe(false);
    expect(
      cardPaymentSchema.safeParse({ ...base, cardNumber: "4242 4242 4242 abcd" }).success,
    ).toBe(false);
    expect(cardPaymentSchema.safeParse({ ...base, expiry: "13/40" }).success).toBe(false);
    expect(cardPaymentSchema.safeParse({ ...base, expiry: "1/40" }).success).toBe(false);
    expect(cardPaymentSchema.safeParse({ ...base, cvc: "12" }).success).toBe(false);
    expect(cardPaymentSchema.safeParse({ ...base, cvc: "12a" }).success).toBe(false);
  });
});

describe("reviewSchema", () => {
  it("requires a rating between 1 and 5", () => {
    expect(reviewSchema.safeParse({ productId: "1", rating: "5" }).success).toBe(true);
    expect(reviewSchema.safeParse({ productId: "1", rating: "0" }).success).toBe(false);
    expect(reviewSchema.safeParse({ productId: "1", rating: "6" }).success).toBe(false);
  });
});

describe("coffeeProfileSchema", () => {
  it("accepts a complete profile", () => {
    expect(
      coffeeProfileSchema.safeParse({
        name: "Morning V60",
        productId: "2",
        brewMethodId: "3",
        roastLevel: "LIGHT",
        grindSize: "MEDIUM",
        weightGrams: "250",
        notes: "A little finer than usual.",
      }).success,
    ).toBe(true);
  });

  it("requires a coffee and a brewing tool", () => {
    const base = {
      name: "Morning V60",
      productId: "2",
      brewMethodId: "3",
      roastLevel: "LIGHT",
      grindSize: "MEDIUM",
      weightGrams: "250",
    };
    expect(coffeeProfileSchema.safeParse({ ...base, productId: "" }).success).toBe(false);
    expect(coffeeProfileSchema.safeParse({ ...base, brewMethodId: "0" }).success).toBe(false);
  });
});

describe("wizardAnswersSchema", () => {
  it("accepts the three wizard answers", () => {
    expect(
      wizardAnswersSchema.safeParse({
        brewMethodId: "2",
        drinkStyle: "BLACK",
        flavorPref: "FRUITY_ACIDIC",
      }).success,
    ).toBe(true);
  });

  it("rejects unknown drink styles and flavor preferences", () => {
    expect(
      wizardAnswersSchema.safeParse({
        brewMethodId: "2",
        drinkStyle: "WITH_ICE",
        flavorPref: "FRUITY_ACIDIC",
      }).success,
    ).toBe(false);
    expect(
      wizardAnswersSchema.safeParse({
        brewMethodId: "2",
        drinkStyle: "BLACK",
        flavorPref: "SWEET",
      }).success,
    ).toBe(false);
  });
});

describe("reportSchema", () => {
  it("accepts a valid date range", () => {
    expect(
      reportSchema.safeParse({ type: "SALES", start: "2026-11-01", end: "2026-12-01" }).success,
    ).toBe(true);
    expect(
      reportSchema.safeParse({ type: "SALES", start: "2026-12-01", end: "2026-12-01" }).success,
    ).toBe(true);
  });

  it("rejects backwards and malformed ranges", () => {
    expect(
      reportSchema.safeParse({ type: "SALES", start: "2026-12-02", end: "2026-12-01" }).success,
    ).toBe(false);
    expect(
      reportSchema.safeParse({ type: "SALES", start: "01/12/2026", end: "2026-12-01" }).success,
    ).toBe(false);
    expect(
      reportSchema.safeParse({ type: "UNKNOWN", start: "2026-11-01", end: "2026-12-01" }).success,
    ).toBe(false);
  });
});
