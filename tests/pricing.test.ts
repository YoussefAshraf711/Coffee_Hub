import { describe, expect, it } from "vitest";

import {
  clampQuantity,
  isWeightOption,
  lineTotalCents,
  shippingCents,
  totalsFromLines,
  unitPriceCents,
} from "@/lib/pricing";

describe("unitPriceCents", () => {
  it("scales the 250g base price linearly", () => {
    expect(unitPriceCents(2000, 250)).toBe(2000);
    expect(unitPriceCents(2000, 500)).toBe(4000);
    expect(unitPriceCents(2000, 1000)).toBe(8000);
  });

  it("rounds to the nearest cent", () => {
    expect(unitPriceCents(1999, 500)).toBe(3998);
    expect(unitPriceCents(1999, 1000)).toBe(7996);
    expect(unitPriceCents(2001, 500)).toBe(4002);
  });

  it("rejects negative prices and unsupported weights", () => {
    expect(() => unitPriceCents(-1, 250)).toThrow(/negative/);
    expect(() => unitPriceCents(2000, 333)).toThrow(/Unsupported weight/);
  });

  it("recognises only the three supported weights", () => {
    expect(isWeightOption(250)).toBe(true);
    expect(isWeightOption(500)).toBe(true);
    expect(isWeightOption(1000)).toBe(true);
    expect(isWeightOption(750)).toBe(false);
  });
});

describe("line totals and quantities", () => {
  it("multiplies unit price by quantity", () => {
    expect(lineTotalCents(2250, 3)).toBe(6750);
  });

  it("rejects non-positive or fractional quantities", () => {
    expect(() => lineTotalCents(2250, 0)).toThrow(/positive/);
    expect(() => lineTotalCents(2250, 1.5)).toThrow(/positive/);
  });

  it("clamps quantities into the allowed range", () => {
    expect(clampQuantity(0)).toBe(1);
    expect(clampQuantity(-4)).toBe(1);
    expect(clampQuantity(3.9)).toBe(3);
    expect(clampQuantity(99)).toBe(12);
  });
});

describe("shippingCents", () => {
  it("charges nothing for empty or free-threshold orders", () => {
    expect(shippingCents(0)).toBe(0);
    expect(shippingCents(6000)).toBe(0);
    expect(shippingCents(12000)).toBe(0);
  });

  it("charges the flat rate below the threshold", () => {
    expect(shippingCents(1)).toBe(500);
    expect(shippingCents(5999)).toBe(500);
  });
});

describe("totalsFromLines", () => {
  it("sums lines, applies shipping, and counts items", () => {
    const totals = totalsFromLines([
      { unitPriceCents: 2200, quantity: 2 },
      { unitPriceCents: 1800, quantity: 1 },
    ]);

    expect(totals).toEqual({
      subtotalCents: 6200,
      shippingCents: 0,
      totalCents: 6200,
      itemCount: 3,
    });
  });

  it("adds shipping when the subtotal is below the threshold", () => {
    const totals = totalsFromLines([{ unitPriceCents: 1900, quantity: 2 }]);

    expect(totals.subtotalCents).toBe(3800);
    expect(totals.shippingCents).toBe(500);
    expect(totals.totalCents).toBe(4300);
  });
});
