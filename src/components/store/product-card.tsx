import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { ProductBag } from "@/components/store/product-bag";
import { Badge } from "@/components/ui/badge";
import { RatingStars } from "@/components/ui/rating-stars";
import { formatMoney } from "@/lib/format";
import { ROAST_META } from "@/lib/constants";
import type { ProductCardView } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export function ProductCard({
  product,
  className,
}: {
  product: ProductCardView;
  className?: string;
}) {
  return (
    <article
      className={cn(
        "group border-bean-900/8 shadow-card hover:shadow-lift relative flex flex-col overflow-hidden rounded-3xl border bg-white/55 p-3 transition-all duration-300 hover:-translate-y-1",
        className,
      )}
    >
      <Link
        href={`/products/${product.slug}`}
        className="absolute inset-0 z-10 rounded-3xl"
        aria-label={`View ${product.name}`}
      />

      <div className="bg-cream-100 relative overflow-hidden rounded-[1.25rem] px-6 pt-4">
        <div
          className="absolute inset-x-0 top-0 h-24 opacity-30"
          style={{
            background: `radial-gradient(ellipse at 50% 0%, ${product.origin.accent}, transparent 70%)`,
          }}
        />
        {product.isFeatured ? (
          <span className="bg-cream-50/90 text-bean-700 absolute top-4 left-4 z-[1] rounded-full px-2.5 py-1 text-[0.62rem] font-bold tracking-wider uppercase shadow-sm backdrop-blur">
            Roaster&apos;s pick
          </span>
        ) : null}
        <ProductBag product={product} className="relative mx-auto max-w-[13rem] py-2" />
      </div>

      <div className="flex flex-1 flex-col px-2 pt-4 pb-2">
        <div className="text-bean-500 flex flex-wrap items-center gap-2 text-xs">
          <span className="flex items-center gap-1.5">
            <span
              className="size-1.5 rounded-full"
              style={{ backgroundColor: product.origin.accent }}
            />
            {product.origin.country}
          </span>
          <span className="text-bean-300">·</span>
          <span>{ROAST_META[product.roastLevel].label} roast</span>
        </div>

        <h3 className="group-hover:text-copper-700 mt-1.5 text-xl leading-snug transition-colors">
          {product.name}
        </h3>

        <div className="mt-1.5">
          <RatingStars rating={product.rating.average} count={product.rating.count} />
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {product.flavorNotes.slice(0, 3).map((note) => (
            <span
              key={note.slug}
              className="bg-cream-100 text-bean-600 inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[0.68rem] font-medium"
            >
              <span className="size-1 rounded-full" style={{ backgroundColor: note.color }} />
              {note.name}
            </span>
          ))}
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div>
            <p className="text-bean-400 text-[0.65rem] tracking-wider uppercase">From</p>
            <p className="text-bean-950 text-lg font-semibold">
              {formatMoney(product.pricePer250gCents)}
              <span className="text-bean-400 ml-1 text-[0.7rem] font-normal">/ 250g</span>
            </p>
          </div>
          <span className="bg-cream-100 text-bean-600 group-hover:bg-bean-950 group-hover:text-cream-50 flex size-9 items-center justify-center rounded-full transition-colors">
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </span>
        </div>
      </div>
    </article>
  );
}

export function ProductAvailabilityBadge({ available }: { available: boolean }) {
  return <Badge tone={available ? "sage" : "danger"}>{available ? "In stock" : "Sold out"}</Badge>;
}
