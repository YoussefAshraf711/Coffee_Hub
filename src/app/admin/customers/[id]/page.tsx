import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ChevronRight,
  Coffee,
  Mail,
  Phone,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Star,
  UserRound,
} from "lucide-react";

import { updateCustomerStatusAction } from "@/actions/admin-orders";
import { AdminBanner, AdminPanel } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { getAdminCustomer } from "@/lib/admin";
import { ORDER_STATUS_META } from "@/lib/constants";
import { formatDate, formatDateTime, formatMoney, pluralize } from "@/lib/format";
import { initials } from "@/lib/utils";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const customer = await getAdminCustomer(Number(id));
  return { title: customer ? customer.name : "Customer not found" };
}

const ERROR_MESSAGES: Record<string, string> = {
  self: "You cannot suspend your own administrator account.",
  admin: "Administrator accounts cannot be suspended from this console.",
  missing: "That customer no longer exists.",
  server: "We could not update the account. Please try again.",
};

export default async function AdminCustomerDetailPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const query = await searchParams;
  const customerId = Number(id);
  if (!Number.isInteger(customerId) || customerId <= 0) notFound();

  const customer = await getAdminCustomer(customerId);
  if (!customer) notFound();

  const paidOrders = customer.orders.filter((order) => order.payment?.status === "PAID");
  const lifetimeCents = paidOrders.reduce((sum, order) => sum + order.totalCents, 0);
  const errorKey = typeof query.error === "string" ? query.error : "";
  const errorMessage = ERROR_MESSAGES[errorKey];

  return (
    <div className="space-y-6">
      <Link
        href="/admin/customers"
        className="text-bean-500 hover:text-bean-900 inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Customers
      </Link>

      {errorMessage ? <AdminBanner tone="danger">{errorMessage}</AdminBanner> : null}
      {query.updated === "1" ? (
        <AdminBanner tone="success">Account status updated and the customer notified.</AdminBanner>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="bg-bean-950 text-cream-50 flex size-14 items-center justify-center rounded-full text-lg font-bold">
            {initials(customer.name)}
          </span>
          <div>
            <p className="text-copper-600 text-[0.62rem] font-bold tracking-[0.2em] uppercase">
              Customer · joined {formatDate(customer.createdAt)}
            </p>
            <h1 className="mt-1 text-3xl">{customer.name}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <Badge tone={customer.role === "ADMIN" ? "gold" : "outline"}>
                {customer.role === "ADMIN" ? "Administrator" : "Customer"}
              </Badge>
              <Badge tone={customer.status === "ACTIVE" ? "sage" : "danger"}>
                {customer.status === "ACTIVE" ? "Active" : "Suspended"}
              </Badge>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href={`mailto:${customer.email}`}
            className={buttonStyles({ variant: "outline", size: "sm" })}
          >
            <Mail className="size-3.5" aria-hidden="true" />
            Email
          </a>
          {customer.role === "CUSTOMER" ? (
            <form action={updateCustomerStatusAction}>
              <input type="hidden" name="userId" value={customer.id} />
              <input
                type="hidden"
                name="intent"
                value={customer.status === "ACTIVE" ? "suspend" : "activate"}
              />
              <button
                type="submit"
                className={
                  customer.status === "ACTIVE"
                    ? buttonStyles({ variant: "danger", size: "sm" })
                    : buttonStyles({ size: "sm" })
                }
              >
                {customer.status === "ACTIVE" ? (
                  <>
                    <ShieldAlert className="size-3.5" aria-hidden="true" />
                    Suspend account
                  </>
                ) : (
                  <>
                    <ShieldCheck className="size-3.5" aria-hidden="true" />
                    Reactivate account
                  </>
                )}
              </button>
            </form>
          ) : null}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Lifetime value",
            value: formatMoney(lifetimeCents),
            hint: `${paidOrders.length} paid ${pluralize(paidOrders.length, "order")}`,
            icon: ShoppingBag,
          },
          {
            label: "Orders",
            value: String(customer.orders.length),
            hint: `${customer.orders.filter((order) => order.status === "PENDING").length} pending`,
            icon: ShoppingBag,
          },
          {
            label: "Coffee profiles",
            value: String(customer.profiles.length),
            hint: "Saved brew recipes",
            icon: Coffee,
          },
          {
            label: "Reviews",
            value: String(customer._count.reviews),
            hint: `${customer._count.notifications} notifications`,
            icon: Star,
          },
        ].map((stat) => (
          <div key={stat.label} className="border-bean-900/8 rounded-2xl border bg-white/60 p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-bean-400 text-[0.6rem] font-semibold tracking-wider uppercase">
                {stat.label}
              </p>
              <stat.icon className="text-copper-600 size-4" aria-hidden="true" />
            </div>
            <p className="text-bean-950 mt-2 text-2xl font-semibold tabular-nums">{stat.value}</p>
            <p className="text-bean-400 text-[0.62rem]">{stat.hint}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <AdminPanel
          title="Order history"
          description="Every order placed with this account."
          action={
            <Link
              href={`/admin/orders?q=${encodeURIComponent(customer.email)}`}
              className="text-copper-700 inline-flex items-center gap-1 text-xs font-semibold hover:underline"
            >
              Filter orders
              <ChevronRight className="size-3" aria-hidden="true" />
            </Link>
          }
        >
          {customer.orders.length === 0 ? (
            <EmptyState
              className="m-5 border-0 bg-transparent py-10"
              icon={<ShoppingBag className="size-6" aria-hidden="true" />}
              title="No orders yet"
              description="This customer has not completed checkout."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[30rem] text-left text-sm">
                <thead>
                  <tr className="border-bean-900/8 text-bean-400 border-b text-[0.6rem] tracking-wider uppercase">
                    <th scope="col" className="px-5 py-2.5 font-semibold">
                      Order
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
                  {customer.orders.map((order) => (
                    <tr key={order.id} className="border-bean-900/8 border-b last:border-0">
                      <td className="px-5 py-3">
                        <Link
                          href={`/admin/orders/${order.orderNumber}`}
                          className="text-bean-900 hover:text-copper-700 font-mono text-xs font-semibold"
                        >
                          {order.orderNumber}
                        </Link>
                        <p className="text-bean-400 text-[0.6rem]">{formatDate(order.placedAt)}</p>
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
                          {ORDER_STATUS_META[order.status].label}
                        </Badge>
                      </td>
                      <td className="text-bean-900 px-5 py-3 text-right font-semibold tabular-nums">
                        {formatMoney(order.totalCents)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </AdminPanel>

        <div className="space-y-5">
          <AdminPanel title="Contact">
            <dl className="space-y-3 p-5 text-xs">
              <div>
                <dt className="text-bean-400 flex items-center gap-1.5">
                  <Mail className="size-3.5" aria-hidden="true" />
                  Email
                </dt>
                <dd className="text-bean-800 mt-0.5 font-medium break-all">{customer.email}</dd>
              </div>
              <div>
                <dt className="text-bean-400 flex items-center gap-1.5">
                  <Phone className="size-3.5" aria-hidden="true" />
                  Phone
                </dt>
                <dd className="text-bean-800 mt-0.5 font-medium">
                  {customer.phone ?? "Not provided"}
                </dd>
              </div>
              <div>
                <dt className="text-bean-400 flex items-center gap-1.5">
                  <UserRound className="size-3.5" aria-hidden="true" />
                  Member since
                </dt>
                <dd className="text-bean-800 mt-0.5 font-medium">
                  {formatDateTime(customer.createdAt)}
                </dd>
              </div>
            </dl>
          </AdminPanel>

          <AdminPanel title="Coffee profiles" description="Saved brew recipes, newest first.">
            {customer.profiles.length === 0 ? (
              <p className="text-bean-400 px-5 py-8 text-center text-xs">No saved profiles.</p>
            ) : (
              <ul className="divide-bean-900/8 divide-y">
                {customer.profiles.map((profile) => (
                  <li key={profile.id} className="px-5 py-3">
                    <p className="text-bean-800 text-sm font-medium">
                      {profile.product?.name ?? "Deleted coffee"}
                    </p>
                    <p className="text-bean-400 text-[0.62rem]">
                      {profile.brewMethod?.name ?? "Deleted method"} ·{" "}
                      {profile.updatedAt ? formatDate(profile.updatedAt) : "—"}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </AdminPanel>

          <div className="border-bean-900/8 bg-cream-100/60 rounded-2xl border p-5">
            <p className="text-bean-800 text-sm font-semibold">Account access</p>
            <p className="text-bean-400 mt-1 text-xs leading-relaxed">
              Suspending an account invalidates the next request from their session. Their order
              history is preserved. Administrators cannot be suspended here.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
