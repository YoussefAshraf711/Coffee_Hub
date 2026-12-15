"use client";

import Link from "next/link";
import { useActionState } from "react";

import { FormAlert } from "@/components/admin/form-alert";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialActionResult, type ActionResult } from "@/lib/forms";

export function FlavorCategoryForm({
  action,
  defaults,
  categoryId,
  submitLabel,
}: {
  action: (previous: ActionResult, formData: FormData) => Promise<ActionResult>;
  defaults?: {
    name: string;
    slug: string;
    description: string;
    color: string;
    sortOrder: number;
  };
  categoryId?: number;
  submitLabel: string;
}) {
  const [state, formAction] = useActionState(action, initialActionResult);

  return (
    <form action={formAction} className="space-y-5">
      {categoryId ? <input type="hidden" name="categoryId" value={categoryId} /> : null}
      <FormAlert state={state} />

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Family name" htmlFor="name" error={state.errors?.name}>
          <Input
            id="name"
            name="name"
            defaultValue={defaults?.name}
            placeholder="Fruity"
            required
          />
        </Field>
        <Field
          label="Slug"
          htmlFor="slug"
          hint={defaults ? "Leave blank to keep current" : "Auto-generated if blank"}
          error={state.errors?.slug}
        >
          <Input id="slug" name="slug" defaultValue={defaults?.slug} placeholder="fruity" />
        </Field>
      </div>

      <Field
        label="Description"
        htmlFor="description"
        hint="10–500 characters"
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

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Wheel colour" htmlFor="color" error={state.errors?.color}>
          <div className="flex items-center gap-2">
            <input
              type="color"
              aria-label="Pick wheel colour"
              defaultValue={defaults?.color ?? "#b4552d"}
              onChange={(event) => {
                const input = document.getElementById("color") as HTMLInputElement | null;
                if (input) input.value = event.target.value;
              }}
              className="border-bean-900/15 h-11 w-12 cursor-pointer rounded-xl border bg-white/80 p-1"
            />
            <Input id="color" name="color" defaultValue={defaults?.color ?? "#b4552d"} required />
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

      <div className="border-bean-900/8 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <Link
          href="/admin/flavor"
          className="text-bean-500 hover:text-bean-900 text-sm font-medium transition-colors"
        >
          Cancel
        </Link>
        <SubmitButton pendingText="Saving…">{submitLabel}</SubmitButton>
      </div>
    </form>
  );
}

export function FlavorNoteForm({
  action,
  categories,
  defaults,
  noteId,
  submitLabel,
}: {
  action: (previous: ActionResult, formData: FormData) => Promise<ActionResult>;
  categories: { id: number; name: string }[];
  defaults?: {
    name: string;
    slug: string;
    description: string;
    categoryId: number;
    sortOrder: number;
  };
  noteId?: number;
  submitLabel: string;
}) {
  const [state, formAction] = useActionState(action, initialActionResult);

  return (
    <form action={formAction} className="space-y-5">
      {noteId ? <input type="hidden" name="noteId" value={noteId} /> : null}
      <FormAlert state={state} />

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Note name" htmlFor="name" error={state.errors?.name}>
          <Input
            id="name"
            name="name"
            defaultValue={defaults?.name}
            placeholder="Jasmine"
            required
          />
        </Field>
        <Field
          label="Slug"
          htmlFor="slug"
          hint={defaults ? "Leave blank to keep current" : "Auto-generated if blank"}
          error={state.errors?.slug}
        >
          <Input id="slug" name="slug" defaultValue={defaults?.slug} placeholder="jasmine" />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Flavor family" htmlFor="categoryId" error={state.errors?.categoryId}>
          <Select
            id="categoryId"
            name="categoryId"
            defaultValue={defaults?.categoryId ?? ""}
            required
          >
            <option value="" disabled>
              Choose a family
            </option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </Select>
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

      <Field
        label="Description"
        htmlFor="description"
        hint="Optional — what this note tastes like"
        error={state.errors?.description}
      >
        <Textarea
          id="description"
          name="description"
          defaultValue={defaults?.description}
          className="min-h-24"
        />
      </Field>

      <div className="border-bean-900/8 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <Link
          href="/admin/flavor"
          className="text-bean-500 hover:text-bean-900 text-sm font-medium transition-colors"
        >
          Cancel
        </Link>
        <SubmitButton pendingText="Saving…">{submitLabel}</SubmitButton>
      </div>
    </form>
  );
}
