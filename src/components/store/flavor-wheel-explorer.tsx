"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, X } from "lucide-react";

import { ProductBag } from "@/components/store/product-bag";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { RatingStars } from "@/components/ui/rating-stars";
import type { ProductCardView } from "@/lib/catalog";
import { ROAST_META } from "@/lib/constants";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

export type WheelCategory = {
  id: number;
  name: string;
  slug: string;
  description: string;
  color: string;
  notes: {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    products: ProductCardView[];
  }[];
};

const CX = 100;
const CY = 100;
const OUTER = 92;
const INNER = 56;

function polar(radius: number, angleDeg: number): [number, number] {
  const radians = ((angleDeg - 90) * Math.PI) / 180;
  return [CX + radius * Math.cos(radians), CY + radius * Math.sin(radians)];
}

function segmentPath(startAngle: number, endAngle: number): string {
  const [x1, y1] = polar(OUTER, startAngle);
  const [x2, y2] = polar(OUTER, endAngle);
  const [x3, y3] = polar(INNER, endAngle);
  const [x4, y4] = polar(INNER, startAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;

  return [
    `M ${x1.toFixed(2)} ${y1.toFixed(2)}`,
    `A ${OUTER} ${OUTER} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`,
    `L ${x3.toFixed(2)} ${y3.toFixed(2)}`,
    `A ${INNER} ${INNER} 0 ${largeArc} 0 ${x4.toFixed(2)} ${y4.toFixed(2)}`,
    "Z",
  ].join(" ");
}

function uniqueProducts(products: ProductCardView[]): ProductCardView[] {
  const seen = new Map<number, ProductCardView>();
  for (const product of products) seen.set(product.id, product);
  return [...seen.values()];
}

export function FlavorWheelExplorer({ categories }: { categories: WheelCategory[] }) {
  const [activeCategoryId, setActiveCategoryId] = useState(categories[0]?.id ?? 0);
  const [activeNoteSlug, setActiveNoteSlug] = useState<string | null>(null);

  const activeCategory =
    categories.find((category) => category.id === activeCategoryId) ?? categories[0];
  const activeNote = activeCategory?.notes.find((note) => note.slug === activeNoteSlug) ?? null;

  const products = useMemo(() => {
    if (!activeCategory) return [];
    if (activeNote) return uniqueProducts(activeNote.products);
    return uniqueProducts(activeCategory.notes.flatMap((note) => note.products));
  }, [activeCategory, activeNote]);

  if (!activeCategory) return null;

  const segment = 360 / categories.length;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_0.95fr] lg:items-start">
      <div className="border-bean-900/8 shadow-card rounded-3xl border bg-white/55 p-5 sm:p-7">
        <div className="relative mx-auto aspect-square w-full max-w-[26rem]">
          <svg viewBox="0 0 200 200" className="size-full" role="group" aria-label="Flavor wheel">
            {categories.map((category, index) => {
              const start = index * segment + 1;
              const end = (index + 1) * segment - 1;
              const active = category.id === activeCategory.id;
              return (
                <path
                  key={category.id}
                  d={segmentPath(start, end)}
                  fill={category.color}
                  opacity={active ? 1 : 0.55}
                  stroke="#fbf7ef"
                  strokeWidth="0.8"
                  role="button"
                  tabIndex={0}
                  aria-label={`${category.name}, ${category.notes.length} notes`}
                  aria-pressed={active}
                  className={cn(
                    "focus-visible:stroke-bean-950 cursor-pointer transition-opacity outline-none hover:opacity-90 focus-visible:stroke-2 focus-visible:opacity-100",
                    active && "drop-shadow-sm",
                  )}
                  onClick={() => {
                    setActiveCategoryId(category.id);
                    setActiveNoteSlug(null);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setActiveCategoryId(category.id);
                      setActiveNoteSlug(null);
                    }
                  }}
                >
                  <title>{category.name}</title>
                </path>
              );
            })}

            <circle cx={CX} cy={CY} r={INNER - 3} fill="#fbf7ef" stroke="rgb(25 16 11 / 0.08)" />
          </svg>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-14 text-center">
            <span className="text-bean-400 text-[0.55rem] font-bold tracking-[0.2em] uppercase">
              Category
            </span>
            <span className="font-display text-bean-950 mt-1 text-xl leading-tight font-semibold">
              {activeCategory.name}
            </span>
            <span className="text-bean-400 mt-1 text-[0.65rem]">
              {activeCategory.notes.length} notes
            </span>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {categories.map((category) => {
            const active = category.id === activeCategory.id;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => {
                  setActiveCategoryId(category.id);
                  setActiveNoteSlug(null);
                }}
                aria-pressed={active}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "border-bean-950 bg-bean-950 text-cream-50"
                    : "border-bean-900/15 bg-cream-50 text-bean-600 hover:border-bean-900/30",
                )}
              >
                <span
                  className="size-1.5 rounded-full"
                  style={{ backgroundColor: category.color }}
                  aria-hidden="true"
                />
                {category.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-5">
        <div className="border-bean-900/8 shadow-card rounded-3xl border bg-white/55 p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-bean-400 text-[0.62rem] font-semibold tracking-[0.18em] uppercase">
                Flavor family
              </p>
              <h2 className="mt-1 text-2xl" style={{ color: activeCategory.color }}>
                {activeCategory.name}
              </h2>
            </div>
            <Badge tone="outline">{activeCategory.notes.length} notes</Badge>
          </div>
          <p className="text-bean-500 mt-2 text-sm leading-relaxed">{activeCategory.description}</p>

          <div className="mt-5 flex flex-wrap gap-1.5">
            {activeCategory.notes.map((note) => {
              const active = note.slug === activeNoteSlug;
              return (
                <button
                  key={note.slug}
                  type="button"
                  onClick={() => setActiveNoteSlug(active ? null : note.slug)}
                  aria-pressed={active}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                    active
                      ? "border-bean-950 bg-bean-950 text-cream-50"
                      : "border-bean-900/10 bg-cream-100/70 text-bean-600 hover:border-bean-900/25",
                  )}
                >
                  {note.name}
                  {note.products.length > 0 ? (
                    <span
                      className={cn(
                        "rounded-full px-1.5 text-[0.58rem] font-bold",
                        active ? "bg-cream-50/20 text-cream-100" : "bg-cream-50 text-bean-400",
                      )}
                    >
                      {note.products.length}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          {activeNote ? (
            <div
              className="mt-5 rounded-2xl p-4"
              style={{ backgroundColor: `${activeCategory.color}0f` }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-bean-900 text-sm font-semibold">{activeNote.name}</p>
                  <p className="text-bean-500 mt-1 text-xs leading-relaxed">
                    {activeNote.description ??
                      "A specific note inside this family. Select it to see the coffees that carry it."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveNoteSlug(null)}
                  className="text-bean-400 hover:bg-cream-50 hover:text-bean-700 flex size-7 shrink-0 items-center justify-center rounded-full"
                  aria-label="Clear selected flavor note"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            <p className="text-bean-400 mt-5 flex items-center gap-1.5 text-xs">
              <Sparkles className="text-copper-500 size-3.5" aria-hidden="true" />
              Select a note to narrow the coffees.
            </p>
          )}
        </div>

        <div className="border-bean-900/8 bg-cream-100/60 rounded-3xl border p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-lg">
              {activeNote ? `Coffee with ${activeNote.name}` : `Coffee in ${activeCategory.name}`}
            </h3>
            <span className="text-bean-400 text-xs">
              {products.length} {products.length === 1 ? "coffee" : "coffees"}
            </span>
          </div>

          {products.length === 0 ? (
            <p className="border-bean-900/15 text-bean-400 mt-4 rounded-2xl border border-dashed px-4 py-8 text-center text-sm">
              No coffees on the shelf carry this note right now. Try another note or family.
            </p>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {products.map((product) => (
                <li key={product.id}>
                  <Link
                    href={`/products/${product.slug}`}
                    className="group border-bean-900/8 bg-cream-50/80 hover:border-bean-900/20 hover:bg-cream-50 flex items-center gap-3 rounded-2xl border p-3 transition-colors"
                  >
                    <div className="bg-cream-100 w-12 shrink-0 overflow-hidden rounded-lg p-1">
                      <ProductBag
                        product={{
                          id: product.id,
                          name: product.name,
                          roastLevel: product.roastLevel,
                          origin: {
                            country: product.origin.country,
                            region: product.origin.region,
                            accent: product.origin.accent,
                          },
                        }}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-bean-950 group-hover:text-copper-700 truncate text-sm font-semibold">
                        {product.name}
                      </p>
                      <p className="text-bean-400 mt-0.5 text-[0.65rem]">
                        {product.origin.country} · {ROAST_META[product.roastLevel].label} roast
                      </p>
                      <RatingStars
                        className="mt-1"
                        rating={product.rating.average}
                        count={product.rating.count}
                      />
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-bean-950 text-sm font-semibold">
                        {formatMoney(product.pricePer250gCents)}
                      </p>
                      <ArrowRight
                        className="text-bean-300 group-hover:text-copper-600 mt-1 ml-auto size-3.5 transition-colors"
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/products" className={buttonStyles({ variant: "outline", size: "sm" })}>
              Shop all coffee
            </Link>
            <Link href="/wizard" className={buttonStyles({ variant: "ghost", size: "sm" })}>
              Ask the wizard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
