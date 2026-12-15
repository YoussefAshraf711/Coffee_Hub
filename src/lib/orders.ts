import "server-only";

import { randomBytes } from "node:crypto";
import type { Prisma } from "@prisma/client";

import { db } from "@/lib/db";

/** Human-readable, non-sequential order reference (e.g. CH-2601-9F3A2B). */
export function generateOrderNumber(now = new Date()): string {
  const year = String(now.getUTCFullYear()).slice(2);
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  return `CH-${year}${month}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

export const orderDetailInclude = {
  items: {
    orderBy: { id: "asc" },
    include: {
      product: {
        select: { slug: true, name: true, origin: { select: { country: true, accent: true } } },
      },
    },
  },
  payment: true,
  events: { orderBy: { createdAt: "desc" } },
  notifications: { orderBy: { createdAt: "desc" } },
  reviews: { select: { productId: true } },
} satisfies Prisma.OrderInclude;

export type OrderDetail = Prisma.OrderGetPayload<{ include: typeof orderDetailInclude }>;

export async function getOrderForUser(
  orderNumber: string,
  userId: number,
): Promise<OrderDetail | null> {
  return db.order.findFirst({
    where: { orderNumber, userId },
    include: orderDetailInclude,
  });
}

export const adminOrderDetailInclude = {
  ...orderDetailInclude,
  user: { select: { id: true, name: true, email: true, phone: true } },
} satisfies Prisma.OrderInclude;

export type AdminOrderDetail = Prisma.OrderGetPayload<{
  include: typeof adminOrderDetailInclude;
}>;

export async function getOrderForAdmin(orderNumber: string): Promise<AdminOrderDetail | null> {
  return db.order.findFirst({
    where: { orderNumber },
    include: adminOrderDetailInclude,
  });
}

export const orderSummaryInclude = {
  items: { select: { productName: true, quantity: true } },
  payment: { select: { status: true } },
} satisfies Prisma.OrderInclude;

export type OrderSummary = Prisma.OrderGetPayload<{ include: typeof orderSummaryInclude }>;

export async function listOrdersForUser(userId: number, limit?: number): Promise<OrderSummary[]> {
  return db.order.findMany({
    where: { userId },
    include: orderSummaryInclude,
    orderBy: { placedAt: "desc" },
    ...(limit ? { take: limit } : {}),
  });
}

export async function getRecentOrderForUser(userId: number): Promise<OrderSummary | null> {
  return db.order.findFirst({
    where: { userId },
    include: orderSummaryInclude,
    orderBy: { placedAt: "desc" },
  });
}

export function orderStatusCounts(statuses: string[]): Record<string, number> {
  return statuses.reduce<Record<string, number>>((counts, status) => {
    counts[status] = (counts[status] ?? 0) + 1;
    return counts;
  }, {});
}
