"use client";

import { useFormStatus } from "react-dom";
import { Loader2, Trash2 } from "lucide-react";

import { deleteCoffeeProfileAction } from "@/actions/profiles";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="text-bean-400 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
    >
      {pending ? (
        <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
      ) : (
        <Trash2 className="size-3.5" aria-hidden="true" />
      )}
      {pending ? "Deleting…" : "Delete"}
    </button>
  );
}

export function DeleteProfileForm({ profileId }: { profileId: number }) {
  return (
    <form
      action={deleteCoffeeProfileAction}
      onSubmit={(event) => {
        if (!window.confirm("Delete this coffee profile? This cannot be undone.")) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="profileId" value={profileId} />
      <Submit />
    </form>
  );
}
