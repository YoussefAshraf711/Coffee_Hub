import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Download, FileWarning } from "lucide-react";

import { AdminBanner, AdminPageHeader, AdminPanel } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { db } from "@/lib/db";
import { formatDate, formatDateTime, formatMoney, pluralize } from "@/lib/format";
import { ORDER_STATUS_META } from "@/lib/constants";
import type { ReportData } from "@/lib/reports";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const metadata: Metadata = { title: "Report" };

function parseReportData(raw: string): ReportData | null {
  try {
    const parsed = JSON.parse(raw) as ReportData;
    return parsed && typeof parsed === "object" && "kind" in parsed ? parsed : null;
  } catch {
    return null;
  }
}

function SummaryCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="border-bean-900/8 rounded-2xl border bg-white/60 p-4">
      <p className="text-bean-400 text-[0.6rem] font-semibold tracking-wider uppercase">{label}</p>
      <p className="text-bean-950 mt-1.5 text-xl font-semibold tabular-nums">{value}</p>
      {hint ? <p className="text-bean-400 mt-0.5 text-[0.62rem]">{hint}</p> : null}
    </div>
  );
}

export default async function AdminReportDetailPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const query = await searchParams;
  const reportId = Number(id);
  if (!Number.isInteger(reportId) || reportId <= 0) notFound();

  const report = await db.report.findUnique({
    where: { id: reportId },
    include: { generatedBy: { select: { name: true } } },
  });
  if (!report) notFound();

  const data = parseReportData(report.dataJson);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/reports"
          className="text-bean-500 hover:text-bean-900 inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Reports
        </Link>
        <a href={`/admin/reports/${report.id}/pdf`} className={buttonStyles({ size: "sm" })}>
          <Download className="size-3.5" aria-hidden="true" />
          Download PDF
        </a>
      </div>

      {query.created === "1" ? (
        <AdminBanner tone="success">Report generated and saved as a snapshot.</AdminBanner>
      ) : null}

      <AdminPageHeader
        eyebrow={`Report #${report.id} · ${report.type.toLowerCase()}`}
        title={report.title}
        description={`Covers ${formatDate(report.rangeStart)} – ${formatDate(report.rangeEnd)} · generated ${formatDateTime(report.generatedAt)} by ${report.generatedBy.name}`}
        actions={
          <Badge
            tone={report.type === "SALES" ? "gold" : report.type === "ORDERS" ? "neutral" : "sage"}
          >
            {report.type}
          </Badge>
        }
      />

      {!data ? (
        <AdminBanner tone="danger">
          <p className="flex items-center gap-2">
            <FileWarning className="size-4" aria-hidden="true" />
            This report&apos;s snapshot could not be read. It may have been created by an older
            version.
          </p>
        </AdminBanner>
      ) : null}

      {data?.kind === "SALES" ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <SummaryCard
              label="Gross sales"
              value={formatMoney(data.summary.grossCents)}
              hint={`${data.summary.successfulOrders} successful orders`}
            />
            <SummaryCard
              label="Refunded"
              value={formatMoney(data.summary.refundedCents)}
              hint="Cancelled paid orders"
            />
            <SummaryCard
              label="Net retained"
              value={formatMoney(data.summary.netCents)}
              hint="Gross minus refunds"
            />
            <SummaryCard
              label="Average order"
              value={formatMoney(data.summary.averageOrderCents)}
              hint="Across successful payments"
            />
            <SummaryCard
              label="Units sold"
              value={String(data.summary.unitsSold)}
              hint="250g-equivalent bags"
            />
            <SummaryCard
              label="All orders in range"
              value={String(data.summary.allOrders)}
              hint="Including failed and cancelled"
            />
          </div>

          <div className="grid gap-5 xl:grid-cols-2">
            <AdminPanel title="Revenue by period" description="Successful payments only.">
              {data.series.length === 0 ? (
                <p className="text-bean-400 px-5 py-10 text-center text-sm">
                  No successful payments in this range.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-bean-900/8 text-bean-400 border-b text-[0.6rem] tracking-wider uppercase">
                        <th className="px-5 py-2.5 font-semibold">Period</th>
                        <th className="px-5 py-2.5 text-right font-semibold">Orders</th>
                        <th className="px-5 py-2.5 text-right font-semibold">Revenue</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.series.map((point) => (
                        <tr key={point.label} className="border-bean-900/8 border-b last:border-0">
                          <td className="text-bean-600 px-5 py-2.5 font-mono text-xs">
                            {point.label}
                          </td>
                          <td className="text-bean-500 px-5 py-2.5 text-right tabular-nums">
                            {point.orders}
                          </td>
                          <td className="text-bean-900 px-5 py-2.5 text-right font-semibold tabular-nums">
                            {formatMoney(point.revenueCents)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </AdminPanel>

            <AdminPanel title="Top products" description="By units sold in the range.">
              {data.topProducts.length === 0 ? (
                <p className="text-bean-400 px-5 py-10 text-center text-sm">No products sold.</p>
              ) : (
                <ol className="divide-bean-900/8 divide-y">
                  {data.topProducts.map((product, index) => (
                    <li key={product.name} className="flex items-center gap-3 px-5 py-3">
                      <span className="bg-cream-100 text-bean-500 flex size-6 shrink-0 items-center justify-center rounded-full text-[0.6rem] font-bold">
                        {index + 1}
                      </span>
                      <span className="text-bean-700 min-w-0 flex-1 truncate text-sm">
                        {product.name}
                      </span>
                      <span className="text-bean-400 text-xs tabular-nums">
                        {product.units} units
                      </span>
                      <span className="text-bean-800 w-20 text-right text-xs font-semibold tabular-nums">
                        {formatMoney(product.revenueCents)}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </AdminPanel>
          </div>

          <AdminPanel title="Recent orders" description="The latest 25 orders in the range.">
            <ReportOrderTable
              orders={data.orders.map((order) => ({
                ...order,
                statusLabel: ORDER_STATUS_META[order.status].label,
              }))}
            />
          </AdminPanel>
        </>
      ) : null}

      {data?.kind === "ORDERS" ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <SummaryCard label="Total orders" value={String(data.summary.totalOrders)} />
            <SummaryCard label="Delivered" value={String(data.summary.delivered)} />
            <SummaryCard label="Cancelled" value={String(data.summary.cancelled)} />
            <SummaryCard label="Failed payments" value={String(data.summary.failed)} />
            <SummaryCard
              label="Fulfilment rate"
              value={`${(data.summary.fulfilmentRate * 100).toFixed(1)}%`}
              hint="Delivered ÷ all orders"
            />
            <SummaryCard
              label="Units"
              value={String(data.summary.units)}
              hint={`${data.summary.averageItems.toFixed(1)} lines per order`}
            />
          </div>

          <AdminPanel title="Status breakdown">
            <ul className="divide-bean-900/8 divide-y">
              {data.statuses.map((status) => (
                <li key={status.status} className="flex items-center justify-between px-5 py-2.5">
                  <span className="text-bean-600 text-sm">{status.label}</span>
                  <span className="text-bean-900 text-sm font-semibold tabular-nums">
                    {status.count}
                  </span>
                </li>
              ))}
            </ul>
          </AdminPanel>

          <AdminPanel title="Orders in range" description="Newest first.">
            <ReportOrderTable
              orders={data.orders.map((order) => ({
                ...order,
                statusLabel: ORDER_STATUS_META[order.status].label,
              }))}
            />
          </AdminPanel>
        </>
      ) : null}

      {data?.kind === "CUSTOMERS" ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <SummaryCard label="Total customers" value={String(data.summary.totalCustomers)} />
            <SummaryCard
              label="New in range"
              value={String(data.summary.newCustomers)}
              hint="Joined inside the date range"
            />
            <SummaryCard label="Active accounts" value={String(data.summary.activeCustomers)} />
            <SummaryCard label="Suspended" value={String(data.summary.suspendedCustomers)} />
            <SummaryCard
              label="Buying customers"
              value={String(data.summary.buyingCustomers)}
              hint="At least one paid order"
            />
            <SummaryCard label="Revenue in range" value={formatMoney(data.summary.revenueCents)} />
          </div>

          <div className="grid gap-5 xl:grid-cols-2">
            <AdminPanel title="Top customers" description="By spend in the range.">
              {data.topCustomers.length === 0 ? (
                <p className="text-bean-400 px-5 py-10 text-center text-sm">
                  No customer purchases in this range.
                </p>
              ) : (
                <ol className="divide-bean-900/8 divide-y">
                  {data.topCustomers.map((customer, index) => (
                    <li key={customer.email} className="flex items-center gap-3 px-5 py-3">
                      <span className="bg-cream-100 text-bean-500 flex size-6 shrink-0 items-center justify-center rounded-full text-[0.6rem] font-bold">
                        {index + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-bean-700 truncate text-sm">{customer.name}</p>
                        <p className="text-bean-400 truncate text-[0.62rem]">{customer.email}</p>
                      </div>
                      <span className="text-bean-400 text-xs tabular-nums">
                        {customer.orders} {pluralize(customer.orders, "order")}
                      </span>
                      <span className="text-bean-800 w-20 text-right text-xs font-semibold tabular-nums">
                        {formatMoney(customer.spentCents)}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </AdminPanel>

            <AdminPanel title="New customers" description="Joined inside the range.">
              {data.newList.length === 0 ? (
                <p className="text-bean-400 px-5 py-10 text-center text-sm">
                  No new accounts in this range.
                </p>
              ) : (
                <ul className="divide-bean-900/8 divide-y">
                  {data.newList.map((customer) => (
                    <li
                      key={customer.email}
                      className="flex items-center justify-between gap-3 px-5 py-3"
                    >
                      <div className="min-w-0">
                        <p className="text-bean-700 truncate text-sm">{customer.name}</p>
                        <p className="text-bean-400 truncate text-[0.62rem]">{customer.email}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-bean-500 text-xs">{formatDate(customer.createdAt)}</p>
                        <p className="text-bean-400 text-[0.62rem]">
                          {customer.orders} {pluralize(customer.orders, "order")}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </AdminPanel>
          </div>
        </>
      ) : null}
    </div>
  );
}

function ReportOrderTable({
  orders,
}: {
  orders: {
    orderNumber: string;
    customer: string;
    email: string;
    placedAt: string;
    totalCents: number;
    statusLabel: string;
    paymentStatus: string;
  }[];
}) {
  if (orders.length === 0) {
    return <p className="text-bean-400 px-5 py-10 text-center text-sm">No orders in this range.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[40rem] text-left text-sm">
        <thead>
          <tr className="border-bean-900/8 text-bean-400 border-b text-[0.6rem] tracking-wider uppercase">
            <th className="px-5 py-2.5 font-semibold">Order</th>
            <th className="px-5 py-2.5 font-semibold">Customer</th>
            <th className="px-5 py-2.5 font-semibold">Placed</th>
            <th className="px-5 py-2.5 font-semibold">Status</th>
            <th className="px-5 py-2.5 text-right font-semibold">Total</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.orderNumber} className="border-bean-900/8 border-b last:border-0">
              <td className="px-5 py-3">
                <Link
                  href={`/admin/orders/${order.orderNumber}`}
                  className="text-bean-900 hover:text-copper-700 font-mono text-xs font-semibold"
                >
                  {order.orderNumber}
                </Link>
              </td>
              <td className="px-5 py-3">
                <p className="text-bean-700">{order.customer}</p>
                <p className="text-bean-400 text-[0.62rem]">{order.email}</p>
              </td>
              <td className="text-bean-500 px-5 py-3 text-xs">{formatDate(order.placedAt)}</td>
              <td className="text-bean-500 px-5 py-3 text-xs">{order.statusLabel}</td>
              <td className="text-bean-900 px-5 py-3 text-right font-semibold tabular-nums">
                {formatMoney(order.totalCents)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
