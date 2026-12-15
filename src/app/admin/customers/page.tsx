import Link from "next/link";
import { Eye, Search, Users } from "lucide-react";

import { AdminBanner, AdminPageHeader, AdminPagination, AdminPanel } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Select } from "@/components/ui/field";
import {
  listAdminCustomers,
  parseAdminPage,
  parseAdminSearch,
  parseAdminStatus,
} from "@/lib/admin";
import { formatDate, pluralize } from "@/lib/format";
import { initials } from "@/lib/utils";

export const metadata = { title: "Customers" };

const STATUS_OPTIONS = ["active", "suspended", "admins"] as const;

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const q = parseAdminSearch(params.q);
  const status = parseAdminStatus(params.status, STATUS_OPTIONS);
  const page = parseAdminPage(params.page);
  const { customers, total, pages } = await listAdminCustomers({ q, status, page });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Commerce"
        title="Customers"
        description={`${total} ${pluralize(total, "account")}. Suspend abusive accounts, reactivate them, and review a customer's orders and coffee profiles.`}
      />

      {params.updated === "1" ? (
        <AdminBanner tone="success">
          Customer status updated. They were notified by email.
        </AdminBanner>
      ) : null}
      {params.error === "missing" ? (
        <AdminBanner tone="danger">That customer no longer exists.</AdminBanner>
      ) : null}

      <AdminPanel>
        <form
          action="/admin/customers"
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
              placeholder="Search name, email, phone…"
              aria-label="Search customers"
              className="pl-9"
            />
          </div>
          <Select
            name="status"
            defaultValue={status}
            aria-label="Filter by account status"
            className="w-full sm:w-44"
          >
            <option value="">All accounts</option>
            <option value="active">Active customers</option>
            <option value="suspended">Suspended</option>
            <option value="admins">Administrators</option>
          </Select>
          <button type="submit" className={buttonStyles({ size: "md" })}>
            Filter
          </button>
          {q || status ? (
            <Link
              href="/admin/customers"
              className={buttonStyles({ variant: "ghost", size: "md" })}
            >
              Reset
            </Link>
          ) : null}
        </form>

        {customers.length === 0 ? (
          <EmptyState
            className="m-5 border-0 bg-transparent"
            icon={<Users className="size-6" aria-hidden="true" />}
            title="No accounts match"
            description="Try a different search term or account status."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[48rem] text-left text-sm">
              <thead>
                <tr className="border-bean-900/8 text-bean-400 border-b text-[0.6rem] tracking-wider uppercase">
                  <th scope="col" className="px-5 py-3 font-semibold">
                    Customer
                  </th>
                  <th scope="col" className="px-5 py-3 text-center font-semibold">
                    Orders
                  </th>
                  <th scope="col" className="px-5 py-3 text-center font-semibold">
                    Profiles
                  </th>
                  <th scope="col" className="px-5 py-3 font-semibold">
                    Joined
                  </th>
                  <th scope="col" className="px-5 py-3 font-semibold">
                    Status
                  </th>
                  <th scope="col" className="px-5 py-3 text-right font-semibold">
                    Open
                  </th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <tr
                    key={customer.id}
                    className="border-bean-900/8 hover:bg-cream-50/60 border-b last:border-0"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="bg-bean-950 text-cream-50 flex size-8 shrink-0 items-center justify-center rounded-full text-[0.6rem] font-bold">
                          {initials(customer.name)}
                        </span>
                        <div className="min-w-0">
                          <Link
                            href={`/admin/customers/${customer.id}`}
                            className="text-bean-900 hover:text-copper-700 font-semibold"
                          >
                            {customer.name}
                          </Link>
                          <p className="text-bean-400 truncate text-[0.62rem]">{customer.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="text-bean-500 px-5 py-3.5 text-center text-xs tabular-nums">
                      {customer._count.orders}
                    </td>
                    <td className="text-bean-500 px-5 py-3.5 text-center text-xs tabular-nums">
                      {customer._count.profiles}
                    </td>
                    <td className="text-bean-500 px-5 py-3.5 text-xs">
                      {formatDate(customer.createdAt)}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap items-center gap-1">
                        {customer.role === "ADMIN" ? <Badge tone="gold">Admin</Badge> : null}
                        <Badge tone={customer.status === "ACTIVE" ? "sage" : "danger"}>
                          {customer.status === "ACTIVE" ? "Active" : "Suspended"}
                        </Badge>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        href={`/admin/customers/${customer.id}`}
                        className="text-bean-400 hover:bg-cream-100 hover:text-bean-800 inline-flex size-8 items-center justify-center rounded-full transition-colors"
                        aria-label={`Open ${customer.name}`}
                      >
                        <Eye className="size-3.5" aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <AdminPagination
          basePath="/admin/customers"
          page={page}
          pages={pages}
          params={{ q, status }}
        />
      </AdminPanel>
    </div>
  );
}
