"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireUser } from "@/lib/auth";
import { getCartForView } from "@/lib/cart";
import { CURRENCY } from "@/lib/constants";
import { db } from "@/lib/db";
import { errorResult, parseForm, type ActionResult } from "@/lib/forms";
import { createOrderNotification } from "@/lib/notifications";
import { canCustomerCancel } from "@/lib/order-state";
import { generateOrderNumber } from "@/lib/orders";
import { chargeCard } from "@/lib/payment";
import { totalsFromLines } from "@/lib/pricing";
import { checkoutSchema, cardPaymentSchema } from "@/lib/validation";

function refreshOrderViews(orderNumber?: string) {
  revalidatePath("/cart");
  revalidatePath("/account");
  revalidatePath("/account/orders");
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  if (orderNumber) revalidatePath(`/account/orders/${orderNumber}`);
  revalidatePath("/", "layout");
}

function mergeCardErrors(
  state: ActionResult,
  fieldErrors: Record<string, string[]> | undefined,
): ActionResult {
  if (!fieldErrors) return state;
  return { ...state, errors: { ...state.errors, ...fieldErrors } };
}

export async function placeOrderAction(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const user = await requireUser("/checkout");

  const checkout = parseForm(checkoutSchema, formData);
  const card = parseForm(cardPaymentSchema, formData);
  if (!checkout.success) {
    return card.success ? checkout.state : mergeCardErrors(checkout.state, card.state.errors);
  }
  if (!card.success) return card.state;

  const cart = await getCartForView();
  if (!cart || cart.lines.length === 0) {
    return errorResult("Your bag is empty. Add a coffee before checking out.");
  }

  const unavailable = cart.lines.filter((line) => !line.product.isAvailable);
  if (unavailable.length > 0) {
    return errorResult(
      `${unavailable.map((line) => line.product.name).join(", ")} ${
        unavailable.length === 1 ? "is" : "are"
      } no longer available. Please remove ${
        unavailable.length === 1 ? "it" : "them"
      } from your bag.`,
    );
  }

  // Recalculate on the server from the live product prices. Never trust totals
  // supplied by the browser.
  const totals = totalsFromLines(
    cart.lines.map((line) => ({ unitPriceCents: line.unitPriceCents, quantity: line.quantity })),
  );

  let orderNumber: string;
  let orderId: number;

  try {
    const created = await db.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          userId: user.id,
          status: "PENDING",
          subtotalCents: totals.subtotalCents,
          shippingCents: totals.shippingCents,
          totalCents: totals.totalCents,
          deliveryAddress: checkout.data.deliveryAddress,
          notes: checkout.data.notes ?? null,
          items: {
            create: cart.lines.map((line) => ({
              productId: line.product.id,
              productName: line.product.name,
              originCountry: line.product.origin.country,
              unitPriceCents: line.unitPriceCents,
              quantity: line.quantity,
              grindSize: line.grindSize,
              roastLevel: line.roastLevel,
              weightGrams: line.weightGrams,
              lineTotalCents: line.lineTotalCents,
            })),
          },
          events: {
            create: {
              status: "PENDING",
              note: "Order placed. Awaiting payment authorisation.",
            },
          },
        },
        select: { id: true, orderNumber: true },
      });

      await tx.payment.create({
        data: {
          orderId: order.id,
          amountCents: totals.totalCents,
          currency: CURRENCY,
          status: "PENDING",
          provider: "sandbox",
          method: "card",
        },
      });

      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

      if (user.address !== checkout.data.deliveryAddress) {
        await tx.user.update({
          where: { id: user.id },
          data: { address: checkout.data.deliveryAddress },
        });
      }

      return order;
    });

    orderId = created.id;
    orderNumber = created.orderNumber;
  } catch (error) {
    console.error("[orders] Could not create order", error);
    return errorResult("We could not create your order right now. Please try again.");
  }

  const outcome = await chargeCard({
    amountCents: totals.totalCents,
    currency: CURRENCY,
    orderNumber,
    card: card.data,
  });

  try {
    if (outcome.ok) {
      await db.$transaction(async (tx) => {
        await tx.payment.update({
          where: { orderId },
          data: {
            status: "PAID",
            reference: outcome.reference,
            method: outcome.method,
            failureReason: null,
            paidAt: new Date(),
          },
        });
        await tx.orderEvent.create({
          data: {
            orderId,
            status: "PENDING",
            note: `Payment of ${(totals.totalCents / 100).toFixed(2)} USD authorised (${outcome.reference}).`,
          },
        });
        await createOrderNotification(tx, {
          userId: user.id,
          orderId,
          orderNumber,
          status: "PENDING",
        });
      });

      refreshOrderViews(orderNumber);
    } else {
      await db.$transaction(async (tx) => {
        await tx.payment.update({
          where: { orderId },
          data: {
            status: "FAILED",
            method: outcome.method,
            failureReason: outcome.reason,
          },
        });
        await tx.order.update({
          where: { id: orderId },
          data: { status: "PAYMENT_FAILED" },
        });
        await tx.orderEvent.create({
          data: { orderId, status: "PAYMENT_FAILED", note: outcome.reason },
        });
        await createOrderNotification(tx, {
          userId: user.id,
          orderId,
          orderNumber,
          status: "PAYMENT_FAILED",
        });
      });

      refreshOrderViews(orderNumber);
    }
  } catch (error) {
    console.error("[orders] Could not settle payment", error);
    return errorResult(
      "Your order was created, but we could not record the payment result. Open your orders to review it.",
    );
  }

  if (!outcome.ok) {
    redirect(`/checkout/payment/${orderNumber}?failed=1`);
  }

  redirect(`/account/orders/${orderNumber}?placed=1`);
}

