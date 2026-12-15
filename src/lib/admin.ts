import "server-only";

import { cache } from "react";
import type { Prisma } from "@prisma/client";

import type { OrderStatusValue } from "@/lib/constants";
import { ORDER_STATUSES } from "@/lib/constants";
import { db } from "@/lib/db";
import { slugify } from "@/lib/utils";

export const ADMIN_PAGE_SIZE = 12;

export function parseAdminPage(value: string | string[] | undefined): number {
  const raw = Array.isArray(value) ? value[0] : value;
  const page = Number(raw);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

export function parseAdminSearch(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value;
  return typeof raw === "string" ? raw.trim().slice(0, 80) : "";
}

export function parseAdminStatus<T extends string>(
  value: string | string[] | undefined,
  allowed: readonly T[],
): T | "" {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw && (allowed as readonly string[]).includes(raw) ? (raw as T) : "";
}

export const isOrderStatus = (value: string): value is OrderStatusValue =>
  (ORDER_STATUSES as readonly string[]).includes(value);

/** Build a unique slug for a catalog record, appending -2, -3, … on collision. */
export async function uniqueSlug(
  model: "product" | "origin" | "flavorCategory" | "flavorNote" | "brewMethod",
  source: string,
  excludeId?: number,
): Promise<string> {
  const base = slugify(source) || "untitled";
  let candidate = base;
  let suffix = 2;

  for (;;) {
    const existing =
      model === "product"
        ? await db.product.findUnique({ where: { slug: candidate }, select: { id: true } })
        : model === "origin"
          ? await db.origin.findUnique({ where: { slug: candidate }, select: { id: true } })
          : model === "flavorCategory"
            ? await db.flavorCategory.findUnique({
                where: { slug: candidate },
                select: { id: true },
              })
            : model === "flavorNote"
              ? await db.flavorNote.findUnique({
                  where: { slug: candidate },
                  select: { id: true },
                })
              : await db.brewMethod.findUnique({
                  where: { slug: candidate },
                  select: { id: true },
                });

    if (!existing || existing.id === excludeId) return candidate;
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }
}

export const getAdminCatalogOptions = cache(async () => {
  const [origins, products, brewMethods, categories] = await Promise.all([
    db.origin.findMany({ orderBy: [{ sortOrder: "asc" }, { country: "asc" }] }),
    db.product.findMany({
      select: {
        id: true,
        name: true,
        slug: true,
        isAvailable: true,
        originId: true,
        origin: { select: { country: true } },
      },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
    db.brewMethod.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }),
    db.flavorCategory.findMany({
      include: { notes: { orderBy: [{ sortOrder: "asc" }, { name: "asc" }] } },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
  ]);

  return { origins, products, brewMethods, categories };
});

export async function getAdminProduct(id: number) {
  return db.product.findUnique({
    where: { id },
    include: {
      origin: { select: { country: true } },
      flavorNotes: { select: { flavorNoteId: true } },
      _count: { select: { orderItems: true, reviews: true, profiles: true } },
    },
  });
}

export async function getAdminOrigin(id: number) {
  return db.origin.findUnique({
    where: { id },
    include: {
      flavorNotes: { select: { flavorNoteId: true } },
      _count: { select: { products: true, wizardRules: true } },
    },
  });
}

export async function getAdminFlavorCategory(id: number) {
  return db.flavorCategory.findUnique({
    where: { id },
    include: { _count: { select: { notes: true } } },
  });
}

export async function getAdminFlavorNote(id: number) {
  return db.flavorNote.findUnique({ where: { id } });
}

export async function getAdminBrewMethod(id: number) {
  return db.brewMethod.findUnique({
    where: { id },
    include: { _count: { select: { profiles: true, wizardRules: true } } },
  });
}

export async function getAdminContentBlock(id: number) {
  return db.contentBlock.findUnique({ where: { id } });
}

export async function getAdminCustomer(id: number) {
  return db.user.findUnique({
    where: { id },
    include: {
      orders: {
        orderBy: { placedAt: "desc" },
        select: {
          id: true,
          orderNumber: true,
          status: true,
          totalCents: true,
          placedAt: true,
          payment: { select: { status: true } },
        },
      },
      profiles: {
        orderBy: { updatedAt: "desc" },
        include: {
          product: { select: { name: true } },
          brewMethod: { select: { name: true } },
        },
      },
      _count: { select: { reviews: true, notifications: true } },
    },
  });
}

export const adminOrderListSelect = {
  id: true,
  orderNumber: true,
  status: true,
  totalCents: true,
  placedAt: true,
  user: { select: { id: true, name: true, email: true } },
  payment: { select: { status: true, method: true } },
  _count: { select: { items: true } },
} satisfies Prisma.OrderSelect;

export type AdminOrderRow = Prisma.OrderGetPayload<{ select: typeof adminOrderListSelect }>;

export async function listAdminOrders(input: { q: string; status: string; page: number }) {
  const where: Prisma.OrderWhereInput = {};

  if (input.status && isOrderStatus(input.status)) where.status = input.status;
  if (input.q) {
    where.OR = [
      { orderNumber: { contains: input.q } },
      { user: { name: { contains: input.q } } },
      { user: { email: { contains: input.q } } },
    ];
  }

  const [orders, total] = await Promise.all([
    db.order.findMany({
      where,
      select: adminOrderListSelect,
      orderBy: { placedAt: "desc" },
      skip: (input.page - 1) * ADMIN_PAGE_SIZE,
      take: ADMIN_PAGE_SIZE,
    }),
    db.order.count({ where }),
  ]);

  return { orders, total, pages: Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE)) };
}

export async function listAdminProducts(input: { q: string; status: string; page: number }) {
  const where: Prisma.ProductWhereInput = {};

  if (input.status === "available") where.isAvailable = true;
  if (input.status === "unavailable") where.isAvailable = false;
  if (input.status === "featured") where.isFeatured = true;
  if (input.q) {
    where.OR = [
      { name: { contains: input.q } },
      { slug: { contains: input.q } },
      { origin: { country: { contains: input.q } } },
    ];
  }

  const [products, total] = await Promise.all([
    db.product.findMany({
      where,
      include: {
        origin: { select: { country: true, accent: true } },
        _count: { select: { orderItems: true, reviews: true, flavorNotes: true } },
      },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      skip: (input.page - 1) * ADMIN_PAGE_SIZE,
      take: ADMIN_PAGE_SIZE,
    }),
    db.product.count({ where }),
  ]);

  return { products, total, pages: Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE)) };
}

