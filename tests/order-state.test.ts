import { describe, expect, it } from "vitest";

import {
  ADMIN_TRANSITIONS,
  canAdminTransition,
  canCustomerCancel,
  isTerminalStatus,
  nextAdminStatuses,
  requiresPaidPayment,
} from "@/lib/order-state";
import { ORDER_STATUSES } from "@/lib/constants";

describe("admin order transitions", () => {
  it("follows the happy path from pending to delivered", () => {
    expect(canAdminTransition("PENDING", "CONFIRMED")).toBe(true);
    expect(canAdminTransition("CONFIRMED", "PREPARING")).toBe(true);
    expect(canAdminTransition("PREPARING", "SHIPPED")).toBe(true);
    expect(canAdminTransition("SHIPPED", "DELIVERED")).toBe(true);
  });

  it("blocks skipping steps and leaving terminal states", () => {
    expect(canAdminTransition("PENDING", "SHIPPED")).toBe(false);
    expect(canAdminTransition("SHIPPED", "CANCELLED")).toBe(false);
    expect(canAdminTransition("DELIVERED", "PENDING")).toBe(false);
    expect(canAdminTransition("CANCELLED", "PENDING")).toBe(false);
  });

  it("allows cancelling while work is still in progress", () => {
    for (const status of ["PENDING", "CONFIRMED", "PREPARING"] as const) {
      expect(canAdminTransition(status, "CANCELLED")).toBe(true);
    }
  });

  it("only exposes known statuses in every transition list", () => {
    for (const status of ORDER_STATUSES) {
      for (const target of ADMIN_TRANSITIONS[status]) {
        expect(ORDER_STATUSES).toContain(target);
      }
    }
  });

  it("returns the same list as nextAdminStatuses", () => {
    expect(nextAdminStatuses("PAYMENT_FAILED")).toEqual(["PENDING", "CANCELLED"]);
    expect(nextAdminStatuses("DELIVERED")).toEqual([]);
  });
});

describe("payment and cancellation rules", () => {
  it("requires a paid payment before fulfilment states", () => {
    expect(requiresPaidPayment("CONFIRMED")).toBe(true);
    expect(requiresPaidPayment("PREPARING")).toBe(true);
    expect(requiresPaidPayment("SHIPPED")).toBe(true);
    expect(requiresPaidPayment("DELIVERED")).toBe(true);
  });

  it("does not require a paid payment to cancel or retry", () => {
    expect(requiresPaidPayment("PENDING")).toBe(false);
    expect(requiresPaidPayment("CANCELLED")).toBe(false);
    expect(requiresPaidPayment("PAYMENT_FAILED")).toBe(false);
  });

  it("lets customers cancel only before preparation", () => {
    expect(canCustomerCancel("PENDING")).toBe(true);
    expect(canCustomerCancel("CONFIRMED")).toBe(true);
    expect(canCustomerCancel("PREPARING")).toBe(false);
    expect(canCustomerCancel("SHIPPED")).toBe(false);
  });

  it("marks delivered and cancelled as terminal", () => {
    expect(isTerminalStatus("DELIVERED")).toBe(true);
    expect(isTerminalStatus("CANCELLED")).toBe(true);
    expect(isTerminalStatus("SHIPPED")).toBe(false);
  });
});
