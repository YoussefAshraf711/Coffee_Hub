"use client";

import { useActionState, useEffect, useState } from "react";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { toast } from "sonner";

import { addToCartAction } from "@/actions/cart";
import { Field, Select } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import {
  GRIND_META,
  GRIND_SIZES,
  MAX_ITEM_QUANTITY,
  ROAST_LEVELS,
  ROAST_META,
  WEIGHT_OPTIONS,
  type GrindSize,
  type RoastLevel,
  type WeightOption,
} from "@/lib/constants";
import { initialActionResult } from "@/lib/forms";
import { formatMoney } from "@/lib/format";
import { unitPriceCents } from "@/lib/pricing";
import { cn } from "@/lib/utils";

export function ProductPurchaseForm({
  product,
}: {
  product: {
    id: number;
    name: string;
    pricePer250gCents: number;
    roastLevel: RoastLevel;
    allowRoastCustomization: boolean;
    isAvailable: boolean;
  };
}) {
  const [weight, setWeight] = useState<WeightOption>(250);
  const [grind, setGrind] = useState<GrindSize>("WHOLE_BEAN");
  const [roast, setRoast] = useState<RoastLevel>(product.roastLevel);
  const [quantity, setQuantity] = useState(1);

  const [state, formAction] = useActionState(
    async (previous: typeof initialActionResult, formData: FormData) => {
      const result = await addToCartAction(previous, formData);
      if (result.status === "success") setQuantity(1);
      return result;
    },
    initialActionResult,
  );

  const unit = unitPriceCents(product.pricePer250gCents, weight);
  const total = unit * quantity;

  useEffect(() => {
    if (state.status === "success" && state.message) {
      toast.success(state.message);
    }
  }, [state]);

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="productId" value={product.id} />
      <input type="hidden" name="weightGrams" value={weight} />
      <input type="hidden" name="quantity" value={quantity} />

      <fieldset>
        <legend className="text-bean-800 text-sm font-semibold">Bag size</legend>
        <div className="mt-2 flex gap-2">
          {WEIGHT_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setWeight(option)}
              aria-pressed={weight === option}
              className={cn(
                "flex flex-1 flex-col items-center rounded-xl border px-3 py-2.5 text-sm transition-colors",
                weight === option
                  ? "border-bean-950 bg-bean-950 text-cream-50"
                  : "border-bean-900/15 text-bean-600 hover:border-bean-900/30 bg-white/60",
              )}
            >
              <span className="font-semibold">{option}g</span>
              <span
                className={cn(
                  "mt-0.5 text-[0.65rem]",
                  weight === option ? "text-cream-300" : "text-bean-400",
                )}
              >
                {formatMoney(unitPriceCents(product.pricePer250gCents, option))}
              </span>
            </button>
          ))}
        </div>
      </fieldset>

      <Field label="Grind" htmlFor="grindSize">
        <Select
          id="grindSize"
          name="grindSize"
          value={grind}
          onChange={(event) => setGrind(event.target.value as GrindSize)}
        >
          {GRIND_SIZES.map((option) => (
            <option key={option} value={option}>
              {GRIND_META[option].label}
            </option>
          ))}
        </Select>
        <p className="text-bean-400 text-xs leading-relaxed">{GRIND_META[grind].description}</p>
      </Field>

      {product.allowRoastCustomization ? (
        <Field label="Roast level" htmlFor="roastLevel">
          <Select
            id="roastLevel"
            name="roastLevel"
            value={roast}
            onChange={(event) => setRoast(event.target.value as RoastLevel)}
          >
            {ROAST_LEVELS.map((option) => (
              <option key={option} value={option}>
                {ROAST_META[option].label}
              </option>
            ))}
          </Select>
          <p className="text-bean-400 text-xs leading-relaxed">{ROAST_META[roast].description}</p>
        </Field>
      ) : (
        <>
          <input type="hidden" name="roastLevel" value={product.roastLevel} />
          <p className="bg-cream-100 text-bean-500 rounded-xl px-3 py-2 text-xs leading-relaxed">
            This coffee is roasted only at {ROAST_META[product.roastLevel].label.toLowerCase()} to
            protect its character.
          </p>
        </>
      )}

      <div className="border-bean-900/10 flex flex-wrap items-end justify-between gap-4 border-t pt-4">
        <div>
          <p className="text-bean-400 text-[0.65rem] font-medium tracking-wider uppercase">
            Quantity
          </p>
          <div className="border-bean-900/15 mt-1.5 inline-flex items-center rounded-full border bg-white/60">
            <button
              type="button"
              onClick={() => setQuantity((value) => Math.max(1, value - 1))}
              disabled={quantity <= 1}
              className="text-bean-600 hover:bg-cream-100 flex size-9 items-center justify-center rounded-l-full transition-colors disabled:opacity-40"
              aria-label="Decrease quantity"
            >
              <Minus className="size-3.5" aria-hidden="true" />
            </button>
            <span
              className="min-w-8 text-center text-sm font-semibold tabular-nums"
              aria-live="polite"
            >
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((value) => Math.min(MAX_ITEM_QUANTITY, value + 1))}
              disabled={quantity >= MAX_ITEM_QUANTITY}
              className="text-bean-600 hover:bg-cream-100 flex size-9 items-center justify-center rounded-r-full transition-colors disabled:opacity-40"
              aria-label="Increase quantity"
            >
              <Plus className="size-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="text-right">
          <p className="text-bean-400 text-[0.65rem] font-medium tracking-wider uppercase">Total</p>
          <p className="text-bean-950 text-2xl font-semibold" aria-live="polite">
            {formatMoney(total)}
          </p>
        </div>
      </div>

      {state.status === "error" && state.message ? (
        <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
          {state.message}
        </p>
      ) : null}

      <SubmitButton
        size="lg"
        pendingText="Adding to bag…"
        className="w-full"
        disabled={!product.isAvailable}
      >
        <ShoppingBag className="size-4" aria-hidden="true" />
        {product.isAvailable ? "Add to bag" : "Currently out of stock"}
      </SubmitButton>
    </form>
  );
}
