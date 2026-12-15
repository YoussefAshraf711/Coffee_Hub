"use client";

import { useActionState } from "react";
import { CheckCircle2, Wand2 } from "lucide-react";

import { FormAlert } from "@/components/admin/form-alert";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import {
  DRINK_STYLE_LABELS,
  DRINK_STYLES,
  GRIND_META,
  GRIND_SIZES,
  ROAST_LEVELS,
  ROAST_META,
  type DrinkStyle,
  type FlavorPref,
  type GrindSize,
  type RoastLevel,
} from "@/lib/constants";
import { initialActionResult, type ActionResult } from "@/lib/forms";

export type WizardRuleDefaults = {
  id: number;
  brewMethod: string;
  drinkStyle: DrinkStyle;
  flavorPref: FlavorPref;
  originId: number;
  productId: number | null;
  roastLevel: RoastLevel;
  grindSize: GrindSize;
  rationale: string;
  priority: number;
};

const FLAVOR_LABELS: Record<FlavorPref, string> = {
  FRUITY_ACIDIC: "Fruity & acidic",
  CLASSIC: "Classic & comforting",
};

export function WizardRuleForm({
  action,
  rule,
  origins,
  products,
}: {
  action: (previous: ActionResult, formData: FormData) => Promise<ActionResult>;
  rule: WizardRuleDefaults;
  origins: { id: number; country: string }[];
  products: { id: number; name: string; originId: number; origin: { country: string } }[];
}) {
  const [state, formAction] = useActionState(action, initialActionResult);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="ruleId" value={rule.id} />
      {state.status === "success" ? (
        <div className="border-sage-200 bg-sage-50 text-sage-800 flex items-start gap-2 rounded-xl border px-3 py-2 text-xs">
          <CheckCircle2 className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          <p>{state.message}</p>
        </div>
      ) : null}
      <FormAlert state={state} />

      <div className="bg-cream-100/70 text-bean-500 rounded-xl px-3 py-2 text-xs">
        <span className="text-bean-800 font-semibold">{rule.brewMethod}</span>
        {` + ${DRINK_STYLE_LABELS[rule.drinkStyle]} + ${FLAVOR_LABELS[rule.flavorPref]}`}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Origin" htmlFor={`origin-${rule.id}`} error={state.errors?.originId}>
          <Select id={`origin-${rule.id}`} name="originId" defaultValue={rule.originId} required>
            {origins.map((origin) => (
              <option key={origin.id} value={origin.id}>
                {origin.country}
              </option>
            ))}
          </Select>
        </Field>
        <Field
          label="Featured product"
          htmlFor={`product-${rule.id}`}
          hint="Optional"
          error={state.errors?.productId}
        >
          <Select id={`product-${rule.id}`} name="productId" defaultValue={rule.productId ?? ""}>
            <option value="">Use origin fallback</option>
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name} — {product.origin.country}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Roast" htmlFor={`roast-${rule.id}`} error={state.errors?.roastLevel}>
          <Select id={`roast-${rule.id}`} name="roastLevel" defaultValue={rule.roastLevel}>
            {ROAST_LEVELS.map((level) => (
              <option key={level} value={level}>
                {ROAST_META[level].label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Grind" htmlFor={`grind-${rule.id}`} error={state.errors?.grindSize}>
          <Select id={`grind-${rule.id}`} name="grindSize" defaultValue={rule.grindSize}>
            {GRIND_SIZES.map((grind) => (
              <option key={grind} value={grind}>
                {GRIND_META[grind].label}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <Field label="Rationale" htmlFor={`rationale-${rule.id}`} error={state.errors?.rationale}>
        <Textarea
          id={`rationale-${rule.id}`}
          name="rationale"
          defaultValue={rule.rationale}
          className="min-h-20 text-sm"
          required
        />
      </Field>

      <div className="grid gap-3 sm:grid-cols-[8rem_1fr] sm:items-end">
        <Field label="Priority" htmlFor={`priority-${rule.id}`} error={state.errors?.priority}>
          <Input
            id={`priority-${rule.id}`}
            name="priority"
            type="number"
            min="0"
            max="99"
            defaultValue={rule.priority}
          />
        </Field>
        <div className="flex justify-end">
          <SubmitButton size="sm" pendingText="Saving…">
            <Wand2 className="size-3.5" aria-hidden="true" />
            Save rule
          </SubmitButton>
        </div>
      </div>
    </form>
  );
}

// Keep the drink-style select available for future rule creation flows.
export function DrinkStyleOptions() {
  return DRINK_STYLES.map((style) => (
    <option key={style} value={style}>
      {DRINK_STYLE_LABELS[style]}
    </option>
  ));
}
