import {
  FREE_SHIPPING_THRESHOLD_CENTS,
  MAX_ITEM_QUANTITY,
  SHIPPING_FLAT_CENTS,
  WEIGHT_OPTIONS,
  type WeightOption,
} from "@/lib/constants";

export function isWeightOption(value: number): value is WeightOption {
  return (WEIGHT_OPTIONS as readonly number[]).includes(value);
}

/** Price for one bag at the requested weight, in cents. */
export function unitPriceCents(pricePer250gCents: number, weightGrams: number): number {
  if (pricePer250gCents < 0) throw new Error("Price cannot be negative");
  if (!isWeightOption(weightGrams)) throw new Error("Unsupported weight option");
  return Math.round((pricePer250gCents * weightGrams) / 250);
}

export function lineTotalCents(unitPrice: number, quantity: number): number {
  if (unitPrice < 0) throw new Error("Unit price cannot be negative");
  if (!Number.isInteger(quantity) || quantity < 1) throw new Error("Quantity must be positive");
  return unitPrice * quantity;
}

export function clampQuantity(quantity: number): number {
  return Math.min(Math.max(Math.trunc(quantity), 1), MAX_ITEM_QUANTITY);
}

export function shippingCents(subtotalCents: number): number {
  if (subtotalCents <= 0) return 0;
  return subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS ? 0 : SHIPPING_FLAT_CENTS;
}

export type PricedLine = {
  unitPriceCents: number;
  quantity: number;
};

export function totalsFromLines(lines: PricedLine[]): {
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  itemCount: number;
} {
  const subtotalCents = lines.reduce(
    (sum, line) => sum + lineTotalCents(line.unitPriceCents, line.quantity),
    0,
  );
  const shipping = shippingCents(subtotalCents);
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);
  return {
    subtotalCents,
    shippingCents: shipping,
    totalCents: subtotalCents + shipping,
    itemCount,
  };
}
