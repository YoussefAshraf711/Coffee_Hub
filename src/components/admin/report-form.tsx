"use client";

import { useActionState } from "react";
import { FileText } from "lucide-react";

import { FormAlert } from "@/components/admin/form-alert";
import { Field, Input, Select } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialActionResult, type ActionResult } from "@/lib/forms";

export function ReportForm({
  action,
  defaultStart,
  defaultEnd,
}: {
  action: (previous: ActionResult, formData: FormData) => Promise<ActionResult>;
  defaultStart: string;
  defaultEnd: string;
}) {
  const [state, formAction] = useActionState(action, initialActionResult);

  return (
    <form action={formAction} className="space-y-4">
      <FormAlert state={state} />

      <Field label="Report type" htmlFor="type">
        <Select id="type" name="type" defaultValue="SALES">
          <option value="SALES">Sales — revenue, products, daily trend</option>
          <option value="ORDERS">Orders — volume, statuses, fulfilment</option>
          <option value="CUSTOMERS">Customers — growth, suspensions, top spend</option>
        </Select>
      </Field>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Start date" htmlFor="start" error={state.errors?.start}>
          <Input id="start" name="start" type="date" defaultValue={defaultStart} required />
        </Field>
        <Field label="End date" htmlFor="end" error={state.errors?.end}>
          <Input id="end" name="end" type="date" defaultValue={defaultEnd} required />
        </Field>
      </div>

      <SubmitButton pendingText="Generating…" className="w-full">
        <FileText className="size-4" aria-hidden="true" />
        Generate report
      </SubmitButton>
    </form>
  );
}
