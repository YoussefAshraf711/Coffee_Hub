"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireUser } from "@/lib/auth";
import { getOrCreateCart } from "@/lib/cart";
import { MAX_ITEM_QUANTITY } from "@/lib/constants";
import { db } from "@/lib/db";
import { errorResult, parseForm, type ActionResult } from "@/lib/forms";
import { clampQuantity } from "@/lib/pricing";
import { coffeeProfileSchema } from "@/lib/validation";

function refreshProfiles() {
  revalidatePath("/account/profiles");
  revalidatePath("/account");
}

export async function createCoffeeProfileAction(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const user = await requireUser("/account/profiles");
  const parsed = parseForm(coffeeProfileSchema, formData);
  if (!parsed.success) return parsed.state;

  const { productId, brewMethodId } = parsed.data;
  const [product, method] = await Promise.all([
    db.product.findUnique({ where: { id: productId }, select: { id: true } }),
    db.brewMethod.findUnique({ where: { id: brewMethodId }, select: { id: true } }),
  ]);

  if (!product) return errorResult("That coffee could not be found.");
  if (!method) return errorResult("That brewing tool could not be found.");

  try {
    await db.coffeeProfile.create({
      data: {
        userId: user.id,
        name: parsed.data.name,
        productId,
        brewMethodId,
        roastLevel: parsed.data.roastLevel,
        grindSize: parsed.data.grindSize,
        weightGrams: parsed.data.weightGrams,
        notes: parsed.data.notes ?? null,
      },
    });
    refreshProfiles();
  } catch (error) {
    console.error("[profiles] Create failed", error);
    return errorResult("We could not save that coffee profile. Please try again.");
  }

  redirect("/account/profiles?saved=1");
}

export async function updateCoffeeProfileAction(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const user = await requireUser("/account/profiles");
  const profileId = Number(formData.get("profileId"));
  if (!Number.isInteger(profileId) || profileId <= 0) {
    return errorResult("That coffee profile could not be found.");
  }

  const parsed = parseForm(coffeeProfileSchema, formData);
  if (!parsed.success) return parsed.state;

  const existing = await db.coffeeProfile.findFirst({
    where: { id: profileId, userId: user.id },
    select: { id: true },
  });
  if (!existing) return errorResult("That coffee profile could not be found.");

  try {
    await db.coffeeProfile.update({
      where: { id: existing.id },
      data: {
        name: parsed.data.name,
        productId: parsed.data.productId,
        brewMethodId: parsed.data.brewMethodId,
        roastLevel: parsed.data.roastLevel,
        grindSize: parsed.data.grindSize,
        weightGrams: parsed.data.weightGrams,
        notes: parsed.data.notes ?? null,
      },
    });
    refreshProfiles();
  } catch (error) {
    console.error("[profiles] Update failed", error);
    return errorResult("We could not update that coffee profile. Please try again.");
  }

  redirect("/account/profiles?saved=1");
}

export async function deleteCoffeeProfileAction(formData: FormData): Promise<void> {
  const user = await requireUser("/account/profiles");
  const profileId = Number(formData.get("profileId"));

  if (!Number.isInteger(profileId) || profileId <= 0) {
    redirect("/account/profiles");
  }

  await db.coffeeProfile.deleteMany({ where: { id: profileId, userId: user.id } });
  refreshProfiles();
  redirect("/account/profiles?deleted=1");
}

export async function reorderCoffeeProfileAction(formData: FormData): Promise<void> {
  const user = await requireUser("/account/profiles");
  const profileId = Number(formData.get("profileId"));

  const profile = await db.coffeeProfile.findFirst({
    where: { id: profileId, userId: user.id },
    include: {
      product: {
        select: {
          id: true,
          name: true,
          isAvailable: true,
          roastLevel: true,
          allowRoastCustomization: true,
        },
      },
    },
  });

  if (!profile) redirect("/account/profiles");
  if (!profile.product.isAvailable) {
    redirect("/account/profiles?error=unavailable");
  }

  const cart = await getOrCreateCart();
  const roastLevel = profile.product.allowRoastCustomization
    ? profile.roastLevel
    : profile.product.roastLevel;

  const existing = await db.cartItem.findUnique({
    where: {
      cartId_productId_grindSize_roastLevel_weightGrams: {
        cartId: cart.id,
        productId: profile.productId,
        grindSize: profile.grindSize,
        roastLevel,
        weightGrams: profile.weightGrams,
      },
    },
  });

  if (existing) {
    await db.cartItem.update({
      where: { id: existing.id },
      data: { quantity: clampQuantity(existing.quantity + 1) },
    });
  } else {
    await db.cartItem.create({
      data: {
        cartId: cart.id,
        productId: profile.productId,
        grindSize: profile.grindSize,
        roastLevel,
        weightGrams: profile.weightGrams,
        quantity: Math.min(1, MAX_ITEM_QUANTITY),
      },
    });
  }

  revalidatePath("/cart");
  revalidatePath("/", "layout");
  redirect("/cart");
}
