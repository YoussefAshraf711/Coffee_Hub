"use client";

import type { ActionResult } from "@/lib/forms";
import { cn } from "@/lib/utils";

export function FormAlert({ state }: { state: ActionResult }) {
  if (state.status !== "error" || !state.message) return null;
  return (
    <div
      className={cn("rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800")}
      role="alert"
    >
      {state.message}
    </div>
  );
}