export async function retryPaymentAction(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const user = await requireUser("/account/orders");

  const orderNumber = String(formData.get("orderNumber") ?? "");
  const parsed = parseForm(cardPaymentSchema, formData);
  if (!parsed.success) return parsed.state;

  const order = await db.order.findFirst({
    where: { orderNumber, userId: user.id },
    include: { payment: true },
  });

  if (!order) return errorResult("That order could not be found.");
  if (order.status !== "PAYMENT_FAILED" || !order.payment) {
    return errorResult("This order does not need a payment retry.");
  }

  const outcome = await chargeCard({
    amountCents: order.totalCents,
    currency: order.payment.currency,
    orderNumber: order.orderNumber,
    card: parsed.data,
  });

  try {
    if (outcome.ok) {
      await db.$transaction(async (tx) => {
        await tx.payment.update({
          where: { orderId: order.id },
          data: {
            status: "PAID",
            reference: outcome.reference,
            method: outcome.method,
            failureReason: null,
            paidAt: new Date(),
          },
        });
        await tx.order.update({
          where: { id: order.id },
          data: { status: "PENDING" },
        });
        await tx.orderEvent.create({
          data: {
            orderId: order.id,
            status: "PENDING",
            note: `Payment authorised on retry (${outcome.reference}).`,
          },
        });
        await createOrderNotification(tx, {
          userId: user.id,
          orderId: order.id,
          orderNumber: order.orderNumber,
          status: "PENDING",
        });
      });
    } else {
      await db.$transaction(async (tx) => {
        await tx.payment.update({
          where: { orderId: order.id },
          data: {
            status: "FAILED",
            method: outcome.method,
            failureReason: outcome.reason,
          },
        });
        await tx.orderEvent.create({
          data: {
            orderId: order.id,
            status: "PAYMENT_FAILED",
            note: `Retry failed: ${outcome.reason}`,
          },
        });
      });

      refreshOrderViews(order.orderNumber);
      return errorResult(outcome.reason);
    }
  } catch (error) {
    console.error("[orders] Payment retry failed", error);
    return errorResult("We could not process that payment. Please try again.");
  }

  refreshOrderViews(order.orderNumber);
  redirect(`/account/orders/${order.orderNumber}?placed=1`);
}

export async function cancelOrderAction(formData: FormData): Promise<void> {
  const user = await requireUser("/account/orders");
  const orderNumber = String(formData.get("orderNumber") ?? "");

  const order = await db.order.findFirst({
    where: { orderNumber, userId: user.id },
    include: { payment: true },
  });

  if (!order || !canCustomerCancel(order.status)) {
    redirect(`/account/orders/${orderNumber}?cancel=not-allowed`);
  }

  await db.$transaction(async (tx) => {
    await tx.order.update({
      where: { id: order.id },
      data: { status: "CANCELLED", cancelledAt: new Date() },
    });
    if (order.payment?.status === "PAID") {
      await tx.payment.update({
        where: { orderId: order.id },
        data: { status: "REFUNDED" },
      });
    }
    await tx.orderEvent.create({
      data: {
        orderId: order.id,
        status: "CANCELLED",
        note: "Cancelled by the customer before preparation.",
      },
    });
    await createOrderNotification(tx, {
      userId: user.id,
      orderId: order.id,
      orderNumber: order.orderNumber,
      status: "CANCELLED",
    });
  });

  refreshOrderViews(order.orderNumber);
  redirect(`/account/orders/${order.orderNumber}?cancelled=1`);
}
