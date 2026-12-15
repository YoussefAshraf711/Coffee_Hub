import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";

import { ProductBag } from "@/components/store/product-bag";
import { GRIND_META, ROAST_META } from "@/lib/constants";
import { formatMoney } from "@/lib/format";
import type { CartLineView } from "@/lib/cart";
import { removeCartItemAction, updateCartQuantityAction } from "@/actions/cart";

export function CartLine({ line }: { line: CartLineView }) {
  return (
    <li className="flex gap-4 py-5 sm:gap-6">
      <Link
        href={`/products/${line.product.slug}`}
        className="bg-cream-100 relative block w-24 shrink-0 self-start overflow-hidden rounded-2xl p-2 sm:w-28"
        aria-label={`View ${line.product.name}`}
      >
        <ProductBag
          product={{
            id: line.product.id,
            name: line.product.name,
            roastLevel: line.roastLevel,
            origin: {
              country: line.product.origin.country,
              region: null,
              accent: line.product.origin.accent,
            },
          }}
          className="max-h-28"
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-bean-400 text-[0.68rem] font-semibold tracking-[0.16em] uppercase">
              {line.product.origin.country}
            </p>
            <h3 className="mt-0.5 truncate text-lg">
              <Link href={`/products/${line.product.slug}`} className="hover:text-copper-700">
                {line.product.name}
              </Link>
            </h3>
          </div>
          <p className="text-bean-950 shrink-0 text-sm font-semibold">
            {formatMoney(line.lineTotalCents)}
          </p>
        </div>

        <p className="text-bean-500 mt-1 text-xs">
          {line.weightGrams}g · {GRIND_META[line.grindSize].label} ·{" "}
          {ROAST_META[line.roastLevel].label} roast
        </p>
        {!line.product.isAvailable ? (
          <p className="mt-1 text-xs font-medium text-red-700">
            No longer available — please remove this item.
          </p>
        ) : null}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
          <form
            action={updateCartQuantityAction}
            className="border-bean-900/15 inline-flex items-center rounded-full border bg-white/60"
          >
            <input type="hidden" name="itemId" value={line.id} />
            <button
              type="submit"
              name="quantity"
              value={line.quantity - 1}
              disabled={line.quantity <= 1}
              className="text-bean-600 hover:bg-cream-100 flex size-9 items-center justify-center rounded-l-full transition-colors disabled:cursor-not-allowed disabled:opacity-40"
              aria-label={`Decrease quantity of ${line.product.name}`}
            >
              <Minus className="size-3.5" aria-hidden="true" />
            </button>
            <span
              className="text-bean-950 min-w-8 text-center text-sm font-semibold tabular-nums"
              aria-live="polite"
            >
              {line.quantity}
            </span>
            <button
              type="submit"
              name="quantity"
              value={line.quantity + 1}
              className="text-bean-600 hover:bg-cream-100 flex size-9 items-center justify-center rounded-r-full transition-colors"
              aria-label={`Increase quantity of ${line.product.name}`}
            >
              <Plus className="size-3.5" aria-hidden="true" />
            </button>
          </form>

          <div className="flex items-center gap-4">
            <p className="text-bean-400 text-xs">{formatMoney(line.unitPriceCents)} / bag</p>
            <form action={removeCartItemAction}>
              <input type="hidden" name="itemId" value={line.id} />
              <button
                type="submit"
                className="text-bean-400 flex items-center gap-1.5 text-xs font-medium transition-colors hover:text-red-700"
                aria-label={`Remove ${line.product.name} from bag`}
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
                Remove
              </button>
            </form>
          </div>
        </div>
      </div>
    </li>
  );
}
