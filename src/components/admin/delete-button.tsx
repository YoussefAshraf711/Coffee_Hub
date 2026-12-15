"use client";

import { useFormStatus } from "react-dom";
import { Loader2, Trash2 } from "lucide-react";

import { cn } from "@/lib/utils";

function DeleteSubmit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="text-bean-400 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
    >
      {pending ? (
        <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
      ) : (
        <Trash2 className="size-3.5" aria-hidden="true" />
      )}
      {pending ? "Deleting…" : label}
    </button>
  );
}

export function AdminDeleteButton({
  action,
  idName,
  idValue,
  returnTo,
  label = "Delete",
  confirmMessage,
  className,
}: {
  action: (formData: FormData) => Promise<void>;
  idName: string;
  idValue: number;
  returnTo?: string;
  label?: string;
  confirmMessage: string;
  className?: string;
}) {
  return (
    <form
      action={action}
      className={cn("inline-flex", className)}
      onSubmit={(event) => {
        if (!window.confirm(confirmMessage)) event.preventDefault();
      }}
    >
      <input type="hidden" name={idName} value={idValue} />
      {returnTo ? <input type="hidden" name="returnTo" value={returnTo} /> : null}
      <DeleteSubmit label={label} />
    </form>
  );
}
