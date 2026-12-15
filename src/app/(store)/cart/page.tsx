import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Lock, ShoppingBag } from "lucide-react";

import { CartLine } from "@/components/store/cart-line";
import { OrderTotals } from "@/components/store/order-totals";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { getCurrentUser } from "@/lib/auth";
import { getCartForView } from "@/lib/cart";
import { pluralize } from "@/lib/format";

export const metadata: Metadata = { title: "Your bag" };

export default async function CartPage() {
  const [cart, user] = await Promise.all([getCartForView(), getCurrentUser()]);

  if (!cart || cart.lines.length === 0) {
    return (
      <section className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          icon={<ShoppingBag className="size-6" aria-hidden="true" />}
          title="Your bag is empty"
          description="Browse the roast list or let the Brew Wizard find a bag that fits the way you brew."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/products" className={buttonStyles({ variant: "primary" })}>
                Shop coffee
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link href="/wizard" className={buttonStyles({ variant: "outline" })}>
                Take the wizard
              </Link>
            </div>
          }
        />
      </section>
    );
  }

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Your selection</p>
          <h1 className="mt-2 text-4xl text-balance sm:text-5xl">Your bag</h1>
          <p className="text-bean-500 mt-2 text-sm">
            {cart.itemCount} {pluralize(cart.itemCount, "bag")} of coffee, ready when you are.
          </p>
        </div>
        <Link href="/products" className={buttonStyles({ variant: "ghost", size: "sm" })}>
          <ArrowLeft className="size-4" aria-hidden="true" />
          Keep shopping
        </Link>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.55fr_0.85fr] lg:items-start">
        <ul className="divide-bean-900/8 border-bean-900/8 shadow-card divide-y rounded-3xl border bg-white/50 p-5 sm:p-6">
          {cart.lines.map((line) => (
            <CartLine key={line.id} line={line} />
          ))}
        </ul>

        <aside className="border-bean-900/8 bg-cream-100/70 shadow-card rounded-3xl border p-6 lg:sticky lg:top-32">
          <h2 className="text-xl">Order summary</h2>
          <OrderTotals
            className="mt-5"
            subtotalCents={cart.subtotalCents}
            shippingCents={cart.shippingCents}
            totalCents={cart.totalCents}
          />

          <div className="mt-6">
            {user ? (
              <Link
                href="/checkout"
                className={buttonStyles({ variant: "primary", size: "lg", className: "w-full" })}
              >
                <Lock className="size-4" aria-hidden="true" />
                Checkout
              </Link>
            ) : (
              <>
                <Link
                  href="/login?next=%2Fcheckout"
                  className={buttonStyles({ variant: "primary", size: "lg", className: "w-full" })}
                >
                  Sign in to checkout
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <p className="text-bean-500 mt-3 text-center text-xs">
                  New here?{" "}
                  <Link
                    href="/register?next=%2Fcheckout"
                    className="text-copper-700 font-semibold hover:underline"
                  >
                    Create an account
                  </Link>
                  . Your bag comes with you.
                </p>
              </>
            )}
          </div>

          <ul className="border-bean-900/10 text-bean-500 mt-6 space-y-2 border-t pt-5 text-xs leading-relaxed">
            <li>Freshly roasted and shipped within two business days.</li>
            <li>Free shipping on orders over $60.</li>
            <li>Card details go straight to the payment gateway — never stored here.</li>
          </ul>
        </aside>
      </div>
    </section>
  );
}