export async function listAdminCustomers(input: { q: string; status: string; page: number }) {
  const where: Prisma.UserWhereInput = {};

  if (input.status === "active") where.status = "ACTIVE";
  if (input.status === "suspended") where.status = "SUSPENDED";
  if (input.status === "admins") where.role = "ADMIN";
  if (input.q) {
    where.OR = [
      { name: { contains: input.q } },
      { email: { contains: input.q } },
      { phone: { contains: input.q } },
    ];
  }

  const [customers, total] = await Promise.all([
    db.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
        _count: { select: { orders: true, profiles: true, reviews: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (input.page - 1) * ADMIN_PAGE_SIZE,
      take: ADMIN_PAGE_SIZE,
    }),
    db.user.count({ where }),
  ]);

  return { customers, total, pages: Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE)) };
}

export async function getAdminDashboard() {
  const now = new Date();
  const since30 = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const since7 = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const [
    revenue,
    refunds,
    activeOrders,
    pendingOrders,
    failedPayments,
    customerCount,
    newCustomers,
    statusGroups,
    recentOrders,
    paidOrders,
    topItems,
    unavailableProducts,
    pendingReviews,
  ] = await Promise.all([
    db.payment.aggregate({
      where: { status: "PAID" },
      _sum: { amountCents: true },
      _count: true,
    }),
    db.payment.aggregate({
      where: { status: "REFUNDED" },
      _sum: { amountCents: true },
    }),
    db.order.count({ where: { status: { in: ["PENDING", "CONFIRMED", "PREPARING", "SHIPPED"] } } }),
    db.order.count({ where: { status: "PENDING" } }),
    db.payment.count({ where: { status: "FAILED" } }),
    db.user.count({ where: { role: "CUSTOMER" } }),
    db.user.count({ where: { role: "CUSTOMER", createdAt: { gte: since30 } } }),
    db.order.groupBy({ by: ["status"], _count: true }),
    db.order.findMany({
      select: adminOrderListSelect,
      orderBy: { placedAt: "desc" },
      take: 6,
    }),
    db.order.findMany({
      where: { placedAt: { gte: since7 }, payment: { status: "PAID" } },
      select: { placedAt: true, totalCents: true },
    }),
    db.orderItem.groupBy({
      by: ["productName"],
      where: { order: { payment: { status: "PAID" } } },
      _sum: { quantity: true, lineTotalCents: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 5,
    }),
    db.product.count({ where: { isAvailable: false } }),
    db.review.count(),
  ]);

  const daily = Array.from({ length: 7 }, (_, index) => {
    const day = new Date(now.getTime() - (6 - index) * 24 * 60 * 60 * 1000);
    const key = day.toISOString().slice(0, 10);
    return { key, date: day, revenueCents: 0, orders: 0 };
  });

  for (const order of paidOrders) {
    const key = order.placedAt.toISOString().slice(0, 10);
    const entry = daily.find((item) => item.key === key);
    if (entry) {
      entry.revenueCents += order.totalCents;
      entry.orders += 1;
    }
  }

  const paidCount = revenue._count;
  const paidRevenue = revenue._sum.amountCents ?? 0;

  return {
    paidRevenue,
    paidCount,
    refunded: refunds._sum.amountCents ?? 0,
    averageOrderCents: paidCount > 0 ? Math.round(paidRevenue / paidCount) : 0,
    activeOrders,
    pendingOrders,
    failedPayments,
    customerCount,
    newCustomers,
    statusGroups,
    recentOrders,
    daily,
    topItems: topItems.map((item) => ({
      name: item.productName,
      units: item._sum.quantity ?? 0,
      revenueCents: item._sum.lineTotalCents ?? 0,
    })),
    unavailableProducts,
    pendingReviews,
  };
}
