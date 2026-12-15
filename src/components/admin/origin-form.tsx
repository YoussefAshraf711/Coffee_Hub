"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Sparkles } from "lucide-react";

import { FormAlert } from "@/components/admin/form-alert";
import { Field, Input, Textarea } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialActionResult, type ActionResult } from "@/lib/forms";

type CategoryOption = {
  id: number;
  name: string;
  color: string;
  notes: { id: number; name: string }[];
};

export type OriginDefaults = {
  country: string;
  slug: string;
  region: string;
  summary: string;
  description: string;
  heritage: string;
  funFact: string;
  acidity: number;
  body: number;
  accent: string;
  sortOrder: number;
  flavorNoteIds: number[];
};

export function OriginForm({
  action,
  categories,
  defaults,
  originId,
  submitLabel,
}: {
  action: (previous: ActionResult, formData: FormData) => Promise<ActionResult>;
  categories: CategoryOption[];
  defaults?: OriginDefaults;
  originId?: number;
  submitLabel: string;
}) {
  const [state, formAction] = useActionState(action, initialActionResult);
  const selected = new Set(defaults?.flavorNoteIds ?? []);

  return (
    <form action={formAction} className="space-y-5">
      {originId ? <input type="hidden" name="originId" value={originId} /> : null}
      <FormAlert state={state} />

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Country" htmlFor="country" error={state.errors?.country}>
          <Input
            id="country"
            name="country"
            defaultValue={defaults?.country}
            placeholder="Ethiopia"
            required
          />
        </Field>
        <Field label="Region" htmlFor="region" hint="Optional" error={state.errors?.region}>
          <Input
            id="region"
            name="region"
            defaultValue={defaults?.region}
            placeholder="Yirgacheffe"
          />
        </Field>
        <Field
          label="Slug"
          htmlFor="slug"
          hint={defaults ? "Leave blank to keep current" : "Auto-generated if blank"}
          error={state.errors?.slug}
        >
          <Input id="slug" name="slug" defaultValue={defaults?.slug} placeholder="ethiopia" />
        </Field>
      </div>

      <Field
        label="One-line summary"
        htmlFor="summary"
        hint="20–300 characters, shown on cards"
        error={state.errors?.summary}
      >
        <Input
          id="summary"
          name="summary"
          defaultValue={defaults?.summary}
          placeholder="Tea-like, jasmine-scented, and luminous with stone fruit."
          required
        />
      </Field>

      <Field
        label="Description"
        htmlFor="description"
        hint="Separate paragraphs with a blank line"
        error={state.errors?.description}
      >
        <Textarea
          id="description"
          name="description"
          defaultValue={defaults?.description}
          className="min-h-40"
          required
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Heritage" htmlFor="heritage" hint="Optional" error={state.errors?.heritage}>
          <Textarea
            id="heritage"
            name="heritage"
            defaultValue={defaults?.heritage}
            className="min-h-28"
          />
        </Field>
        <Field
          label="Fun fact"
          htmlFor="funFact"
          hint="Optional, one short paragraph"
          error={state.errors?.funFact}
        >
          <Textarea
            id="funFact"
            name="funFact"
            defaultValue={defaults?.funFact}
            className="min-h-28"
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <Field label="Acidity (1–5)" htmlFor="acidity" error={state.errors?.acidity}>
          <Input
            id="acidity"
            name="acidity"
            type="number"
            min="1"
            max="5"
            defaultValue={defaults?.acidity ?? 3}
            required
          />
        </Field>
        <Field label="Body (1–5)" htmlFor="body" error={state.errors?.body}>
          <Input
            id="body"
            name="body"
            type="number"
            min="1"
            max="5"
            defaultValue={defaults?.body ?? 3}
            required
          />
        </Field>
        <Field label="Accent colour" htmlFor="accent" error={state.errors?.accent}>
          <div className="flex items-center gap-2">
            <input
              type="color"
              aria-label="Pick accent colour"
              defaultValue={defaults?.accent ?? "#b4552d"}
              onChange={(event) => {
                const input = document.getElementById("accent") as HTMLInputElement | null;
                if (input) input.value = event.target.value;
              }}
              className="border-bean-900/15 h-11 w-12 cursor-pointer rounded-xl border bg-white/80 p-1"
            />
            <Input
              id="accent"
              name="accent"
              defaultValue={defaults?.accent ?? "#b4552d"}
              placeholder="#b4552d"
              required
            />
          </div>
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
      </div>

      <fieldset className="border-bean-900/8 bg-cream-50/60 rounded-2xl border p-4">
        <legend className="text-bean-800 flex items-center gap-1.5 px-1 text-sm font-semibold">
          <Sparkles className="text-copper-600 size-4" aria-hidden="true" />
          Origin character
        </legend>
        <p className="text-bean-400 mb-3 text-xs">
          The notes that define this place, used in comparisons and origin pages.
        </p>
        <div className="max-h-56 space-y-3 overflow-y-auto pr-1">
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

      <div className="border-bean-900/8 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <Link
          href="/admin/origins"
          className="text-bean-500 hover:text-bean-900 text-sm font-medium transition-colors"
        >
          Cancel
        </Link>
        <SubmitButton pendingText="Saving…">{submitLabel}</SubmitButton>
      </div>
    </form>
  );
}
