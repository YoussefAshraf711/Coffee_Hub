import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";

import { CheckoutForm } from "@/components/checkout/checkout-form";
import { OrderTotals } from "@/components/store/order-totals";
import { Badge } from "@/components/ui/badge";
import { requireUser } from "@/lib/auth";
import { getCartForView } from "@/lib/cart";
import { GRIND_META, ROAST_META } from "@/lib/constants";
import { formatMoney } from "@/lib/format";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const user = await requireUser("/checkout");
  const cart = await getCartForView();

  if (!cart || cart.lines.length === 0) {
    redirect("/cart");
  }

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Almost yours</p>
          <h1 className="mt-2 text-4xl text-balance sm:text-5xl">Checkout</h1>
          <p className="text-bean-500 mt-2 text-sm">
            Signed in as {user.name} · {user.email}
          </p>
        </div>
        <Link
          href="/cart"
          className="text-bean-500 hover:text-bean-900 inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Edit your bag
        </Link>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
        <div className="border-bean-900/8 shadow-card rounded-3xl border bg-white/55 p-6 sm:p-8">
          <CheckoutForm defaultAddress={user.address ?? ""} defaultName={user.name} />
        </div>

        <aside className="border-bean-900/8 bg-cream-100/70 shadow-card order-first rounded-3xl border p-6 lg:sticky lg:top-32 lg:order-none">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl">Your bag</h2>
            <Badge tone="neutral">
              {cart.itemCount} {cart.itemCount === 1 ? "bag" : "bags"}
            </Badge>
          </div>

          <ul className="divide-bean-900/8 mt-5 divide-y">
            {cart.lines.map((line) => (
              <li key={line.id} className="flex items-start justify-between gap-4 py-3.5">
                <div className="min-w-0">
                  <p className="text-bean-950 truncate text-sm font-semibold">
                    {line.product.name}
                  </p>
                  <p className="text-bean-400 mt-0.5 text-[0.7rem]">
                    {line.quantity} × {line.weightGrams}g · {GRIND_META[line.grindSize].label} ·{" "}
                    {ROAST_META[line.roastLevel].label}
                  </p>
                </div>
                <p className="text-bean-700 shrink-0 text-sm font-medium">
                  {formatMoney(line.lineTotalCents)}
                </p>
              </li>
            ))}
          </ul>

          <OrderTotals
            className="border-bean-900/10 mt-5 border-t pt-5"
            subtotalCents={cart.subtotalCents}
            shippingCents={cart.shippingCents}
            totalCents={cart.totalCents}
          />

          <div className="bg-cream-50 text-bean-500 mt-6 flex items-start gap-2.5 rounded-2xl px-4 py-3 text-xs leading-relaxed">
            <ShieldCheck className="text-sage-600 mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <p>
              This is a sandbox checkout. No real money moves, and no card number is ever written to
              our database or logs.
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
