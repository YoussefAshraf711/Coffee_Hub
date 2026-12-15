import { Check, CircleAlert, X } from "lucide-react";

import { ORDER_STATUS_META, type OrderStatusValue } from "@/lib/constants";
import { cn } from "@/lib/utils";

const FLOW: OrderStatusValue[] = ["PENDING", "CONFIRMED", "PREPARING", "SHIPPED", "DELIVERED"];

export function OrderStatusBadge({ status }: { status: OrderStatusValue }) {
  const meta = ORDER_STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.7rem] font-semibold tracking-wide uppercase ring-1 ring-inset",
        meta.tone,
      )}
    >
      <span className={cn("size-1.5 rounded-full", meta.dot)} aria-hidden="true" />
      {meta.label}
    </span>
  );
}

export function OrderProgress({ status }: { status: OrderStatusValue }) {
  if (status === "CANCELLED" || status === "PAYMENT_FAILED") {
    const cancelled = status === "CANCELLED";
    return (
      <div
        className={cn(
          "flex items-start gap-3 rounded-2xl border px-4 py-3",
          cancelled
            ? "border-stone-200 bg-stone-50 text-stone-700"
            : "border-red-200 bg-red-50 text-red-800",
        )}
      >
        {cancelled ? (
          <X className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        ) : (
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        )}
        <div>
          <p className="text-sm font-semibold">{ORDER_STATUS_META[status].label}</p>
          <p className="mt-0.5 text-xs leading-relaxed opacity-80">
            {ORDER_STATUS_META[status].description}
          </p>
        </div>
      </div>
    );
  }

  const currentIndex = FLOW.indexOf(status);

  return (
    <ol
      className="flex items-start gap-0"
      aria-label={`Order progress: ${ORDER_STATUS_META[status].label}`}
    >
      {FLOW.map((step, index) => {
        const done = index < currentIndex;
        const current = index === currentIndex;
        return (
          <li key={step} className="flex flex-1 flex-col items-center last:flex-none">
            <div className="flex w-full items-center">
              <span
                className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-full text-[0.65rem] font-bold ring-1 transition-colors ring-inset",
                  done && "bg-sage-600 text-cream-50 ring-sage-600",
                  current && "bg-bean-950 text-cream-50 ring-bean-950",
                  !done && !current && "bg-cream-100 text-bean-400 ring-bean-900/15",
                  index === 0 && "mr-auto",
                )}
                aria-current={current ? "step" : undefined}
              >
                {done ? <Check className="size-3.5" aria-hidden="true" /> : index + 1}
              </span>
              {index < FLOW.length - 1 ? (
                <span
                  className={cn(
                    "mx-1.5 h-px flex-1",
                    index < currentIndex ? "bg-sage-500" : "bg-bean-900/15",
                  )}
                  aria-hidden="true"
                />
              ) : null}
            </div>
            <span
              className={cn(
                "mt-2 hidden text-center text-[0.62rem] font-medium tracking-wide uppercase sm:block",
                current ? "text-bean-950" : "text-bean-400",
              )}
            >
              {ORDER_STATUS_META[step].label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
