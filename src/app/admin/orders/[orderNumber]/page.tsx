import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CircleDollarSign,
  Clock,
  CreditCard,
  MapPin,
  Package,
  ShieldCheck,
  User,
} from "lucide-react";

import { updateOrderStatusAction } from "@/actions/admin-orders";
import { AdminBanner, AdminPanel } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import {
  GRIND_META,
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
  ROAST_META,
  type OrderStatusValue,
} from "@/lib/constants";
import { formatDateTime, formatMoney } from "@/lib/format";
import { nextAdminStatuses, requiresPaidPayment } from "@/lib/order-state";
import { getOrderForAdmin } from "@/lib/orders";
import { cn } from "@/lib/utils";

type PageProps = {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { orderNumber } = await params;
  return { title: orderNumber };
}

const ERROR_MESSAGES: Record<string, string> = {
  invalid: "That status is not a valid order state.",
  transition: "That status change is not allowed from the order's current state.",
  payment:
    "This order's payment is not confirmed as paid. Payment must be verified before the order can move forward.",
  server: "We could not update the order because of a server error. Please try again.",
  missing: "That order no longer exists.",
};

const STATUS_ORDER: OrderStatusValue[] = [
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "SHIPPED",
  "DELIVERED",
];

export default async function AdminOrderDetailPage({ params, searchParams }: PageProps) {
  const { orderNumber } = await params;
  const query = await searchParams;
  const order = await getOrderForAdmin(orderNumber);
  if (!order) notFound();

  const meta = ORDER_STATUS_META[order.status];
  const paymentMeta = order.payment ? PAYMENT_STATUS_META[order.payment.status] : null;
  const transitions = nextAdminStatuses(order.status);
  const paid = order.payment?.status === "PAID";
  const errorKey = typeof query.error === "string" ? query.error : "";
  const errorMessage = ERROR_MESSAGES[errorKey];
  const updatedKey = typeof query.updated === "string" ? query.updated : "";
  const updatedStatus = STATUS_ORDER.find((status) => status === updatedKey) ?? null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/orders"
          className="text-bean-500 hover:text-bean-900 inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Orders
        </Link>
        <Link
          href={`/admin/customers/${order.user.id}`}
          className={buttonStyles({ variant: "outline", size: "sm" })}
        >
          <User className="size-3.5" aria-hidden="true" />
          Customer profile
        </Link>
      </div>

      {errorMessage ? <AdminBanner tone="danger">{errorMessage}</AdminBanner> : null}
      {updatedStatus ? (
        <AdminBanner tone="success">
          Order moved to {ORDER_STATUS_META[updatedStatus].label}. The customer was notified by
          email and in their account.
        </AdminBanner>
      ) : null}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-copper-600 text-[0.62rem] font-bold tracking-[0.2em] uppercase">
            Order · {formatDateTime(order.placedAt)}
          </p>
          <h1 className="mt-1.5 font-mono text-3xl tracking-tight">{order.orderNumber}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Badge
              tone={
                order.status === "DELIVERED"
                  ? "sage"
                  : order.status === "PAYMENT_FAILED"
                    ? "danger"
                    : order.status === "PENDING"
                      ? "gold"
                      : order.status === "CANCELLED"
                        ? "outline"
                        : "neutral"
              }
            >
              {meta.label}
            </Badge>
            {paymentMeta ? <Badge tone="outline">Payment: {paymentMeta.label}</Badge> : null}
            <span className="text-bean-400 text-xs">{order.items.length} line items</span>
          </div>
        </div>
        <div className="text-right">
          <p className="text-bean-400 text-[0.62rem] tracking-wider uppercase">Order total</p>
          <p className="text-bean-950 text-3xl font-semibold tabular-nums">
            {formatMoney(order.totalCents)}
          </p>
          <p className="text-bean-400 text-[0.62rem]">
            {formatMoney(order.subtotalCents)} + {formatMoney(order.shippingCents)} shipping
          </p>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          <AdminPanel title="Items" description="Snapshot of the product data at purchase time.">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[36rem] text-left text-sm">
                <thead>
                  <tr className="border-bean-900/8 text-bean-400 border-b text-[0.6rem] tracking-wider uppercase">
                    <th scope="col" className="px-5 py-2.5 font-semibold">
                      Coffee
                    </th>
                    <th scope="col" className="px-5 py-2.5 font-semibold">
                      Options
                    </th>
                    <th scope="col" className="px-5 py-2.5 text-right font-semibold">
                      Qty
                    </th>
                    <th scope="col" className="px-5 py-2.5 text-right font-semibold">
                      Line total
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item) => (
                    <tr
                      key={item.id}
                      className="border-bean-900/8 border-b align-top last:border-0"
                    >
                      <td className="px-5 py-3.5">
                        <Link
                          href={`/products/${item.product.slug}`}
                          target="_blank"
                          className="text-bean-900 hover:text-copper-700 font-semibold"
                        >
                          {item.productName}
                        </Link>
                        <p className="text-bean-400 text-[0.62rem]">
                          {item.originCountry} · {item.weightGrams}g
                        </p>
                      </td>
                      <td className="text-bean-500 px-5 py-3.5 text-xs">
                        <p>{ROAST_META[item.roastLevel].label} roast</p>
                        <p>{GRIND_META[item.grindSize].label}</p>
                      </td>
                      <td className="text-bean-600 px-5 py-3.5 text-right tabular-nums">
                        {item.quantity} × {formatMoney(item.unitPriceCents)}
                      </td>
                      <td className="text-bean-900 px-5 py-3.5 text-right font-semibold tabular-nums">
                        {formatMoney(item.lineTotalCents)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-bean-900/8 border-t">
                    <td colSpan={3} className="text-bean-400 px-5 py-2 text-right text-xs">
                      Subtotal
                    </td>
                    <td className="text-bean-700 px-5 py-2 text-right text-sm tabular-nums">
                      {formatMoney(order.subtotalCents)}
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={3} className="text-bean-400 px-5 pb-2 text-right text-xs">
                      Shipping
                    </td>
                    <td className="text-bean-700 px-5 pb-2 text-right text-sm tabular-nums">
                      {order.shippingCents === 0 ? "Free" : formatMoney(order.shippingCents)}
                    </td>
                  </tr>
                  <tr>
                    <td
                      colSpan={3}
                      className="text-bean-600 px-5 pb-4 text-right text-xs font-semibold"
                    >
                      Total
                    </td>
                    <td className="text-bean-950 px-5 pb-4 text-right font-semibold tabular-nums">
                      {formatMoney(order.totalCents)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </AdminPanel>

          <AdminPanel
            title="Fulfilment"
            description="Only valid transitions are offered. Confirmed orders require a verified payment."
          >
            <div className="space-y-4 p-5">
              {order.status === "DELIVERED" || order.status === "CANCELLED" ? (
                <p className="bg-cream-100/70 text-bean-500 rounded-2xl px-4 py-3 text-sm">
                  This order is closed. {meta.description}
                </p>
              ) : (
                <>
                  {!paid && requiresPaidPayment(transitions[0] ?? "CONFIRMED") ? (
                    <AdminBanner tone="danger">
                      Payment is {paymentMeta?.label.toLowerCase() ?? "missing"}. Confirm the
                      payment before moving this order forward. If the customer paid out of band,
                      reconcile it with the payment provider first.
                    </AdminBanner>
                  ) : null}

                  <div className="flex flex-wrap gap-2">
                    {transitions.map((status) => {
                      const target = ORDER_STATUS_META[status];
                      const blocked = requiresPaidPayment(status) && !paid;
                      const cancel = status === "CANCELLED";
                      return (
                        <form key={status} action={updateOrderStatusAction}>
                          <input type="hidden" name="orderNumber" value={order.orderNumber} />
                          <input type="hidden" name="status" value={status} />
                          <button
                            type="submit"
                            disabled={blocked}
                            title={
                              blocked
                                ? "Payment must be confirmed as paid first."
                                : target.description
                            }
                            className={cn(
                              cancel
                                ? buttonStyles({ variant: "danger", size: "sm" })
                                : buttonStyles({ size: "sm" }),
                              blocked && "cursor-not-allowed opacity-40",
                            )}
                          >
                            {cancel ? "Cancel order" : `Move to ${target.label}`}
                            {!cancel ? (
                              <ArrowRight className="size-3.5" aria-hidden="true" />
                            ) : null}
                          </button>
                        </form>
                      );
                    })}
                  </div>

                  <p className="text-bean-400 text-xs leading-relaxed">
                    Cancelling a paid order marks the payment as refunded. Every status change is
                    recorded in the order history below and notifies the customer.
                  </p>
                </>
              )}
            </div>
          </AdminPanel>

          <AdminPanel title="Order history" description="Every status change, newest first.">
            <ol className="space-y-0 p-5">
              {order.events.map((event, index) => {
                const eventMeta = ORDER_STATUS_META[event.status];
                return (
                  <li key={event.id} className="relative flex gap-4 pb-6 last:pb-0">
                    {index < order.events.length - 1 ? (
                      <span
                        className="bg-bean-900/10 absolute top-3 bottom-0 left-[0.42rem] w-px"
                        aria-hidden="true"
                      />
                    ) : null}
                    <span
                      className={cn(
                        "mt-1.5 size-3.5 shrink-0 rounded-full ring-4 ring-white",
                        eventMeta.dot,
                      )}
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-bean-800 text-sm font-semibold">{eventMeta.label}</p>
                      <p className="text-bean-400 text-[0.62rem]">
                        {formatDateTime(event.createdAt)}
                      </p>
                      {event.note ? (
                        <p className="text-bean-500 mt-1 text-xs leading-relaxed">{event.note}</p>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ol>
          </AdminPanel>
        </div>

        <div className="space-y-5">
          <AdminPanel title="Customer">
            <div className="space-y-1 p-5">
              <p className="text-bean-900 text-sm font-semibold">{order.user.name}</p>
              <p className="text-bean-500 text-xs">{order.user.email}</p>
              {order.user.phone ? (
                <p className="text-bean-500 text-xs">{order.user.phone}</p>
              ) : null}
              <Link
                href={`/admin/customers/${order.user.id}`}
                className="text-copper-700 mt-2 inline-flex items-center gap-1 text-xs font-semibold hover:underline"
              >
                Open customer record
                <ArrowRight className="size-3" aria-hidden="true" />
              </Link>
            </div>
            <div className="border-bean-900/8 border-t p-5">
              <p className="text-bean-400 flex items-center gap-1.5 text-[0.62rem] font-semibold tracking-wider uppercase">
                <MapPin className="size-3" aria-hidden="true" />
                Delivery address
              </p>
              <p className="text-bean-600 mt-1 text-xs leading-relaxed whitespace-pre-line">
                {order.deliveryAddress}
              </p>
            </div>
            {order.notes ? (
              <div className="border-bean-900/8 border-t p-5">
                <p className="text-bean-400 text-[0.62rem] font-semibold tracking-wider uppercase">
                  Customer notes
                </p>
                <p className="text-bean-600 mt-1 text-xs leading-relaxed whitespace-pre-line">
                  {order.notes}
                </p>
              </div>
            ) : null}
          </AdminPanel>

          <AdminPanel title="Payment">
            <div className="space-y-3 p-5 text-xs">
              {order.payment ? (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-bean-400 flex items-center gap-1.5">
                      <CreditCard className="size-3.5" aria-hidden="true" />
                      Status
                    </span>
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-[0.62rem] font-semibold ring-1 ring-inset ${PAYMENT_STATUS_META[order.payment.status].tone}`}
                    >
                      {PAYMENT_STATUS_META[order.payment.status].label}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-bean-400 flex items-center gap-1.5">
                      <CircleDollarSign className="size-3.5" aria-hidden="true" />
                      Amount
                    </span>
                    <span className="text-bean-800 font-semibold tabular-nums">
                      {formatMoney(order.payment.amountCents)} {order.payment.currency}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-bean-400">Method</span>
                    <span className="text-bean-700 font-mono text-[0.68rem]">
                      {order.payment.method}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-bean-400">Provider</span>
                    <span className="text-bean-700">{order.payment.provider}</span>
                  </div>
                  {order.payment.reference ? (
                    <div>
                      <span className="text-bean-400">Reference</span>
                      <p className="text-bean-700 mt-0.5 font-mono text-[0.68rem] break-all">
                        {order.payment.reference}
                      </p>
                    </div>
                  ) : null}
                  {order.payment.paidAt ? (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-bean-400 flex items-center gap-1.5">
                        <Clock className="size-3.5" aria-hidden="true" />
                        Paid at
                      </span>
                      <span className="text-bean-700">{formatDateTime(order.payment.paidAt)}</span>
                    </div>
                  ) : null}
                  {order.payment.failureReason ? (
                    <p className="rounded-xl bg-red-50 px-3 py-2 text-red-700">
                      {order.payment.failureReason}
                    </p>
                  ) : null}
                  <p className="border-bean-900/8 text-bean-400 flex items-start gap-1.5 border-t pt-3 text-[0.62rem] leading-relaxed">
                    <ShieldCheck className="mt-0.5 size-3 shrink-0" aria-hidden="true" />
                    No card details are ever stored. Only the masked method and gateway reference
                    are retained.
                  </p>
                </>
              ) : (
                <p className="text-bean-400">No payment has been attempted for this order.</p>
              )}
            </div>
          </AdminPanel>

          <AdminPanel title="Lineage">
            <dl className="space-y-2 p-5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-bean-400 flex items-center gap-1.5">
                  <Package className="size-3.5" aria-hidden="true" />
                  Items
                </dt>
                <dd className="text-bean-700 font-semibold">
                  {order.items.reduce((sum, item) => sum + item.quantity, 0)} bags
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-bean-400">Placed</dt>
                <dd className="text-bean-700">{formatDateTime(order.placedAt)}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-bean-400">Last update</dt>
                <dd className="text-bean-700">{formatDateTime(order.updatedAt)}</dd>
              </div>
              {order.cancelledAt ? (
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-bean-400">Cancelled</dt>
                  <dd className="text-bean-700">{formatDateTime(order.cancelledAt)}</dd>
                </div>
              ) : null}
            </dl>
          </AdminPanel>
        </div>
      </div>
    </div>
  );
}
