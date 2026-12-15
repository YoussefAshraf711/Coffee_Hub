import type { OrderStatusValue } from "@/lib/constants";

/**
 * Order lifecycle:
 *
 *   PENDING ──► CONFIRMED ──► PREPARING ──► SHIPPED ──► DELIVERED
 *      │            │             │
 *      ├──► PAYMENT_FAILED        └──► CANCELLED
 *      └──► CANCELLED
 *
 * A CONFIRMED order requires a PAID payment (enforced in the service layer).
 * Customers may cancel only while an order is PENDING or CONFIRMED.
 */

export const ADMIN_TRANSITIONS: Record<OrderStatusValue, readonly OrderStatusValue[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PREPARING", "CANCELLED"],
  PREPARING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
  PAYMENT_FAILED: ["PENDING", "CANCELLED"],
};

export const CUSTOMER_CANCELLABLE: readonly OrderStatusValue[] = ["PENDING", "CONFIRMED"];

export const ACTIVE_ORDER_STATUSES: readonly OrderStatusValue[] = [
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "SHIPPED",
];

export function canAdminTransition(from: OrderStatusValue, to: OrderStatusValue): boolean {
  return ADMIN_TRANSITIONS[from].includes(to);
}

export function canCustomerCancel(status: OrderStatusValue): boolean {
  return CUSTOMER_CANCELLABLE.includes(status);
}

export function requiresPaidPayment(to: OrderStatusValue): boolean {
  return to === "CONFIRMED" || to === "PREPARING" || to === "SHIPPED" || to === "DELIVERED";
}

export function nextAdminStatuses(status: OrderStatusValue): readonly OrderStatusValue[] {
  return ADMIN_TRANSITIONS[status];
}

export function isTerminalStatus(status: OrderStatusValue): boolean {
  return status === "DELIVERED" || status === "CANCELLED";
}
