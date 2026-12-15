"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireAdmin } from "@/lib/auth";
import { type OrderStatusValue, ORDER_STATUS_META } from "@/lib/constants";
import { db } from "@/lib/db";
import { errorResult, parseForm, type ActionResult } from "@/lib/forms";
import { sendMail } from "@/lib/mailer";
import { createAccountNotification, createOrderNotification } from "@/lib/notifications";
import { canAdminTransition, requiresPaidPayment } from "@/lib/order-state";
import { wizardRuleSchema } from "@/lib/validation";

// ---------------------------------------------------------------------------
// Order lifecycle
// ---------------------------------------------------------------------------

export async function updateOrderStatusAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const orderNumber = String(formData.get("orderNumber") ?? "");
  const target = String(formData.get("status") ?? "") as OrderStatusValue;

  if (!orderNumber) redirect("/admin/orders");
  if (!(target in ORDER_STATUS_META)) {
    redirect(`/admin/orders/${orderNumber}?error=invalid`);
  }

  const order = await db.order.findUnique({
    where: { orderNumber },
    include: {
      payment: { select: { status: true, amountCents: true } },
      user: { select: { id: true, name: true, email: true } },
    },
  });

  if (!order) redirect("/admin/orders?error=missing");
  if (!canAdminTransition(order.status, target)) {
    redirect(`/admin/orders/${orderNumber}?error=transition`);
  }
  if (requiresPaidPayment(target) && order.payment?.status !== "PAID") {
    redirect(`/admin/orders/${orderNumber}?error=payment`);
  }

  try {
    await db.$transaction(async (tx) => {
      await tx.order.update({
        where: { id: order.id },
        data: {
          status: target,
          cancelledAt:
            target === "CANCELLED" ? new Date() : order.status === "CANCELLED" ? null : undefined,
        },
      });

      if (target === "CANCELLED" && order.payment?.status === "PAID") {
        await tx.payment.update({
          where: { orderId: order.id },
          data: { status: "REFUNDED" },
        });
      }

      await tx.orderEvent.create({
        data: {
          orderId: order.id,
          status: target,
          note: `Status changed by an administrator from ${ORDER_STATUS_META[order.status].label} to ${ORDER_STATUS_META[target].label}.`,
        },
      });

      await createOrderNotification(tx, {
        userId: order.userId,
        orderId: order.id,
        orderNumber: order.orderNumber,
        status: target,
      });
    });
  } catch (error) {
    console.error("[admin] Order status update failed", error);
    redirect(`/admin/orders/${orderNumber}?error=server`);
  }

  await sendMail({
    to: order.user.email,
    subject: `Order ${order.orderNumber} is now ${ORDER_STATUS_META[target].label.toLowerCase()}`,
    text: [
      `Hi ${order.user.name},`,
      "",
      `Your Coffee Hub order ${order.orderNumber} has been updated.`,
      `New status: ${ORDER_STATUS_META[target].label}`,
      "",
      ORDER_STATUS_META[target].description,
      "",
      "You can follow the order in your account at any time.",
    ].join("\n"),
  });

  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${order.orderNumber}`);
  revalidatePath("/account");
  revalidatePath("/account/orders");
  revalidatePath(`/account/orders/${order.orderNumber}`);
  revalidatePath("/", "layout");

  redirect(`/admin/orders/${order.orderNumber}?updated=${target}`);
}

// ---------------------------------------------------------------------------
// Customer accounts
// ---------------------------------------------------------------------------

export async function updateCustomerStatusAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const userId = Number(formData.get("userId"));
  const intent = formData.get("intent");

  if (!Number.isInteger(userId) || userId <= 0) redirect("/admin/customers");
  if (intent !== "suspend" && intent !== "activate") redirect(`/admin/customers/${userId}`);

  const customer = await db.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true, role: true, status: true },
  });

  if (!customer) redirect("/admin/customers?error=missing");
  if (customer.id === admin.id) {
    redirect(`/admin/customers/${customer.id}?error=self`);
  }
  if (customer.role === "ADMIN") {
    redirect(`/admin/customers/${customer.id}?error=admin`);
  }

  const nextStatus = intent === "suspend" ? "SUSPENDED" : "ACTIVE";
  if (customer.status === nextStatus) {
    redirect(`/admin/customers/${customer.id}?updated=1`);
  }

  try {
    await db.$transaction(async (tx) => {
      await tx.user.update({ where: { id: customer.id }, data: { status: nextStatus } });
      await createAccountNotification(tx, {
        userId: customer.id,
        title: intent === "suspend" ? "Account suspended" : "Account reactivated",
        message:
          intent === "suspend"
            ? "Your Coffee Hub account has been suspended by an administrator. Contact us if you believe this was a mistake."
            : "Your Coffee Hub account has been reactivated. Welcome back — your order history is intact.",
      });
    });
  } catch (error) {
    console.error("[admin] Customer status update failed", error);
    redirect(`/admin/customers/${customer.id}?error=server`);
  }

  await sendMail({
    to: customer.email,
    subject:
      intent === "suspend"
        ? "Your Coffee Hub account was suspended"
        : "Your Coffee Hub account is active again",
    text:
      intent === "suspend"
        ? `Hi ${customer.name},\n\nYour Coffee Hub account has been suspended. Please contact us if you believe this was a mistake.`
        : `Hi ${customer.name},\n\nYour Coffee Hub account is active again. Your order history and coffee profiles are intact.`,
  });

  revalidatePath("/admin/customers");
  revalidatePath(`/admin/customers/${customer.id}`);
  redirect(`/admin/customers/${customer.id}?updated=1`);
}

// ---------------------------------------------------------------------------
// Wizard mapping
// ---------------------------------------------------------------------------

export async function updateWizardRuleAction(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  await requireAdmin();
  const parsed = parseForm(wizardRuleSchema, formData);
  if (!parsed.success) return parsed.state;

  const [rule, origin] = await Promise.all([
    db.wizardRule.findUnique({
      where: { id: parsed.data.ruleId },
      select: { id: true, brewMethodId: true, drinkStyle: true, flavorPref: true },
    }),
    db.origin.findUnique({ where: { id: parsed.data.originId }, select: { id: true } }),
  ]);

  if (!rule) return errorResult("That wizard rule no longer exists.");
  if (!origin) return errorResult("Choose a valid origin.");

  if (parsed.data.productId) {
    const product = await db.product.findUnique({
      where: { id: parsed.data.productId },
      select: { id: true, originId: true },
    });
    if (!product) return errorResult("That recommended product no longer exists.");
    if (product.originId !== origin.id) {
      return errorResult("The recommended product must belong to the selected origin.");
    }
  }

  try {
    await db.wizardRule.update({
      where: { id: rule.id },
      data: {
        originId: parsed.data.originId,
        productId: parsed.data.productId ?? null,
        roastLevel: parsed.data.roastLevel,
        grindSize: parsed.data.grindSize,
        rationale: parsed.data.rationale,
        priority: parsed.data.priority,
      },
    });
    revalidatePath("/admin/wizard");
    revalidatePath("/wizard");
    revalidatePath("/");
  } catch (error) {
    console.error("[admin] Wizard rule update failed", error);
    return errorResult("We could not update that wizard rule.");
  }

  return {
    status: "success",
    message: "Wizard rule updated. The change is live on the public wizard.",
  };
}
