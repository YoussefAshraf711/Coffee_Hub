"use client";

import { useActionState } from "react";
import { AlertCircle } from "lucide-react";

import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { GRIND_META, GRIND_SIZES, ROAST_LEVELS, ROAST_META, WEIGHT_OPTIONS } from "@/lib/constants";
import { initialActionResult, type ActionResult } from "@/lib/forms";

type ProfileDefaults = {
  name: string;
  productId: number;
  brewMethodId: number;
  roastLevel: (typeof ROAST_LEVELS)[number];
  grindSize: (typeof GRIND_SIZES)[number];
  weightGrams: number;
  notes: string | null;
};

export function CoffeeProfileForm({
  action,
  products,
  brewMethods,
  defaults,
  profileId,
  submitLabel,
}: {
  action: (previous: ActionResult, formData: FormData) => Promise<ActionResult>;
  products: { id: number; name: string; originCountry: string }[];
  brewMethods: { id: number; name: string }[];
  defaults?: ProfileDefaults;
  profileId?: number;
  submitLabel: string;
}) {
  const [state, formAction] = useActionState(action, initialActionResult);

  return (
    <form action={formAction} className="space-y-4">
      {profileId ? <input type="hidden" name="profileId" value={profileId} /> : null}

      {state.status === "error" ? (
        <div className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>{state.message}</p>
        </div>
      ) : null}

      <Field
        label="Profile name"
        htmlFor="name"
        hint="e.g. “Sunday V60”"
        error={state.errors?.name}
      >
        <Input
          id="name"
          name="name"
          defaultValue={defaults?.name}
          placeholder="Sunday V60"
          required
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Coffee" htmlFor="productId" error={state.errors?.productId}>
          <Select id="productId" name="productId" defaultValue={defaults?.productId ?? ""} required>
            <option value="" disabled>
              Choose a coffee
            </option>
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name} — {product.originCountry}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Brewing tool" htmlFor="brewMethodId" error={state.errors?.brewMethodId}>
          <Select
            id="brewMethodId"
            name="brewMethodId"
            defaultValue={defaults?.brewMethodId ?? ""}
            required
          >
            <option value="" disabled>
              Choose a tool
            </option>
            {brewMethods.map((method) => (
              <option key={method.id} value={method.id}>
                {method.name}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Roast level" htmlFor="roastLevel" error={state.errors?.roastLevel}>
          <Select id="roastLevel" name="roastLevel" defaultValue={defaults?.roastLevel ?? "MEDIUM"}>
            {ROAST_LEVELS.map((level) => (
              <option key={level} value={level}>
                {ROAST_META[level].label}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Grind" htmlFor="grindSize" error={state.errors?.grindSize}>
          <Select id="grindSize" name="grindSize" defaultValue={defaults?.grindSize ?? "MEDIUM"}>
            {GRIND_SIZES.map((grind) => (
              <option key={grind} value={grind}>
                {GRIND_META[grind].label}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Bag weight" htmlFor="weightGrams" error={state.errors?.weightGrams}>
          <Select id="weightGrams" name="weightGrams" defaultValue={defaults?.weightGrams ?? 250}>
            {WEIGHT_OPTIONS.map((weight) => (
              <option key={weight} value={weight}>
                {weight}g
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <Field
        label="Notes"
        htmlFor="notes"
        hint="Optional — recipe details, water, memories"
        error={state.errors?.notes}
      >
        <Textarea
          id="notes"
          name="notes"
          defaultValue={defaults?.notes ?? ""}
          maxLength={500}
          placeholder="18g in, 300g out, 2:45. Best on a slow morning."
          className="min-h-24"
        />
      </Field>

      <SubmitButton pendingText="Saving…">{submitLabel}</SubmitButton>
    </form>
  );
}
