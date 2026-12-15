import Link from "next/link";
import { Eye, Search, ShoppingBag, SlidersHorizontal } from "lucide-react";

import { AdminBanner, AdminPageHeader, AdminPagination, AdminPanel } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Select } from "@/components/ui/field";
import { listAdminOrders, parseAdminPage, parseAdminSearch } from "@/lib/admin";
import {
  ORDER_STATUSES,
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
  type OrderStatusValue,
} from "@/lib/constants";
import { formatDateTime, formatMoney, pluralize } from "@/lib/format";

export const metadata = { title: "Orders" };

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const q = parseAdminSearch(params.q);
  const rawStatus = Array.isArray(params.status) ? params.status[0] : params.status;
  const status = ORDER_STATUSES.includes(rawStatus as OrderStatusValue)
    ? (rawStatus as OrderStatusValue)
    : "";
  const page = parseAdminPage(params.page);
  const { orders, total, pages } = await listAdminOrders({ q, status, page });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Commerce"
        title="Orders"
        description={`${total} ${pluralize(total, "order")}. Confirm payment, move orders through fulfilment, and review the full event history for every change.`}
        actions={
          <Link href="/admin/reports" className={buttonStyles({ variant: "outline", size: "sm" })}>
            Export a report
          </Link>
        }
      />

      {params.error === "missing" ? (
        <AdminBanner tone="danger">That order no longer exists.</AdminBanner>
      ) : null}

      <AdminPanel>
        <form
          action="/admin/orders"
          method="get"
          className="border-bean-900/8 flex flex-wrap items-end gap-3 border-b px-5 py-4"
        >
          <div className="relative min-w-48 flex-1">
            <Search
              className="text-bean-300 pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
              aria-hidden="true"
            />
            <Input
              name="q"
              defaultValue={q}
              placeholder="Search order number, customer, email…"
              aria-label="Search orders"
              className="pl-9"
            />
          </div>
          <Select
            name="status"
            defaultValue={status}
            aria-label="Filter by order status"
            className="w-full sm:w-48"
          >
            <option value="">All statuses</option>
            {ORDER_STATUSES.map((value) => (
              <option key={value} value={value}>
                {ORDER_STATUS_META[value].label}
              </option>
            ))}
          </Select>
          <button type="submit" className={buttonStyles({ size: "md" })}>
            <SlidersHorizontal className="size-4" aria-hidden="true" />
            Filter
          </button>
          {q || status ? (
            <Link href="/admin/orders" className={buttonStyles({ variant: "ghost", size: "md" })}>
              Reset
            </Link>
          ) : null}
        </form>

        {orders.length === 0 ? (
          <EmptyState
            className="m-5 border-0 bg-transparent"
            icon={<ShoppingBag className="size-6" aria-hidden="true" />}
            title="No orders match"
            description="Try a different search term or status. New orders appear here the moment a customer completes checkout."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[54rem] text-left text-sm">
              <thead>
                <tr className="border-bean-900/8 text-bean-400 border-b text-[0.6rem] tracking-wider uppercase">
                  <th scope="col" className="px-5 py-3 font-semibold">
                    Order
                  </th>
                  <th scope="col" className="px-5 py-3 font-semibold">
                    Customer
                  </th>
                  <th scope="col" className="px-5 py-3 font-semibold">
                    Payment
                  </th>
                  <th scope="col" className="px-5 py-3 font-semibold">
                    Status
                  </th>
                  <th scope="col" className="px-5 py-3 text-right font-semibold">
                    Total
                  </th>
                  <th scope="col" className="px-5 py-3 text-right font-semibold">
                    Open
                  </th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const meta = ORDER_STATUS_META[order.status];
                  const payment = order.payment ? PAYMENT_STATUS_META[order.payment.status] : null;
                  return (
                    <tr
                      key={order.id}
                      className="border-bean-900/8 hover:bg-cream-50/60 border-b last:border-0"
                    >
                      <td className="px-5 py-3.5">
                        <Link
                          href={`/admin/orders/${order.orderNumber}`}
                          className="text-bean-900 hover:text-copper-700 font-semibold"
                        >
                          {order.orderNumber}
                        </Link>
                        <p className="text-bean-400 text-[0.62rem]">
                          {formatDateTime(order.placedAt)} · {order._count.items} line
                          {order._count.items === 1 ? "" : "s"}
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="text-bean-700 font-medium">{order.user.name}</p>
                        <p className="text-bean-400 truncate text-[0.62rem]">{order.user.email}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        {payment ? (
                          <span
                            className={`inline-flex rounded-full px-2 py-0.5 text-[0.62rem] font-semibold ring-1 ring-inset ${payment.tone}`}
                          >
                            {payment.label}
                          </span>
                        ) : (
                          <span className="text-bean-300 text-xs">—</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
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
                      </td>
                      <td className="text-bean-900 px-5 py-3.5 text-right font-semibold tabular-nums">
                        {formatMoney(order.totalCents)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Link
                          href={`/admin/orders/${order.orderNumber}`}
                          className="text-bean-400 hover:bg-cream-100 hover:text-bean-800 inline-flex size-8 items-center justify-center rounded-full transition-colors"
                          aria-label={`Open order ${order.orderNumber}`}
                        >
                          <Eye className="size-3.5" aria-hidden="true" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <AdminPagination
          basePath="/admin/orders"
          page={page}
          pages={pages}
          params={{ q, status }}
        />
      </AdminPanel>
    </div>
  );
}
