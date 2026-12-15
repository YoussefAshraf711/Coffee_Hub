import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CircleDollarSign,
  Clock,
  Coffee,
  Package,
  Plus,
  ShoppingBag,
  TriangleAlert,
  Users,
} from "lucide-react";

import { AdminBanner, AdminPageHeader, AdminPanel, AdminStat } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { getAdminDashboard } from "@/lib/admin";
import { getCurrentUser } from "@/lib/auth";
import { ORDER_STATUS_META, type OrderStatusValue } from "@/lib/constants";
import { formatMoney, formatMoneyCompact, formatShortDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata = { title: "Dashboard" };

export default async function AdminDashboardPage() {
  const [admin, dashboard] = await Promise.all([getCurrentUser(), getAdminDashboard()]);
  const firstName = admin?.name.split(/\s+/)[0] ?? "there";
  const maxRevenue = Math.max(...dashboard.daily.map((day) => day.revenueCents), 1);
  const statusTotal = dashboard.statusGroups.reduce((sum, status) => sum + status._count, 0);

  return (
    <div className="space-y-7">
      <AdminPageHeader
        eyebrow="Overview"
        title={`Good to see you, ${firstName}.`}
        description="The store at a glance — paid revenue, live orders, and the state of the catalog. Everything here updates after each admin action."
        actions={
          <>
            <Link href="/admin/products/new" className={buttonStyles({ size: "sm" })}>
              <Plus className="size-4" aria-hidden="true" />
              New coffee
            </Link>
            <Link
              href="/admin/reports"
              className={buttonStyles({ variant: "outline", size: "sm" })}
            >
              <BarChart3 className="size-4" aria-hidden="true" />
              Reports
            </Link>
          </>
        }
      />

      {dashboard.pendingOrders > 0 || dashboard.failedPayments > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {dashboard.pendingOrders > 0 ? (
            <AdminBanner tone="info">
              <p>
                <strong className="font-semibold">{dashboard.pendingOrders}</strong>{" "}
                {dashboard.pendingOrders === 1 ? "order is" : "orders are"} waiting for payment
                verification and confirmation.{" "}
                <Link href="/admin/orders?status=PENDING" className="font-semibold underline">
                  Review orders
                </Link>
              </p>
            </AdminBanner>
          ) : null}
          {dashboard.failedPayments > 0 ? (
            <AdminBanner tone="danger">
              <p>
                <strong className="font-semibold">{dashboard.failedPayments}</strong> payment
                {dashboard.failedPayments === 1 ? " has" : "s have"} failed. Customers can retry
                from their order page.{" "}
                <Link
                  href="/admin/orders?status=PAYMENT_FAILED"
                  className="font-semibold underline"
                >
                  View failures
                </Link>
              </p>
            </AdminBanner>
          ) : null}
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStat
          label="Paid revenue"
          value={formatMoney(dashboard.paidRevenue)}
          hint={`${dashboard.paidCount} successful ${dashboard.paidCount === 1 ? "payment" : "payments"}${dashboard.refunded > 0 ? ` · ${formatMoney(dashboard.refunded)} refunded` : ""}`}
          icon={<CircleDollarSign className="size-4" aria-hidden="true" />}
          tone="dark"
        />
        <AdminStat
          label="Active orders"
          value={String(dashboard.activeOrders)}
          hint={`${dashboard.pendingOrders} awaiting confirmation`}
          icon={<ShoppingBag className="size-4" aria-hidden="true" />}
        />
        <AdminStat
          label="Customers"
          value={String(dashboard.customerCount)}
          hint={`${dashboard.newCustomers} joined in the last 30 days`}
          icon={<Users className="size-4" aria-hidden="true" />}
        />
        <AdminStat
          label="Average order"
          value={formatMoney(dashboard.averageOrderCents)}
          hint="Across successful payments"
          icon={<Coffee className="size-4" aria-hidden="true" />}
          tone="sage"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
        <AdminPanel
          title="Paid revenue · last 7 days"
          description="Orders with a successful payment, by placement date."
          action={
            <span className="text-bean-500 text-xs font-semibold">
              {formatMoney(dashboard.daily.reduce((sum, day) => sum + day.revenueCents, 0))}
            </span>
          }
        >
          <div className="px-5 pt-6 pb-5">
            <div className="flex h-48 items-end justify-between gap-2 sm:gap-4">
              {dashboard.daily.map((day) => {
                const height = Math.max(3, (day.revenueCents / maxRevenue) * 100);
                return (
                  <div key={day.key} className="flex flex-1 flex-col items-center gap-2">
                    <span className="text-bean-400 text-[0.58rem] font-medium tabular-nums">
                      {day.revenueCents > 0 ? formatMoneyCompact(day.revenueCents) : ""}
                    </span>
                    <div
                      className={cn(
                        "w-full max-w-12 rounded-t-lg transition-all",
                        day.revenueCents > 0
                          ? "from-copper-600 to-copper-400 bg-gradient-to-t"
                          : "bg-cream-200",
                      )}
                      style={{ height: `${height}%` }}
                      title={`${formatMoney(day.revenueCents)} · ${day.orders} orders`}
                    />
                    <span className="text-bean-400 text-[0.62rem] font-medium">
                      {formatShortDate(day.date)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </AdminPanel>

        <AdminPanel title="Order status" description="All orders in the system.">
          <div className="space-y-3 p-5">
            {dashboard.statusGroups.length === 0 ? (
              <p className="text-bean-400 text-sm">No orders yet.</p>
            ) : (
              dashboard.statusGroups
                .slice()
                .sort((a, b) => b._count - a._count)
                .map((slice) => {
                  const meta = ORDER_STATUS_META[slice.status as OrderStatusValue];
                  const share = statusTotal > 0 ? (slice._count / statusTotal) * 100 : 0;
                  return (
                    <div key={slice.status}>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-bean-600 flex items-center gap-2 font-medium">
                          <span className={cn("size-1.5 rounded-full", meta.dot)} />
                          {meta.label}
                        </span>
                        <span className="text-bean-400 tabular-nums">{slice._count}</span>
                      </div>
                      <div className="bg-cream-200 mt-1.5 h-1.5 overflow-hidden rounded-full">
                        <div
                          className={cn("h-full rounded-full", meta.dot)}
                          style={{ width: `${share}%` }}
                        />
                      </div>
                    </div>
                  );
                })
            )}
          </div>
        </AdminPanel>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
        <AdminPanel
          title="Recent orders"
          description="The six most recent placements."
          action={
            <Link
              href="/admin/orders"
              className="text-copper-700 inline-flex items-center gap-1 text-xs font-semibold hover:underline"
            >
              All orders
              <ArrowRight className="size-3" aria-hidden="true" />
            </Link>
          }
        >
          {dashboard.recentOrders.length === 0 ? (
            <p className="text-bean-400 px-5 py-10 text-center text-sm">No orders yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[38rem] text-left text-sm">
                <thead>
                  <tr className="border-bean-900/8 text-bean-400 border-b text-[0.6rem] tracking-wider uppercase">
                    <th scope="col" className="px-5 py-2.5 font-semibold">
                      Order
                    </th>
                    <th scope="col" className="px-5 py-2.5 font-semibold">
                      Customer
                    </th>
                    <th scope="col" className="px-5 py-2.5 font-semibold">
                      Status
                    </th>
                    <th scope="col" className="px-5 py-2.5 text-right font-semibold">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {dashboard.recentOrders.map((order) => {
                    const meta = ORDER_STATUS_META[order.status];
                    return (
                      <tr
                        key={order.id}
                        className="border-bean-900/8 hover:bg-cream-50/60 border-b last:border-0"
                      >
                        <td className="px-5 py-3">
                          <Link
                            href={`/admin/orders/${order.orderNumber}`}
                            className="text-bean-900 hover:text-copper-700 font-semibold"
                          >
                            {order.orderNumber}
                          </Link>
                          <p className="text-bean-400 text-[0.62rem]">
                            {formatShortDate(order.placedAt)} · {order._count.items} item
                            {order._count.items === 1 ? "" : "s"}
                          </p>
                        </td>
                        <td className="px-5 py-3">
                          <p className="text-bean-700 font-medium">{order.user.name}</p>
                          <p className="text-bean-400 truncate text-[0.62rem]">
                            {order.user.email}
                          </p>
                        </td>
                        <td className="px-5 py-3">
                          <Badge
                            tone={
                              order.status === "DELIVERED"
                                ? "sage"
                                : order.status === "PAYMENT_FAILED"
                                  ? "danger"
                                  : order.status === "PENDING"
                                    ? "gold"
                                    : "neutral"
                            }
                          >
                            {meta.label}
                          </Badge>
                        </td>
                        <td className="text-bean-900 px-5 py-3 text-right font-semibold tabular-nums">
                          {formatMoney(order.totalCents)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </AdminPanel>

        <div className="space-y-5">
          <AdminPanel title="Best sellers" description="By units sold, all time.">
            <ol className="divide-bean-900/8 divide-y">
              {dashboard.topItems.length === 0 ? (
                <li className="text-bean-400 px-5 py-8 text-center text-sm">No paid orders yet.</li>
              ) : (
                dashboard.topItems.map((item, index) => (
                  <li key={item.name} className="flex items-center gap-3 px-5 py-3">
                    <span className="bg-cream-100 text-bean-500 flex size-6 shrink-0 items-center justify-center rounded-full text-[0.6rem] font-bold">
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-bean-800 truncate text-sm font-medium">{item.name}</p>
                      <p className="text-bean-400 text-[0.62rem]">
                        {item.units} {item.units === 1 ? "bag" : "bags"}
                      </p>
                    </div>
                    <span className="text-bean-600 text-xs font-semibold tabular-nums">
                      {formatMoney(item.revenueCents)}
                    </span>
                  </li>
                ))
              )}
            </ol>
          </AdminPanel>

          <div className="border-bean-900/8 bg-cream-100/70 rounded-3xl border p-5">
            <p className="text-bean-700 flex items-center gap-2 text-xs font-semibold">
              <Package className="text-copper-600 size-4" aria-hidden="true" />
              Catalog health
            </p>
            <ul className="text-bean-500 mt-3 space-y-2 text-xs">
              <li className="flex items-center justify-between gap-2">
                <span>Products unavailable</span>
                <span
                  className={cn(
                    "font-semibold",
                    dashboard.unavailableProducts > 0 ? "text-amber-700" : "text-sage-700",
                  )}
                >
                  {dashboard.unavailableProducts}
                </span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span>Reviews collected</span>
                <span className="text-bean-800 font-semibold">{dashboard.pendingReviews}</span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span>Pending verification</span>
                <span
                  className={cn(
                    "font-semibold",
                    dashboard.pendingOrders > 0 ? "text-amber-700" : "text-sage-700",
                  )}
                >
                  {dashboard.pendingOrders}
                </span>
              </li>
            </ul>
            <Link
              href="/admin/products?status=unavailable"
              className="text-copper-700 mt-4 inline-flex items-center gap-1 text-xs font-semibold hover:underline"
            >
              Manage availability
              <ArrowRight className="size-3" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          {
            href: "/admin/wizard",
            icon: TriangleAlert,
            title: "Check wizard rules",
            text: "24 combinations must always resolve to a coherent origin, roast, and grind.",
          },
          {
            href: "/admin/content",
            icon: Clock,
            title: "Refresh editorial",
            text: "Keep the Learn and Coffee Hub pages current with the roast list.",
          },
          {
            href: "/admin/reports",
            icon: BarChart3,
            title: "Export a report",
            text: "Generate a PDF for sales, orders, or customers over any date range.",
          },
        ].map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="group border-bean-900/8 hover:border-bean-900/20 flex gap-3 rounded-2xl border bg-white/55 p-4 transition-colors hover:bg-white/80"
          >
            <span className="bg-cream-100 text-copper-600 flex size-9 shrink-0 items-center justify-center rounded-full">
              <action.icon className="size-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-bean-900 group-hover:text-copper-700 text-sm font-semibold">
                {action.title}
              </p>
              <p className="text-bean-400 mt-0.5 text-[0.7rem] leading-relaxed">{action.text}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
