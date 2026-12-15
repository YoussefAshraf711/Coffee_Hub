import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { renderReportPdf, type ReportData } from "@/lib/reports";
import { slugify } from "@/lib/utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function parseReportData(raw: string): ReportData | null {
  try {
    const parsed = JSON.parse(raw) as ReportData;
    return parsed && typeof parsed === "object" && "kind" in parsed ? parsed : null;
  } catch {
    return null;
  }
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return new NextResponse("Sign in required.", { status: 401 });
  if (user.role !== "ADMIN") return new NextResponse("Forbidden.", { status: 403 });

  const { id } = await params;
  const reportId = Number(id);
  if (!Number.isInteger(reportId) || reportId <= 0) {
    return new NextResponse("Report not found.", { status: 404 });
  }

  const report = await db.report.findUnique({
    where: { id: reportId },
    include: { generatedBy: { select: { name: true } } },
  });
  if (!report) return new NextResponse("Report not found.", { status: 404 });

  const data = parseReportData(report.dataJson);
  if (!data) {
    return new NextResponse("This report snapshot could not be read.", { status: 422 });
  }

  const pdf = await renderReportPdf({
    id: report.id,
    type: report.type,
    title: report.title,
    rangeStart: report.rangeStart,
    rangeEnd: report.rangeEnd,
    generatedAt: report.generatedAt,
    generatedBy: report.generatedBy.name,
    data,
  });

  const filename = `coffee-hub-${slugify(report.title) || report.type.toLowerCase()}-${report.id}.pdf`;

  return new NextResponse(new Uint8Array(pdf), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Content-Length": String(pdf.byteLength),
      "Cache-Control": "private, no-store",
    },
  });
}
