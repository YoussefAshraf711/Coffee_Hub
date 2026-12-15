"use server";

import { revalidatePath } from "next/cache";

import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { errorResult, parseForm, successResult, type ActionResult } from "@/lib/forms";
import { reviewSchema } from "@/lib/validation";

export async function submitReviewAction(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return errorResult("Sign in to review a coffee.");

  const parsed = parseForm(reviewSchema, formData);
  if (!parsed.success) return parsed.state;

  const { productId, rating, comment } = parsed.data;

  const product = await db.product.findUnique({
    where: { id: productId },
    select: { slug: true, name: true },
  });
  if (!product) return errorResult("That coffee could not be found.");

  // Verified-purchase rule: the customer must have a delivered order containing
  // this product. This enforces FR-31 at the service layer, not just the UI.
  const deliveredOrder = await db.order.findFirst({
    where: {
      userId: user.id,
      status: "DELIVERED",
      items: { some: { productId } },
    },
    orderBy: { placedAt: "desc" },
    select: { id: true },
  });

  if (!deliveredOrder) {
    return errorResult("Reviews are open to customers who have received this coffee.");
  }

  try {
    await db.review.upsert({
      where: { userId_productId: { userId: user.id, productId } },
      update: { rating, comment: comment ?? null, orderId: deliveredOrder.id },
      create: {
        userId: user.id,
        productId,
        rating,
        comment: comment ?? null,
        orderId: deliveredOrder.id,
      },
    });

    revalidatePath(`/products/${product.slug}`);
    revalidatePath("/");
    return successResult(`Thank you — your review of ${product.name} is live.`);
  } catch (error) {
    console.error("[reviews] Submit failed", error);
    return errorResult("We could not save your review right now. Please try again.");
  }
}
