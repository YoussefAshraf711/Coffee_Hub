"use client";

import Link from "next/link";
import { useActionState } from "react";
import { AlertCircle, Sparkles } from "lucide-react";

import { FormAlert } from "@/components/admin/form-alert";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { BEAN_TYPES, BEAN_TYPE_META, ROAST_LEVELS, ROAST_META } from "@/lib/constants";
import { initialActionResult, type ActionResult } from "@/lib/forms";

type Option = { id: number; name: string };
type OriginOption = { id: number; country: string; region: string | null };
type CategoryOption = {
  id: number;
  name: string;
  color: string;
  notes: Option[];
};

export type ProductDefaults = {
  name: string;
  slug: string;
  originId: number;
  beanType: (typeof BEAN_TYPES)[number];
  roastLevel: (typeof ROAST_LEVELS)[number];
  description: string;
  price: number;
  imageUrl: string;
  sortOrder: number;
  isAvailable: boolean;
  isFeatured: boolean;
  allowRoastCustomization: boolean;
  flavorNoteIds: number[];
};

export function ProductForm({
  action,
  origins,
  categories,
  defaults,
  productId,
  submitLabel,
}: {
  action: (previous: ActionResult, formData: FormData) => Promise<ActionResult>;
  origins: OriginOption[];
  categories: CategoryOption[];
  defaults?: ProductDefaults;
  productId?: number;
  submitLabel: string;
}) {
  const [state, formAction] = useActionState(action, initialActionResult);
  const selected = new Set(defaults?.flavorNoteIds ?? []);

  return (
    <form action={formAction} className="space-y-5">
      {productId ? <input type="hidden" name="productId" value={productId} /> : null}
      <FormAlert state={state} />

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Coffee name" htmlFor="name" error={state.errors?.name}>
          <Input
            id="name"
            name="name"
            defaultValue={defaults?.name}
            placeholder="Yirgacheffe Bloom"
            required
          />
        </Field>
        <Field
          label="Slug"
          htmlFor="slug"
          hint={defaults ? "Leave blank to keep current" : "Auto-generated if blank"}
          error={state.errors?.slug}
        >
          <Input
            id="slug"
            name="slug"
            defaultValue={defaults?.slug}
            placeholder="yirgacheffe-bloom"
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Origin" htmlFor="originId" error={state.errors?.originId}>
          <Select id="originId" name="originId" defaultValue={defaults?.originId ?? ""} required>
            <option value="" disabled>
              Choose an origin
            </option>
            {origins.map((origin) => (
              <option key={origin.id} value={origin.id}>
                {origin.country}
                {origin.region ? ` — ${origin.region}` : ""}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Species" htmlFor="beanType" error={state.errors?.beanType}>
          <Select id="beanType" name="beanType" defaultValue={defaults?.beanType ?? "ARABICA"}>
            {BEAN_TYPES.map((type) => (
              <option key={type} value={type}>
                {BEAN_TYPE_META[type].label}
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
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Price per 250g (USD)" htmlFor="price" error={state.errors?.price}>
          <Input
            id="price"
            name="price"
            type="number"
            min="0.5"
            max="500"
            step="0.01"
            defaultValue={defaults?.price ?? ""}
            placeholder="22.00"
            required
          />
        </Field>
        <Field label="Sort order" htmlFor="sortOrder" error={state.errors?.sortOrder}>
          <Input
            id="sortOrder"
            name="sortOrder"
            type="number"
            min="0"
            max="999"
            defaultValue={defaults?.sortOrder ?? 0}
          />
        </Field>
        <Field label="Image URL" htmlFor="imageUrl" hint="Optional" error={state.errors?.imageUrl}>
          <Input
            id="imageUrl"
            name="imageUrl"
            type="url"
            defaultValue={defaults?.imageUrl}
            placeholder="https://…"
          />
        </Field>
      </div>

      <Field
        label="Description"
        htmlFor="description"
        hint="20–2000 characters"
        error={state.errors?.description}
      >
        <Textarea
          id="description"
          name="description"
          defaultValue={defaults?.description}
          className="min-h-32"
          required
        />
      </Field>

      <fieldset>
        <legend className="text-bean-800 text-sm font-semibold">
          Availability & merchandising
        </legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {[
            {
              name: "isAvailable",
              label: "Available",
              hint: "Visible and orderable in the store",
              checked: defaults ? defaults.isAvailable : true,
            },
            {
              name: "isFeatured",
              label: "Featured",
              hint: "Shown on the homepage and first in lists",
              checked: defaults?.isFeatured ?? false,
            },
            {
              name: "allowRoastCustomization",
              label: "Roast choices",
              hint: "Customers may change the roast level",
              checked: defaults ? defaults.allowRoastCustomization : true,
            },
          ].map((item) => (
            <label
              key={item.name}
              className="border-bean-900/10 bg-cream-50/60 flex cursor-pointer items-start gap-2.5 rounded-xl border px-3 py-2.5"
            >
              <input
                type="checkbox"
                name={item.name}
                defaultChecked={item.checked}
                className="border-bean-900/25 accent-copper-600 mt-0.5 size-4 rounded"
              />
              <span>
                <span className="text-bean-800 block text-sm font-medium">{item.label}</span>
                <span className="text-bean-400 block text-[0.65rem] leading-snug">{item.hint}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="border-bean-900/8 bg-cream-50/60 rounded-2xl border p-4">
        <legend className="text-bean-800 flex items-center gap-1.5 px-1 text-sm font-semibold">
          <Sparkles className="text-copper-600 size-4" aria-hidden="true" />
          Tasting notes
        </legend>
        <p className="text-bean-400 mb-3 text-xs">
          Select every note that describes this coffee. These power the Flavor Wheel.
        </p>
        <div className="max-h-64 space-y-3 overflow-y-auto pr-1">
          {categories.map((category) => (
            <div key={category.id}>
              <p className="text-bean-400 flex items-center gap-1.5 text-[0.62rem] font-bold tracking-wider uppercase">
                <span
                  className="size-1.5 rounded-full"
                  style={{ backgroundColor: category.color }}
                  aria-hidden="true"
                />
                {category.name}
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {category.notes.map((note) => (
                  <label
                    key={note.id}
                    className="border-bean-900/10 text-bean-600 has-[:checked]:border-copper-500 has-[:checked]:bg-copper-50 has-[:checked]:text-copper-800 inline-flex cursor-pointer items-center gap-1.5 rounded-full border bg-white/70 px-2.5 py-1 text-xs transition-colors"
                  >
                    <input
                      type="checkbox"
                      name="flavorNoteIds"
                      value={note.id}
                      defaultChecked={selected.has(note.id)}
                      className="accent-copper-600 size-3"
                    />
                    {note.name}
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      </fieldset>

      {state.status === "error" && !state.message ? (
        <p className="flex items-center gap-1.5 text-sm text-red-700">
          <AlertCircle className="size-4" aria-hidden="true" />
          Please check the form.
        </p>
      ) : null}

      <div className="border-bean-900/8 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <Link
          href="/admin/products"
          className="text-bean-500 hover:text-bean-900 text-sm font-medium transition-colors"
        >
          Cancel
        </Link>
        <SubmitButton pendingText="Saving…">{submitLabel}</SubmitButton>
      </div>
    </form>
  );
}
