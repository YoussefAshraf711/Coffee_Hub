"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { errorResult, parseForm, type ActionResult } from "@/lib/forms";
import { buildReportData } from "@/lib/reports";
import { reportSchema } from "@/lib/validation";

const DAY_MS = 24 * 60 * 60 * 1000;

export async function generateReportAction(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const admin = await requireAdmin("/admin/reports");
  const parsed = parseForm(reportSchema, formData);
  if (!parsed.success) return parsed.state;

  const start = new Date(`${parsed.data.start}T00:00:00.000Z`);
  const end = new Date(`${parsed.data.end}T23:59:59.999Z`);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return errorResult("Choose a valid date range.");
  }
  if (start > end) {
    return errorResult("The start date must be before the end date.");
  }
  if (end.getTime() - start.getTime() > 366 * DAY_MS) {
    return errorResult("Reports can cover at most 366 days.");
  }

  let reportId: number;
  try {
    const { title, data } = await buildReportData(parsed.data.type, { start, end });
    const report = await db.report.create({
      data: {
        type: parsed.data.type,
        title,
        rangeStart: start,
        rangeEnd: end,
        dataJson: JSON.stringify(data),
        generatedById: admin.id,
      },
    });
    reportId = report.id;
    revalidatePath("/admin/reports");
  } catch (error) {
    console.error("[admin] Report generation failed", error);
    return errorResult("We could not generate that report. Please try again.");
  }

  redirect(`/admin/reports/${reportId}?created=1`);
}

export async function deleteReportAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const reportId = Number(formData.get("reportId"));
  if (!Number.isInteger(reportId) || reportId <= 0) redirect("/admin/reports");

  await db.report.deleteMany({ where: { id: reportId } });
  revalidatePath("/admin/reports");
  redirect("/admin/reports?deleted=1");
}
