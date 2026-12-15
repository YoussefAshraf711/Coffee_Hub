import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  MapPin,
  MessageSquare,
  PackageCheck,
  RefreshCcw,
  Truck,
  XCircle,
} from "lucide-react";

import { CancelOrderForm } from "@/components/account/cancel-order-form";
import { OrderProgress, OrderStatusBadge } from "@/components/account/order-status";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";
import {
  GRIND_META,
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
  ROAST_META,
  type OrderStatusValue,
} from "@/lib/constants";
import { formatDateTime, formatMoney } from "@/lib/format";
import { canCustomerCancel } from "@/lib/order-state";
import { getOrderForUser } from "@/lib/orders";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Order details" };

export default async function OrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { orderNumber } = await params;
  const query = await searchParams;
  const user = await requireUser(`/account/orders/${orderNumber}`);
  const order = await getOrderForUser(orderNumber, user.id);

  if (!order) notFound();

  const status = order.status as OrderStatusValue;
  const cancellable = canCustomerCancel(status);
  const reviewedProductIds = new Set(order.reviews.map((review) => review.productId));
  const paymentMeta = order.payment
    ? PAYMENT_STATUS_META[order.payment.status as keyof typeof PAYMENT_STATUS_META]
    : null;

  return (
    <div className="space-y-6">
      <Link
        href="/account/orders"
        className="text-bean-500 hover:text-bean-900 inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        All orders
      </Link>

      {query.placed === "1" ? (
        <div className="border-sage-200 bg-sage-50 flex items-start gap-3 rounded-2xl border px-4 py-3.5">
          <CheckCircle2 className="text-sage-700 mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="text-sage-900 text-sm font-semibold">Payment authorised. Order placed.</p>
            <p className="text-sage-800/80 mt-0.5 text-xs leading-relaxed">
              We have emailed your receipt and queued the order for confirmation. You can follow
              every step on this page.
            </p>
          </div>
        </div>
      ) : null}

      {query.cancelled === "1" ? (
        <div className="flex items-start gap-3 rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3.5">
          <XCircle className="mt-0.5 size-5 shrink-0 text-stone-600" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-stone-800">Order cancelled</p>
            <p className="mt-0.5 text-xs leading-relaxed text-stone-600">
              Any authorised payment has been marked for refund to the original card.
            </p>
          </div>
        </div>
      ) : null}

      {query.cancel === "not-allowed" ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          This order can no longer be cancelled because preparation has started. Contact us if you
          need help with the delivery.
        </div>
      ) : null}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow">Order</p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h2 className="text-bean-950 font-mono text-3xl font-semibold tracking-tight">
              {order.orderNumber}
            </h2>
            <OrderStatusBadge status={status} />
          </div>
          <p className="text-bean-500 mt-1.5 text-sm">
            Placed {formatDateTime(order.placedAt)} · {formatMoney(order.totalCents)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {status === "PAYMENT_FAILED" ? (
            <Link
              href={`/checkout/payment/${order.orderNumber}`}
              className={buttonStyles({ variant: "copper", size: "sm" })}
            >
              <RefreshCcw className="size-4" aria-hidden="true" />
              Retry payment
            </Link>
          ) : null}
          {cancellable ? <CancelOrderForm orderNumber={order.orderNumber} /> : null}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr] lg:items-start">
        <div className="space-y-6">
          <section className="border-bean-900/8 shadow-card rounded-3xl border bg-white/55 p-6">
            <h3 className="text-lg">Progress</h3>
            <div className="mt-5">
              <OrderProgress status={status} />
            </div>
            <p className="bg-cream-100 text-bean-500 mt-5 rounded-2xl px-4 py-3 text-xs leading-relaxed">
              {ORDER_STATUS_META[status].description}
              {status === "PENDING"
                ? " We verify payment, then confirm your roast slot by email and in-app."
                : ""}
            </p>
          </section>

          <section className="border-bean-900/8 shadow-card rounded-3xl border bg-white/55 p-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-lg">Coffee in this order</h3>
              <Badge tone="neutral">{order.items.length} lines</Badge>
            </div>

            <ul className="divide-bean-900/8 mt-4 divide-y">
              {order.items.map((item) => {
                const reviewed = reviewedProductIds.has(item.productId);
                return (
                  <li
                    key={item.id}
                    className="flex flex-wrap items-start justify-between gap-4 py-4 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="text-bean-950 text-sm font-semibold">{item.productName}</p>
                      <p className="text-bean-400 mt-0.5 text-xs">
                        {item.originCountry} · {item.weightGrams}g ·{" "}
                        {GRIND_META[item.grindSize].label} · {ROAST_META[item.roastLevel].label}{" "}
                        roast
                      </p>
                      <p className="text-bean-500 mt-1 text-xs">
                        {item.quantity} × {formatMoney(item.unitPriceCents)}
                      </p>

                      {status === "DELIVERED" ? (
                        <Link
                          href={`/products/${item.product.slug}#reviews`}
                          className="text-copper-700 mt-2 inline-flex items-center gap-1.5 text-xs font-semibold hover:underline"
                        >
                          <MessageSquare className="size-3.5" aria-hidden="true" />
                          {reviewed ? "Edit your review" : "Write a review"}
                        </Link>
                      ) : null}
                    </div>
                    <p className="text-bean-950 text-sm font-semibold">
                      {formatMoney(item.lineTotalCents)}
                    </p>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="border-bean-900/8 shadow-card rounded-3xl border bg-white/55 p-6">
            <h3 className="text-lg">Timeline</h3>
            <ol className="mt-5 space-y-0">
              {order.events.map((event, index) => (
                <li key={event.id} className="relative flex gap-4 pb-5 last:pb-0">
                  {index < order.events.length - 1 ? (
                    <span
                      className="bg-bean-900/10 absolute top-6 left-[0.6875rem] h-full w-px"
                      aria-hidden="true"
                    />
                  ) : null}
                  <span
                    className={cn(
                      "relative z-[1] mt-0.5 flex size-5.5 shrink-0 items-center justify-center rounded-full ring-4 ring-white",
                      event.status === "CANCELLED" || event.status === "PAYMENT_FAILED"
                        ? "bg-red-500"
                        : "bg-sage-600",
                    )}
                    aria-hidden="true"
                  >
                    {event.status === "CANCELLED" || event.status === "PAYMENT_FAILED" ? (
                      <XCircle className="size-3 text-white" />
                    ) : (
                      <CheckCircle2 className="size-3 text-white" />
                    )}
                  </span>
                  <div className="min-w-0 pt-0.5">
                    <p className="text-bean-950 text-sm font-semibold">
                      {ORDER_STATUS_META[event.status as OrderStatusValue].label}
                    </p>
                    <p className="text-bean-400 mt-0.5 text-xs">
                      {formatDateTime(event.createdAt)}
                    </p>
                    {event.note ? (
                      <p className="text-bean-500 mt-1 text-xs leading-relaxed">{event.note}</p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-32">
          <section className="border-bean-900/8 bg-cream-100/70 shadow-card rounded-3xl border p-5">
            <h3 className="text-bean-500 flex items-center gap-2 text-xs font-bold tracking-[0.18em] uppercase">
              <MapPin className="text-copper-600 size-3.5" aria-hidden="true" />
              Delivery
            </h3>
            <p className="text-bean-700 mt-3 text-sm leading-relaxed whitespace-pre-line">
              {order.deliveryAddress}
            </p>
            {order.notes ? (
              <div className="bg-cream-50 mt-4 rounded-xl px-3 py-2.5">
                <p className="text-bean-400 text-[0.62rem] font-semibold tracking-wide uppercase">
                  Notes
                </p>
                <p className="text-bean-600 mt-1 text-xs leading-relaxed">{order.notes}</p>
              </div>
            ) : null}
          </section>

          <section className="border-bean-900/8 bg-cream-100/70 shadow-card rounded-3xl border p-5">
            <h3 className="text-bean-500 flex items-center gap-2 text-xs font-bold tracking-[0.18em] uppercase">
              <CreditCard className="text-copper-600 size-3.5" aria-hidden="true" />
              Payment
            </h3>
            <dl className="mt-3 space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-bean-500">Status</dt>
                <dd>
                  {paymentMeta ? (
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[0.65rem] font-semibold tracking-wide uppercase ring-1 ring-inset",
                        paymentMeta.tone,
                      )}
                    >
                      {paymentMeta.label}
                    </span>
                  ) : (
                    "—"
                  )}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-bean-500">Method</dt>
                <dd className="text-bean-700 text-xs font-medium">
                  {order.payment?.method ?? "Card"}
                </dd>
              </div>
              {order.payment?.reference ? (
                <div className="border-bean-900/10 flex flex-col gap-1 border-t pt-2.5">
                  <dt className="text-bean-500">Gateway reference</dt>
                  <dd className="text-bean-600 font-mono text-[0.7rem] break-all">
                    {order.payment.reference}
                  </dd>
                </div>
              ) : null}
              {order.payment?.failureReason ? (
                <div className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-800">
                  {order.payment.failureReason}
                </div>
              ) : null}
            </dl>

            <dl className="border-bean-900/10 mt-4 space-y-2 border-t pt-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-bean-500">Subtotal</dt>
                <dd className="text-bean-700">{formatMoney(order.subtotalCents)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-bean-500">Shipping</dt>
                <dd className="text-bean-700">
                  {order.shippingCents === 0 ? "Free" : formatMoney(order.shippingCents)}
                </dd>
              </div>
              <div className="border-bean-900/10 flex items-center justify-between gap-3 border-t pt-2.5">
                <dt className="text-bean-950 font-semibold">Total</dt>
                <dd className="text-bean-950 font-semibold">{formatMoney(order.totalCents)}</dd>
              </div>
            </dl>
          </section>

          <div className="bg-bean-950 text-cream-100 rounded-3xl p-5">
            <p className="text-cream-300 flex items-center gap-2 text-xs font-bold tracking-[0.18em] uppercase">
              <Truck className="text-copper-300 size-3.5" aria-hidden="true" />
              Need a hand?
            </p>
            <p className="text-cream-200/70 mt-2 text-xs leading-relaxed">
              Reply to your order email or contact us at hello@coffeehub.example. Include the order
              number so we can find you quickly.
            </p>
            <Link
              href="/about#contact"
              className="text-copper-300 hover:text-copper-200 mt-3 inline-flex items-center gap-1.5 text-xs font-semibold"
            >
              Contact the roastery
              <PackageCheck className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
