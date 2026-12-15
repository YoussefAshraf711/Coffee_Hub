import "server-only";

import type { Prisma, PrismaClient } from "@prisma/client";

import { ORDER_STATUS_META, type OrderStatusValue } from "@/lib/constants";

type DbClient = PrismaClient | Prisma.TransactionClient;

export function orderNotificationContent(
  orderNumber: string,
  status: OrderStatusValue,
): { title: string; message: string } {
  const meta = ORDER_STATUS_META[status];
  return {
    title: `Order ${orderNumber} · ${meta.label}`,
    message: `${meta.description} Order reference: ${orderNumber}.`,
  };
}

export async function createOrderNotification(
  tx: DbClient,
  input: {
    userId: number;
    orderId: number;
    orderNumber: string;
    status: OrderStatusValue;
  },
): Promise<void> {
  const content = orderNotificationContent(input.orderNumber, input.status);

  await tx.notification.create({
    data: {
      userId: input.userId,
      orderId: input.orderId,
      type: "ORDER",
      title: content.title,
      message: content.message,
    },
  });
}

export async function createAccountNotification(
  tx: DbClient,
  input: { userId: number; title: string; message: string },
): Promise<void> {
  await tx.notification.create({
    data: {
      userId: input.userId,
      type: "ACCOUNT",
      title: input.title,
      message: input.message,
    },
  });
}
