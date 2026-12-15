"use server";

import { revalidatePath } from "next/cache";

import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

export async function markNotificationReadAction(formData: FormData): Promise<void> {
  const user = await requireUser("/account/notifications");
  const notificationId = Number(formData.get("notificationId"));
  if (!Number.isInteger(notificationId) || notificationId <= 0) return;

  await db.notification.updateMany({
    where: { id: notificationId, userId: user.id, readAt: null },
    data: { readAt: new Date() },
  });

  revalidatePath("/account/notifications");
  revalidatePath("/account");
  revalidatePath("/account", "layout");
}

export async function markAllNotificationsReadAction(): Promise<void> {
  const user = await requireUser("/account/notifications");

  await db.notification.updateMany({
    where: { userId: user.id, readAt: null },
    data: { readAt: new Date() },
  });

  revalidatePath("/account/notifications");
  revalidatePath("/account");
  revalidatePath("/account", "layout");
}

export async function deleteNotificationAction(formData: FormData): Promise<void> {
  const user = await requireUser("/account/notifications");
  const notificationId = Number(formData.get("notificationId"));
  if (!Number.isInteger(notificationId) || notificationId <= 0) return;

  await db.notification.deleteMany({ where: { id: notificationId, userId: user.id } });

  revalidatePath("/account/notifications");
  revalidatePath("/account");
  revalidatePath("/account", "layout");
}
