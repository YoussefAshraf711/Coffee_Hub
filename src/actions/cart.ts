"use server";

import { revalidatePath } from "next/cache";

import { CART_COOKIE, getCartForView, getOrCreateCart } from "@/lib/cart";
import { GRIND_META, MAX_ITEM_QUANTITY, ROAST_META } from "@/lib/constants";
import { db } from "@/lib/db";
import { errorResult, parseForm, successResult, type ActionResult } from "@/lib/forms";
import { clampQuantity } from "@/lib/pricing";
import { addToCartSchema, removeCartItemSchema, updateCartQuantitySchema } from "@/lib/validation";

function refreshCart(): void {
  revalidatePath("/cart");
  revalidatePath("/", "layout");
}

export async function addToCartAction(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = parseForm(addToCartSchema, formData);
  if (!parsed.success) return parsed.state;

  const { productId, grindSize, roastLevel, weightGrams, quantity } = parsed.data;

  const product = await db.product.findUnique({
    where: { id: productId },
    select: {
      id: true,
      name: true,
      roastLevel: true,
      isAvailable: true,
      allowRoastCustomization: true,
    },
  });

  if (!product) return errorResult("That coffee could not be found.");
  if (!product.isAvailable) {
    return errorResult(`${product.name} is currently out of stock. Please choose another coffee.`);
  }

  const chosenRoast = product.allowRoastCustomization ? roastLevel : product.roastLevel;

  try {
    const cart = await getOrCreateCart();

    const existing = await db.cartItem.findUnique({
      where: {
        cartId_productId_grindSize_roastLevel_weightGrams: {
          cartId: cart.id,
          productId,
          grindSize,
          roastLevel: chosenRoast,
          weightGrams,
        },
      },
    });

    if (existing) {
      await db.cartItem.update({
        where: { id: existing.id },
        data: { quantity: Math.min(existing.quantity + quantity, MAX_ITEM_QUANTITY) },
      });
    } else {
      await db.cartItem.create({
        data: {
          cartId: cart.id,
          productId,
          grindSize,
          roastLevel: chosenRoast,
          weightGrams,
          quantity,
        },
      });
    }

    refreshCart();
    return successResult(
      `${product.name} (${weightGrams}g, ${GRIND_META[grindSize].label}, ${ROAST_META[chosenRoast].label} roast) was added to your bag.`,
    );
  } catch (error) {
    console.error("[cart] Add to cart failed", error);
    return errorResult("We could not add that coffee to your bag. Please try again.");
  }
}

async function ownedCartItem(itemId: number) {
  const view = await getCartForView();
  if (!view) return null;

  return db.cartItem.findFirst({ where: { id: itemId, cartId: view.id } });
}

export async function updateCartQuantityAction(formData: FormData): Promise<void> {
  const parsed = parseForm(updateCartQuantitySchema, formData);
  if (!parsed.success) return;

  const item = await ownedCartItem(parsed.data.itemId);
  if (!item) return;

  if (parsed.data.quantity < 1) {
    await db.cartItem.delete({ where: { id: item.id } });
  } else {
    await db.cartItem.update({
      where: { id: item.id },
      data: { quantity: clampQuantity(parsed.data.quantity) },
    });
  }

  refreshCart();
}

export async function removeCartItemAction(formData: FormData): Promise<void> {
  const parsed = parseForm(removeCartItemSchema, formData);
  if (!parsed.success) return;

  const item = await ownedCartItem(parsed.data.itemId);
  if (!item) return;

  await db.cartItem.delete({ where: { id: item.id } });
  refreshCart();
}

export async function clearCartAction(): Promise<void> {
  const view = await getCartForView();
  if (!view) return;

  await db.cartItem.deleteMany({ where: { cartId: view.id } });
  refreshCart();
}

/** Keep the guest-cart cookie accessible to sign-out cleanup tools if needed. */
export async function forgetGuestCartAction(): Promise<void> {
  const { cookies } = await import("next/headers");
  (await cookies()).delete(CART_COOKIE);
  refreshCart();
}
