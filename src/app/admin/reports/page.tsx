import Link from "next/link";
import { BarChart3, Download, Eye, FileText } from "lucide-react";

import { deleteReportAction, generateReportAction } from "@/actions/admin-reports";
import { AdminDeleteButton } from "@/components/admin/delete-button";
import { ReportForm } from "@/components/admin/report-form";
import { AdminBanner, AdminPageHeader, AdminPanel } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { db } from "@/lib/db";
import { formatDate, formatDateTime } from "@/lib/format";

export const metadata = { title: "Reports" };

const TYPE_LABELS = {
  SALES: "Sales",
  ORDERS: "Orders",
  CUSTOMERS: "Customers",
} as const;

function isoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const reports = await db.report.findMany({
    include: { generatedBy: { select: { name: true } } },
    orderBy: { generatedAt: "desc" },
    take: 40,
  });

  const end = new Date();
  const start = new Date(end.getTime() - 29 * 24 * 60 * 60 * 1000);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Commerce"
        title="Reports"
        description="Generate a live report for any date range. Reports are stored with a snapshot of the data, and every report exports to a print-ready PDF."
      />

      {query.created === "1" ? <AdminBanner tone="success">Report generated.</AdminBanner> : null}
      {query.deleted === "1" ? <AdminBanner tone="success">Report deleted.</AdminBanner> : null}

      <div className="grid gap-5 xl:grid-cols-[1fr_22rem]">
        <AdminPanel title="Report history" description="The 40 most recently generated reports.">
          {reports.length === 0 ? (
            <EmptyState
              className="m-5 border-0 bg-transparent"
              icon={<BarChart3 className="size-6" aria-hidden="true" />}
              title="No reports yet"
              description="Generate your first report using the form. Sales reports include revenue by period, top products, and recent orders."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[42rem] text-left text-sm">
                <thead>
                  <tr className="border-bean-900/8 text-bean-400 border-b text-[0.6rem] tracking-wider uppercase">
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Report
                    </th>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Range
                    </th>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Generated
                    </th>
                    <th scope="col" className="px-5 py-3 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map((report) => (
                    <tr
                      key={report.id}
                      className="border-bean-900/8 hover:bg-cream-50/60 border-b last:border-0"
                    >
                      <td className="px-5 py-3.5">
                        <Link
                          href={`/admin/reports/${report.id}`}
                          className="text-bean-900 hover:text-copper-700 font-semibold"
                        >
                          {report.title}
                        </Link>
                        <div className="mt-1 flex items-center gap-1.5">
                          <Badge
                            tone={
                              report.type === "SALES"
                                ? "gold"
                                : report.type === "ORDERS"
                                  ? "neutral"
                                  : "sage"
                            }
                          >
                            {TYPE_LABELS[report.type]}
                          </Badge>
                          <span className="text-bean-300 text-[0.6rem]">#{report.id}</span>
                        </div>
                      </td>
                      <td className="text-bean-500 px-5 py-3.5 text-xs">
                        {formatDate(report.rangeStart)} – {formatDate(report.rangeEnd)}
                      </td>
                      <td className="text-bean-500 px-5 py-3.5 text-xs">
                        {formatDateTime(report.generatedAt)}
                        <p className="text-bean-300 text-[0.6rem]">by {report.generatedBy.name}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            href={`/admin/reports/${report.id}`}
                            className="text-bean-400 hover:bg-cream-100 hover:text-bean-800 flex size-8 items-center justify-center rounded-full transition-colors"
                            aria-label={`View report ${report.title}`}
                          >
                            <Eye className="size-3.5" aria-hidden="true" />
                          </Link>
                          <a
                            href={`/admin/reports/${report.id}/pdf`}
                            className="text-bean-400 hover:bg-cream-100 hover:text-bean-800 flex size-8 items-center justify-center rounded-full transition-colors"
                            aria-label={`Download PDF for ${report.title}`}
                          >
                            <Download className="size-3.5" aria-hidden="true" />
                          </a>
                          <AdminDeleteButton
                            action={deleteReportAction}
                            idName="reportId"
                            idValue={report.id}
                            label="Delete"
                            confirmMessage={`Delete "${report.title}"? The snapshot cannot be recovered.`}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </AdminPanel>

        <div className="space-y-4">
          <AdminPanel
            title="Generate a report"
            description="Data is captured at the moment of generation."
          >
            <div className="p-5">
              <ReportForm
                action={generateReportAction}
                defaultStart={isoDate(start)}
                defaultEnd={isoDate(end)}
              />
            </div>
          </AdminPanel>

          <div className="border-bean-900/8 bg-cream-100/60 rounded-2xl border p-5">
            <p className="text-bean-800 flex items-center gap-2 text-sm font-semibold">
              <FileText className="text-copper-600 size-4" aria-hidden="true" />
              What is included
            </p>
            <ul className="text-bean-500 mt-2 space-y-1.5 text-xs leading-relaxed">
              <li>
                <span className="text-bean-700 font-semibold">Sales</span> — gross, refunds, net,
                revenue by day or month, top products.
              </li>
              <li>
                <span className="text-bean-700 font-semibold">Orders</span> — volume, status
                breakdown, fulfilment rate, chronological list.
              </li>
              <li>
                <span className="text-bean-700 font-semibold">Customers</span> — growth, active and
                suspended counts, top spend, new accounts.
              </li>
            </ul>
            <p className="text-bean-400 mt-3 text-[0.62rem]">
              Reports cover at most 366 days. Long ranges aggregate by month.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
