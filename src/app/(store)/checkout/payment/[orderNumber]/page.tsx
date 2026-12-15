import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertTriangle, ArrowLeft, RotateCcw } from "lucide-react";

import { RetryPaymentForm } from "@/components/checkout/retry-payment-form";
import { OrderTotals } from "@/components/store/order-totals";
import { Badge } from "@/components/ui/badge";
import { requireUser } from "@/lib/auth";
import { GRIND_META, ROAST_META } from "@/lib/constants";
import { formatMoney } from "@/lib/format";
import { getOrderForUser } from "@/lib/orders";

export const metadata: Metadata = { title: "Payment retry" };

export default async function PaymentRetryPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { orderNumber } = await params;
  const query = await searchParams;
  const user = await requireUser(`/checkout/payment/${orderNumber}`);
  const order = await getOrderForUser(orderNumber, user.id);

  if (!order) redirect("/account/orders");
  if (order.status !== "PAYMENT_FAILED") {
    redirect(`/account/orders/${order.orderNumber}`);
  }

  const failedBanner = query.failed === "1" || order.payment?.failureReason;

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Link
        href={`/account/orders/${order.orderNumber}`}
        className="text-bean-500 hover:text-bean-900 inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to order
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_0.85fr] lg:items-start">
        <div className="border-bean-900/8 shadow-card rounded-3xl border bg-white/55 p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-full bg-amber-100 text-amber-800">
              <RotateCcw className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="eyebrow">Order {order.orderNumber}</p>
              <h1 className="mt-1 text-3xl">Try the payment again</h1>
            </div>
          </div>

          {failedBanner ? (
            <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-semibold">The previous attempt did not go through.</p>
                {order.payment?.failureReason ? (
                  <p className="mt-0.5">{order.payment.failureReason}</p>
                ) : null}
                <p className="mt-1 text-amber-800/80">
                  Your order and bag details are saved. Use another card, or the test card, to try
                  again.
                </p>
              </div>
            </div>
          ) : null}

          <div className="mt-6">
            <RetryPaymentForm orderNumber={order.orderNumber} defaultName={user.name} />
          </div>
        </div>

        <aside className="border-bean-900/8 bg-cream-100/70 shadow-card rounded-3xl border p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl">Order summary</h2>
            <Badge tone="danger">Payment failed</Badge>
          </div>

          <ul className="divide-bean-900/8 mt-4 divide-y">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-4 py-3">
                <div className="min-w-0">
                  <p className="text-bean-950 truncate text-sm font-semibold">{item.productName}</p>
                  <p className="text-bean-400 mt-0.5 text-[0.7rem]">
                    {item.quantity} × {item.weightGrams}g · {GRIND_META[item.grindSize].label} ·{" "}
                    {ROAST_META[item.roastLevel].label}
                  </p>
                </div>
                <p className="text-bean-700 shrink-0 text-sm font-medium">
                  {formatMoney(item.lineTotalCents)}
                </p>
              </li>
            ))}
          </ul>

          <OrderTotals
            className="border-bean-900/10 mt-4 border-t pt-4"
            subtotalCents={order.subtotalCents}
            shippingCents={order.shippingCents}
            totalCents={order.totalCents}
            note={
              <p className="bg-cream-50 text-bean-500 rounded-xl px-3 py-2 text-xs leading-relaxed">
                Delivering to {order.deliveryAddress}
              </p>
            }
          />
        </aside>
      </div>
    </section>
  );
}
