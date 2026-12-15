"use client";

import { useFormStatus } from "react-dom";
import { Loader2, XCircle } from "lucide-react";

import { cancelOrderAction } from "@/actions/orders";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="border-bean-900/15 text-bean-600 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
    >
      {pending ? (
        <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
      ) : (
        <XCircle className="size-3.5" aria-hidden="true" />
      )}
      {pending ? "Cancelling…" : "Cancel order"}
    </button>
  );
}

export function CancelOrderForm({ orderNumber }: { orderNumber: string }) {
  return (
    <form
      action={cancelOrderAction}
      onSubmit={(event) => {
        if (
          !window.confirm(
            "Cancel this order? Any authorised payment is refunded to the original card.",
          )
        ) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="orderNumber" value={orderNumber} />
      <Submit />
    </form>
  );
}
