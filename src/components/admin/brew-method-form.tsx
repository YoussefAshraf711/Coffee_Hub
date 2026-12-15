"use client";

import Link from "next/link";
import { useActionState } from "react";

import { FormAlert } from "@/components/admin/form-alert";
import { Field, Input, Textarea } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialActionResult, type ActionResult } from "@/lib/forms";

export function BrewMethodForm({
  action,
  defaults,
  methodId,
  submitLabel,
}: {
  action: (previous: ActionResult, formData: FormData) => Promise<ActionResult>;
  defaults?: {
    name: string;
    slug: string;
    description: string;
    waterTempC: number;
    ratio: string;
    extractionTime: string;
    sortOrder: number;
  };
  methodId?: number;
  submitLabel: string;
}) {
  const [state, formAction] = useActionState(action, initialActionResult);

  return (
    <form action={formAction} className="space-y-5">
      {methodId ? <input type="hidden" name="methodId" value={methodId} /> : null}
      <FormAlert state={state} />

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Brewing tool" htmlFor="name" error={state.errors?.name}>
          <Input
            id="name"
            name="name"
            defaultValue={defaults?.name}
            placeholder="V60 pour-over"
            required
          />
        </Field>
        <Field
          label="Slug"
          htmlFor="slug"
          hint={defaults ? "Leave blank to keep current" : "Auto-generated if blank"}
          error={state.errors?.slug}
        >
          <Input id="slug" name="slug" defaultValue={defaults?.slug} placeholder="v60" />
        </Field>
      </div>

      <Field
        label="Description"
        htmlFor="description"
        hint="20–1000 characters"
        error={state.errors?.description}
      >
        <Textarea
          id="description"
          name="description"
          defaultValue={defaults?.description}
          className="min-h-28"
          required
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-4">
        <Field label="Water temp (°C)" htmlFor="waterTempC" error={state.errors?.waterTempC}>
          <Input
            id="waterTempC"
            name="waterTempC"
            type="number"
            min="60"
            max="100"
            defaultValue={defaults?.waterTempC ?? 93}
            required
          />
        </Field>
        <Field label="Ratio" htmlFor="ratio" error={state.errors?.ratio}>
          <Input
            id="ratio"
            name="ratio"
            defaultValue={defaults?.ratio}
            placeholder="1:16"
            required
          />
        </Field>
        <Field
          label="Extraction time"
          htmlFor="extractionTime"
          error={state.errors?.extractionTime}
        >
          <Input
            id="extractionTime"
            name="extractionTime"
            defaultValue={defaults?.extractionTime}
            placeholder="2:30–3:00"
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
      </div>

      <div className="border-bean-900/8 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <Link
          href="/admin/brewing"
          className="text-bean-500 hover:text-bean-900 text-sm font-medium transition-colors"
        >
          Cancel
        </Link>
        <SubmitButton pendingText="Saving…">{submitLabel}</SubmitButton>
      </div>
    </form>
  );
}
