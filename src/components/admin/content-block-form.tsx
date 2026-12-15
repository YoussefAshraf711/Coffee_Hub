"use client";

import Link from "next/link";
import { useActionState } from "react";

import { FormAlert } from "@/components/admin/form-alert";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialActionResult, type ActionResult } from "@/lib/forms";

export function ContentBlockForm({
  action,
  defaults,
  blockId,
}: {
  action: (previous: ActionResult, formData: FormData) => Promise<ActionResult>;
  defaults: {
    title: string;
    body: string;
    group: string;
    sortOrder: number;
  };
  blockId: number;
}) {
  const [state, formAction] = useActionState(action, initialActionResult);

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="blockId" value={blockId} />
      <FormAlert state={state} />

      <div className="grid gap-4 sm:grid-cols-[1fr_10rem_8rem]">
        <Field label="Title" htmlFor="title" error={state.errors?.title}>
          <Input id="title" name="title" defaultValue={defaults.title} required />
        </Field>
        <Field label="Group" htmlFor="group" error={state.errors?.group}>
          <Select id="group" name="group" defaultValue={defaults.group}>
            <option value="learn">Learn</option>
            <option value="hub">Coffee Hub</option>
            <option value="about">About</option>
          </Select>
        </Field>
        <Field label="Sort order" htmlFor="sortOrder" error={state.errors?.sortOrder}>
          <Input
            id="sortOrder"
            name="sortOrder"
            type="number"
            min="0"
            max="999"
            defaultValue={defaults.sortOrder}
          />
        </Field>
      </div>

      <Field
        label="Body"
        htmlFor="body"
        hint="Plain text · separate paragraphs with a blank line"
        error={state.errors?.body}
      >
        <Textarea
          id="body"
          name="body"
          defaultValue={defaults.body}
          className="min-h-80 font-mono text-[0.82rem] leading-relaxed"
          required
        />
      </Field>

      <div className="border-bean-900/8 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <Link
          href="/admin/content"
          className="text-bean-500 hover:text-bean-900 text-sm font-medium transition-colors"
        >
          Cancel
        </Link>
        <SubmitButton pendingText="Saving…">Save content</SubmitButton>
      </div>
    </form>
  );
}
