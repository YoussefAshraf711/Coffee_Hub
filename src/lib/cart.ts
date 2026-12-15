import "server-only";

import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { Prisma } from "@prisma/client";

import { getCurrentUser } from "@/lib/auth";
import { MAX_ITEM_QUANTITY } from "@/lib/constants";
import { db } from "@/lib/db";
import { totalsFromLines } from "@/lib/pricing";

export const CART_COOKIE = "ch_cart";
const CART_COOKIE_MAX_AGE = 60 * 60 * 24 * 30;

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: CART_COOKIE_MAX_AGE,
};

export const cartInclude = Prisma.validator<Prisma.CartInclude>()({
  items: {
    orderBy: { createdAt: "asc" },
    include: {
      product: {
        include: {
          origin: true,
          flavorNotes: { include: { flavorNote: true } },
        },
      },
    },
  },
});

export type CartWithItems = Prisma.CartGetPayload<{ include: typeof cartInclude }>;

export type CartLineView = {
  id: number;
  quantity: number;
  grindSize: CartWithItems["items"][number]["grindSize"];
  roastLevel: CartWithItems["items"][number]["roastLevel"];
  weightGrams: number;
  unitPriceCents: number;
  lineTotalCents: number;
  product: {
    id: number;
    slug: string;
    name: string;
    pricePer250gCents: number;
    isAvailable: boolean;
    origin: { country: string; slug: string; accent: string };
  };
};

export type CartView = {
  id: number;
  lines: CartLineView[];
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  itemCount: number;
};

export function toCartView(cart: CartWithItems): CartView {
  const lines: CartLineView[] = cart.items.map((item) => {
    const unitPrice = Math.round((item.product.pricePer250gCents * item.weightGrams) / 250);
    return {
      id: item.id,
      quantity: item.quantity,
      grindSize: item.grindSize,
      roastLevel: item.roastLevel,
      weightGrams: item.weightGrams,
      unitPriceCents: unitPrice,
      lineTotalCents: unitPrice * item.quantity,
      product: {
        id: item.product.id,
        slug: item.product.slug,
        name: item.product.name,
        pricePer250gCents: item.product.pricePer250gCents,
        isAvailable: item.product.isAvailable,
        origin: {
          country: item.product.origin.country,
          slug: item.product.origin.slug,
          accent: item.product.origin.accent,
        },
      },
    };
  });

  const totals = totalsFromLines(
    lines.map((line) => ({ unitPriceCents: line.unitPriceCents, quantity: line.quantity })),
  );

  return { id: cart.id, lines, ...totals };
}

async function findCartForUser(userId: number): Promise<CartWithItems | null> {
  return db.cart.findUnique({ where: { userId }, include: cartInclude });
}

async function findCartForToken(token: string): Promise<CartWithItems | null> {
  return db.cart.findUnique({ where: { token }, include: cartInclude });
}

/** Read-only lookup used by pages and layouts. Never creates a cart. */
export async function getCartForView(): Promise<CartView | null> {
  const user = await getCurrentUser();
  if (user) {
    const cart = await findCartForUser(user.id);
    return cart ? toCartView(cart) : null;
  }

  const jar = await cookies();
  const token = jar.get(CART_COOKIE)?.value;
  if (!token) return null;

  const cart = await findCartForToken(token);
  return cart ? toCartView(cart) : null;
}

export async function getCartItemCount(): Promise<number> {
  const cart = await getCartForView();
  return cart?.itemCount ?? 0;
}

/**
 * Resolve (or create) the cart for the current customer/guest. Only call from
 * Server Actions or Route Handlers because it may write the cart cookie.
 */
export async function getOrCreateCart(): Promise<CartWithItems> {
  const user = await getCurrentUser();
  if (user) {
    const cart = await db.cart.upsert({
      where: { userId: user.id },
      update: {},
      create: { userId: user.id },
      include: cartInclude,
    });
    return cart;
  }

  const jar = await cookies();
  const token = jar.get(CART_COOKIE)?.value;

  if (token) {
    const existing = await findCartForToken(token);
    if (existing) return existing;
  }

  const newToken = randomBytes(24).toString("base64url");
  const cart = await db.cart.create({
    data: { token: newToken },
    include: cartInclude,
  });
  jar.set(CART_COOKIE, newToken, cookieOptions);
  return cart;
}

/** Merge a guest cart into the logged-in customer's cart, then remove it. */
export async function mergeGuestCartOnLogin(userId: number): Promise<void> {
  const jar = await cookies();
  const token = jar.get(CART_COOKIE)?.value;
  if (!token) return;

  const guestCart = await db.cart.findUnique({
    where: { token },
    include: { items: true },
  });

  if (!guestCart || guestCart.items.length === 0) {
    if (guestCart) await db.cart.delete({ where: { id: guestCart.id } });
    jar.delete(CART_COOKIE);
    return;
  }

  const userCart = await db.cart.upsert({
    where: { userId },
    update: {},
    create: { userId },
  });

  await db.$transaction(async (tx) => {
    for (const item of guestCart.items) {
      const existing = await tx.cartItem.findUnique({
        where: {
          cartId_productId_grindSize_roastLevel_weightGrams: {
            cartId: userCart.id,
            productId: item.productId,
            grindSize: item.grindSize,
            roastLevel: item.roastLevel,
            weightGrams: item.weightGrams,
          },
        },
      });

      if (existing) {
        await tx.cartItem.update({
          where: { id: existing.id },
          data: {
            quantity: Math.min(existing.quantity + item.quantity, MAX_ITEM_QUANTITY),
          },
        });
      } else {
        await tx.cartItem.create({
          data: {
            cartId: userCart.id,
            productId: item.productId,
            quantity: item.quantity,
            grindSize: item.grindSize,
            roastLevel: item.roastLevel,
            weightGrams: item.weightGrams,
          },
        });
      }
    }

    await tx.cart.delete({ where: { id: guestCart.id } });
  });

  jar.delete(CART_COOKIE);
}
