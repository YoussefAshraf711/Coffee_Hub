import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Bell, CheckCircle2, Coffee, Package, Sparkles, Star } from "lucide-react";

import { OrderProgress, OrderStatusBadge } from "@/components/account/order-status";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { requireUser } from "@/lib/auth";
import { ORDER_STATUS_META, type OrderStatusValue } from "@/lib/constants";
import { db } from "@/lib/db";
import { formatDate, formatMoney, pluralize } from "@/lib/format";
import { listOrdersForUser } from "@/lib/orders";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Account overview" };

export default async function AccountOverviewPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const query = await searchParams;

  const [totalOrders, activeOrders, profileCount, reviewCount, orders, profiles, notifications] =
    await Promise.all([
      db.order.count({ where: { userId: user.id } }),
      db.order.count({
        where: {
          userId: user.id,
          status: { in: ["PENDING", "CONFIRMED", "PREPARING", "SHIPPED"] },
        },
      }),
      db.coffeeProfile.count({ where: { userId: user.id } }),
      db.review.count({ where: { userId: user.id } }),
      listOrdersForUser(user.id, 2),
      db.coffeeProfile.findMany({
        where: { userId: user.id },
        include: {
          product: { select: { name: true, slug: true } },
          brewMethod: { select: { name: true } },
        },
        orderBy: { updatedAt: "desc" },
        take: 2,
      }),
      db.notification.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 3,
      }),
    ]);

  const latestOrder = orders[0] ?? null;
  const stats = [
    { label: "Orders placed", value: totalOrders, icon: Package },
    { label: "In progress", value: activeOrders, icon: Sparkles },
    { label: "Saved profiles", value: profileCount, icon: Coffee },
    { label: "Reviews written", value: reviewCount, icon: Star },
  ];

  return (
    <div className="space-y-8">
      {query.welcome === "1" ? (
        <div className="border-sage-200 bg-sage-50 flex items-start gap-3 rounded-3xl border p-5">
          <CheckCircle2 className="text-sage-700 mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="text-sage-900 text-sm font-semibold">Welcome to Coffee Hub.</p>
            <p className="text-sage-800/80 mt-1 text-sm leading-relaxed">
              Your account is ready. Start with the Brew Wizard, or save a coffee profile for the
              cup you already love.
            </p>
          </div>
        </div>
      ) : null}

      <section className="bg-bean-950 text-cream-100 relative overflow-hidden rounded-3xl p-6 sm:p-8">
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background:
              "radial-gradient(ellipse 60% 80% at 95% 0%, rgb(189 87 41 / 0.35), transparent 70%)",
          }}
        />
        <div className="relative flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="text-copper-300 text-[0.68rem] font-semibold tracking-[0.22em] uppercase">
              {new Date().getHours() < 12 ? "Good morning" : "Good afternoon"}
            </p>
            <h2 className="text-cream-50 mt-2 text-3xl text-balance">
              {user.name.split(" ")[0]}, your next cup is waiting.
            </h2>
            <p className="text-cream-200/75 mt-2 max-w-xl text-sm leading-relaxed">
              {latestOrder
                ? `Order ${latestOrder.orderNumber} is ${ORDER_STATUS_META[
                    latestOrder.status as OrderStatusValue
                  ].label.toLowerCase()}.`
                : "You have not placed an order yet. The wizard can point you at the right first bag."}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/wizard" className={buttonStyles({ variant: "copper" })}>
              Brew wizard
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/products"
              className={buttonStyles({
                variant: "outline",
                className: "border-cream-50/25 text-cream-50 hover:bg-cream-50/10",
              })}
            >
              Shop coffee
            </Link>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="border-bean-900/8 shadow-card rounded-2xl border bg-white/50 p-4"
          >
            <stat.icon className="text-copper-600 size-4" aria-hidden="true" />
            <p className="text-bean-950 mt-3 text-2xl font-semibold">{stat.value}</p>
            <p className="text-bean-400 mt-0.5 text-[0.68rem] font-medium tracking-wide uppercase">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <section className="border-bean-900/8 shadow-card rounded-3xl border bg-white/55 p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl">Latest order</h2>
            <Link
              href="/account/orders"
              className="text-copper-700 text-xs font-semibold hover:underline"
            >
              All orders
            </Link>
          </div>

          {latestOrder ? (
            <div className="mt-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-bean-950 font-mono text-sm font-semibold">
                    {latestOrder.orderNumber}
                  </p>
                  <p className="text-bean-400 mt-0.5 text-xs">
                    Placed {formatDate(latestOrder.placedAt)} ·{" "}
                    {formatMoney(latestOrder.totalCents)}
                  </p>
                </div>
                <OrderStatusBadge status={latestOrder.status as OrderStatusValue} />
              </div>

              <div className="mt-5">
                <OrderProgress status={latestOrder.status as OrderStatusValue} />
              </div>

              <div className="border-bean-900/8 mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                <p className="text-bean-500 text-sm">
                  {latestOrder.items.reduce((sum, item) => sum + item.quantity, 0)} bags ·{" "}
                  {latestOrder.items
                    .map((item) => item.productName)
                    .slice(0, 2)
                    .join(", ")}
                  {latestOrder.items.length > 2 ? "…" : ""}
                </p>
                <Link
                  href={`/account/orders/${latestOrder.orderNumber}`}
                  className={buttonStyles({ variant: "secondary", size: "sm" })}
                >
                  Track order
                </Link>
              </div>
            </div>
          ) : (
            <EmptyState
              className="mt-5 border-0 bg-transparent px-4 py-10"
              icon={<Package className="size-5" aria-hidden="true" />}
              title="No orders yet"
              description="When you place your first order, its journey appears here from roast to doorstep."
              action={
                <Link href="/products" className={buttonStyles({ size: "sm" })}>
                  Find a coffee
                </Link>
              }
            />
          )}
        </section>

        <section className="border-bean-900/8 shadow-card rounded-3xl border bg-white/55 p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl">Notifications</h2>
            <Link
              href="/account/notifications"
              className="text-copper-700 text-xs font-semibold hover:underline"
            >
              View all
            </Link>
          </div>

          {notifications.length > 0 ? (
            <ul className="divide-bean-900/8 mt-4 divide-y">
              {notifications.map((notification) => (
                <li key={notification.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-start gap-2.5">
                    <span
                      className={cn(
                        "mt-1.5 size-1.5 shrink-0 rounded-full",
                        notification.readAt ? "bg-bean-200" : "bg-copper-500",
                      )}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p
                        className={cn(
                          "truncate text-sm",
                          notification.readAt
                            ? "text-bean-600 font-medium"
                            : "text-bean-950 font-semibold",
                        )}
                      >
                        {notification.title}
                      </p>
                      <p className="text-bean-400 mt-0.5 line-clamp-2 text-xs leading-relaxed">
                        {notification.message}
                      </p>
                      <p className="text-bean-300 mt-1 text-[0.62rem] tracking-wide uppercase">
                        {formatDate(notification.createdAt)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="bg-cream-100 text-bean-500 mt-5 flex items-start gap-2.5 rounded-2xl p-4 text-sm">
              <Bell className="text-bean-400 mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <p>Order updates and account notices will collect here.</p>
            </div>
          )}
        </section>
      </div>

      <section className="border-bean-900/8 shadow-card rounded-3xl border bg-white/55 p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl">Saved coffee profiles</h2>
            <p className="text-bean-400 mt-1 text-xs">
              A profile remembers the coffee, grind, and brewing tool — reorder in one click.
            </p>
          </div>
          <Link
            href="/account/profiles"
            className="text-copper-700 shrink-0 text-xs font-semibold hover:underline"
          >
            Manage
          </Link>
        </div>

        {profiles.length > 0 ? (
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {profiles.map((profile) => (
              <li key={profile.id} className="border-bean-900/8 bg-cream-50 rounded-2xl border p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-bean-950 text-sm font-semibold">{profile.name}</p>
                    <p className="text-bean-400 mt-0.5 text-xs">
                      {profile.product.name} · {profile.brewMethod.name}
                    </p>
                  </div>
                  <Badge tone="neutral">{profile.weightGrams}g</Badge>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="bg-cream-100 mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
            <p className="text-bean-500 text-sm">
              No profiles yet. Save your favourite recipe to make repeat orders effortless.
            </p>
            <Link href="/account/profiles" className={buttonStyles({ size: "sm" })}>
              Create a profile
            </Link>
          </div>
        )}
      </section>

      <p className="text-bean-400 text-center text-xs">
        {totalOrders} {pluralize(totalOrders, "order")} placed · Member since{" "}
        {formatDate(user.createdAt)}
      </p>
    </div>
  );
}
