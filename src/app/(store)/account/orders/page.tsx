import type { Metadata } from "next";
import Link from "next/link";
import { Package, Search } from "lucide-react";

import { OrderProgress, OrderStatusBadge } from "@/components/account/order-status";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { requireUser } from "@/lib/auth";
import { ORDER_STATUSES, type OrderStatusValue } from "@/lib/constants";
import { formatDate, formatMoney, pluralize } from "@/lib/format";
import { db } from "@/lib/db";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Your orders" };

export default async function AccountOrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser("/account/orders");
  const query = await searchParams;
  const statusParam = typeof query.status === "string" ? query.status.toUpperCase() : "";
  const status = (ORDER_STATUSES as readonly string[]).includes(statusParam)
    ? (statusParam as OrderStatusValue)
    : null;

  const orders = await db.order.findMany({
    where: { userId: user.id, ...(status ? { status } : {}) },
    include: {
      items: { select: { productName: true, quantity: true } },
      payment: { select: { status: true } },
    },
    orderBy: { placedAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl">Orders</h2>
          <p className="text-bean-500 mt-1 text-sm">
            {orders.length} {pluralize(orders.length, "order")}
            {status ? ` with status “${status.replaceAll("_", " ").toLowerCase()}”` : ""}.
          </p>
        </div>
        <Link href="/products" className={buttonStyles({ variant: "outline", size: "sm" })}>
          <Search className="size-4" aria-hidden="true" />
          Find more coffee
        </Link>
      </div>

      <div
        className="no-scrollbar flex gap-2 overflow-x-auto pb-1"
        role="navigation"
        aria-label="Filter orders by status"
      >
        <FilterPill href="/account/orders" active={!status}>
          All
        </FilterPill>
        {ORDER_STATUSES.map((value) => (
          <FilterPill
            key={value}
            href={`/account/orders?status=${value}`}
            active={status === value}
          >
            {value.replaceAll("_", " ")}
          </FilterPill>
        ))}
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon={<Package className="size-6" aria-hidden="true" />}
          title={status ? "Nothing with that status" : "No orders yet"}
          description={
            status
              ? "Try another status filter, or view everything you have ordered."
              : "Your order history will appear here as soon as you place your first order."
          }
          action={
            status ? (
              <Link href="/account/orders" className={buttonStyles({ size: "sm" })}>
                Clear filter
              </Link>
            ) : (
              <Link href="/products" className={buttonStyles({ size: "sm" })}>
                Shop coffee
              </Link>
            )
          }
        />
      ) : (
        <ul className="space-y-4">
          {orders.map((order) => {
            const bagCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
            return (
              <li
                key={order.id}
                className="border-bean-900/8 shadow-card rounded-3xl border bg-white/55 p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <p className="text-bean-950 font-mono text-sm font-bold">
                        {order.orderNumber}
                      </p>
                      <OrderStatusBadge status={order.status as OrderStatusValue} />
                    </div>
                    <p className="text-bean-400 mt-1 text-xs">
                      Placed {formatDate(order.placedAt)} · {bagCount} {pluralize(bagCount, "bag")}{" "}
                      · {formatMoney(order.totalCents)}
                    </p>
                  </div>
                  <Link
                    href={`/account/orders/${order.orderNumber}`}
                    className={buttonStyles({ variant: "secondary", size: "sm" })}
                  >
                    Details
                  </Link>
                </div>

                <p className="text-bean-600 mt-3 line-clamp-1 text-sm">
                  {order.items.map((item) => item.productName).join(", ")}
                </p>

                <div className="border-bean-900/8 mt-5 border-t pt-5">
                  <OrderProgress status={order.status as OrderStatusValue} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function FilterPill({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "shrink-0 rounded-full px-3.5 py-1.5 text-[0.72rem] font-semibold tracking-wide uppercase transition-colors",
        active
          ? "bg-bean-950 text-cream-50"
          : "bg-cream-100 text-bean-500 hover:bg-cream-200 hover:text-bean-800",
      )}
    >
      {children}
    </Link>
  );
}
