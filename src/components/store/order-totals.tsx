import { FREE_SHIPPING_THRESHOLD_CENTS } from "@/lib/constants";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

export function OrderTotals({
  subtotalCents,
  shippingCents,
  totalCents,
  className,
  note,
}: {
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  className?: string;
  note?: React.ReactNode;
}) {
  const remaining = FREE_SHIPPING_THRESHOLD_CENTS - subtotalCents;

  return (
    <div className={cn("space-y-3", className)}>
      <dl className="space-y-2.5 text-sm">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-bean-500">Subtotal</dt>
          <dd className="text-bean-950 font-medium">{formatMoney(subtotalCents)}</dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-bean-500">Shipping</dt>
          <dd className="text-bean-950 font-medium">
            {shippingCents === 0 ? (
              <span className="text-sage-700">Free</span>
            ) : (
              formatMoney(shippingCents)
            )}
          </dd>
        </div>
        <div className="border-bean-900/10 flex items-center justify-between gap-4 border-t pt-3">
          <dt className="text-bean-950 text-base font-semibold">Total</dt>
          <dd className="text-bean-950 text-lg font-semibold">{formatMoney(totalCents)}</dd>
        </div>
      </dl>

      {note ??
        (remaining > 0 && subtotalCents > 0 ? (
          <p className="bg-cream-100 text-bean-500 rounded-xl px-3 py-2 text-xs leading-relaxed">
            Add {formatMoney(remaining)} more for free shipping.
          </p>
        ) : subtotalCents > 0 ? (
          <p className="bg-sage-50 text-sage-700 rounded-xl px-3 py-2 text-xs font-medium">
            Free shipping unlocked.
          </p>
        ) : null)}
    </div>
  );
}
