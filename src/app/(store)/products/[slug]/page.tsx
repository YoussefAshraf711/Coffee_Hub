import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  ChevronRight,
  Coffee,
  Leaf,
  Package,
  ShieldCheck,
  Sprout,
  Truck,
} from "lucide-react";

import { ProductBag } from "@/components/store/product-bag";
import { ProductCard } from "@/components/store/product-card";
import { ProductPurchaseForm } from "@/components/store/product-purchase-form";
import { ReviewForm } from "@/components/store/review-form";
import { FlavorChips } from "@/components/store/flavor-chips";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { RatingStars } from "@/components/ui/rating-stars";
import { getCurrentUser } from "@/lib/auth";
import { getBrewMethods, getProductBySlug, getRelatedProducts } from "@/lib/catalog";
import { BEAN_TYPE_META, ROAST_META } from "@/lib/constants";
import { db } from "@/lib/db";
import { formatDate, formatMoney, formatNumber } from "@/lib/format";
import { initials, range } from "@/lib/utils";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Coffee not found" };

  return {
    title: product.name,
    description: product.description.slice(0, 155),
    openGraph: {
      title: product.name,
      description: product.description.slice(0, 155),
      type: "website",
    },
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const user = await getCurrentUser();
  const [related, brewMethods, deliveredOrder] = await Promise.all([
    getRelatedProducts(product.id, product.originId, 3),
    getBrewMethods(),
    user
      ? db.order.findFirst({
          where: {
            userId: user.id,
            status: "DELIVERED",
            items: { some: { productId: product.id } },
          },
          select: { id: true },
        })
      : Promise.resolve(null),
  ]);

  const ownReview = user ? product.reviews.find((review) => review.userId === user.id) : null;
  const reviewCount = product.reviews.length;
  const average =
    reviewCount === 0
      ? 0
      : product.reviews.reduce((sum, review) => sum + review.rating, 0) / reviewCount;
  const breakdown = range(5)
    .map((star) => ({
      star,
      count: product.reviews.filter((review) => review.rating === star).length,
    }))
    .reverse();
  const featuredBrewMethods = brewMethods.slice(0, 3);

  return (
    <article>
      <div className="mx-auto w-full max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="text-bean-400 flex flex-wrap items-center gap-1 text-xs"
        >
          <Link href="/" className="hover:text-bean-700">
            Home
          </Link>
          <ChevronRight className="size-3" aria-hidden="true" />
          <Link href="/products" className="hover:text-bean-700">
            Shop
          </Link>
          <ChevronRight className="size-3" aria-hidden="true" />
          <Link href={`/coffee-hub/origins/${product.origin.slug}`} className="hover:text-bean-700">
            {product.origin.country}
          </Link>
          <ChevronRight className="size-3" aria-hidden="true" />
          <span className="text-bean-600">{product.name}</span>
        </nav>
      </div>

      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-8 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:px-8 lg:py-12">
        <div>
          <div className="border-bean-900/8 bg-cream-100 relative overflow-hidden rounded-[2rem] border p-6 sm:p-10">
            <div
              className="pointer-events-none absolute inset-0 opacity-40"
              style={{
                background: `radial-gradient(ellipse 70% 55% at 50% 0%, ${product.origin.accent}, transparent 70%)`,
              }}
            />
            <div className="relative flex flex-wrap items-start justify-between gap-3">
              <Badge tone="dark">
                <Leaf className="size-3" aria-hidden="true" />
                {product.isFeatured ? "Roaster's pick" : "Small lot"}
              </Badge>
              <Badge tone="outline" className="bg-cream-50/80">
                {BEAN_TYPE_META[product.beanType].label}
              </Badge>
            </div>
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
              className="relative mx-auto max-w-sm py-4"
            />
            <div className="bg-cream-50/90 relative grid grid-cols-3 gap-2 rounded-2xl p-3 text-center backdrop-blur">
              <div>
                <p className="text-bean-400 text-[0.6rem] tracking-wide uppercase">Origin</p>
                <p className="text-bean-800 mt-0.5 text-xs font-semibold">
                  {product.origin.country}
                </p>
              </div>
              <div className="border-bean-900/10 border-x">
                <p className="text-bean-400 text-[0.6rem] tracking-wide uppercase">Roast</p>
                <p className="text-bean-800 mt-0.5 text-xs font-semibold">
                  {ROAST_META[product.roastLevel].label}
                </p>
              </div>
              <div>
                <p className="text-bean-400 text-[0.6rem] tracking-wide uppercase">Acidity</p>
                <p className="text-bean-800 mt-0.5 text-xs font-semibold">
                  {product.origin.acidity}/5
                </p>
              </div>
            </div>
          </div>

          <div className="border-bean-900/8 shadow-card mt-6 rounded-3xl border bg-white/55 p-6">
            <h2 className="text-lg">The origin story</h2>
            <p className="text-bean-500 mt-2 text-sm leading-relaxed text-pretty">
              {product.origin.summary}
            </p>
            <dl className="mt-4 grid grid-cols-2 gap-4">
              <Meter label="Acidity" value={product.origin.acidity} color={product.origin.accent} />
              <Meter label="Body" value={product.origin.body} color={product.origin.accent} />
            </dl>
            {product.origin.flavorNotes.length > 0 ? (
              <div className="border-bean-900/8 mt-4 border-t pt-4">
                <p className="text-bean-400 text-[0.62rem] font-semibold tracking-wider uppercase">
                  Origin character
                </p>
                <FlavorChips
                  size="sm"
                  className="mt-2"
                  notes={product.origin.flavorNotes.map(({ flavorNote }) => ({
                    name: flavorNote.name,
                    color: flavorNote.category.color,
                  }))}
                />
              </div>
            ) : null}
            <Link
              href={`/coffee-hub/origins/${product.origin.slug}`}
              className="text-copper-700 mt-5 inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
            >
              Explore {product.origin.country}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="lg:sticky lg:top-32 lg:self-start">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/products?origin=${product.origin.slug}`}
              className="text-bean-500 hover:text-copper-700 inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide uppercase"
            >
              <span
                className="size-1.5 rounded-full"
                style={{ backgroundColor: product.origin.accent }}
                aria-hidden="true"
              />
              {product.origin.country}
              {product.origin.region ? ` · ${product.origin.region}` : ""}
            </Link>
            <span className="text-bean-200">·</span>
            <span className="text-bean-500 text-xs font-medium">
              {ROAST_META[product.roastLevel].label} roast
            </span>
          </div>

          <h1 className="mt-3 text-4xl leading-[1.05] text-balance sm:text-5xl">{product.name}</h1>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <RatingStars rating={average} count={reviewCount} size="md" />
            <a href="#reviews" className="text-copper-700 text-xs font-medium hover:underline">
              {reviewCount > 0 ? "Read reviews" : "Be the first to review"}
            </a>
          </div>

          <p className="text-bean-600 mt-5 text-[0.98rem] leading-relaxed text-pretty">
            {product.description}
          </p>

          <FlavorChips
            className="mt-5"
            notes={product.flavorNotes.map(({ flavorNote }) => ({
              name: flavorNote.name,
              color: flavorNote.category.color,
            }))}
          />

          <div className="border-bean-900/8 shadow-card mt-6 rounded-3xl border bg-white/65 p-5 sm:p-6">
            <div className="flex items-baseline justify-between gap-3">
              <div>
                <p className="text-bean-400 text-[0.65rem] tracking-wider uppercase">From</p>
                <p className="text-bean-950 text-2xl font-semibold">
                  {formatMoney(product.pricePer250gCents)}
                  <span className="text-bean-400 ml-1 text-xs font-normal">/ 250g</span>
                </p>
              </div>
              <Badge tone={product.isAvailable ? "sage" : "danger"}>
                {product.isAvailable ? "Ready to roast" : "Out of stock"}
              </Badge>
            </div>

            <div className="mt-5">
              <ProductPurchaseForm
                product={{
                  id: product.id,
                  name: product.name,
                  pricePer250gCents: product.pricePer250gCents,
                  roastLevel: product.roastLevel,
                  allowRoastCustomization: product.allowRoastCustomization,
                  isAvailable: product.isAvailable,
                }}
              />
            </div>

            <ul className="border-bean-900/10 text-bean-500 mt-5 grid gap-2 border-t pt-4 text-[0.72rem]">
              <li className="flex items-center gap-2">
                <Truck className="text-copper-600 size-3.5" aria-hidden="true" />
                Roasted to order · ships in 1–2 business days
              </li>
              <li className="flex items-center gap-2">
                <Package className="text-copper-600 size-3.5" aria-hidden="true" />
                Free shipping over $60 · $5 flat below
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="text-copper-600 size-3.5" aria-hidden="true" />
                Secure sandbox payment · card details never stored
              </li>
            </ul>
          </div>

          <div className="bg-cream-100/70 mt-6 rounded-2xl p-4">
            <p className="text-bean-500 flex items-center gap-2 text-xs font-semibold tracking-wide uppercase">
              <Coffee className="text-copper-600 size-3.5" aria-hidden="true" />
              How to brew it
            </p>
            <ul className="text-bean-500 mt-3 space-y-2 text-xs">
              {featuredBrewMethods.map((method) => (
                <li key={method.id} className="flex items-baseline justify-between gap-3">
                  <span className="text-bean-700 font-medium">{method.name}</span>
                  <span className="text-bean-400 text-right">
                    {method.waterTempC}°C · {method.ratio} · {method.extractionTime}
                  </span>
                </li>
              ))}
            </ul>
            <Link
              href="/learn#brewing"
              className="text-copper-700 mt-3 inline-flex items-center gap-1.5 text-xs font-semibold hover:underline"
            >
              Full brewing guides
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      <section id="reviews" className="border-bean-900/8 bg-cream-100/60 scroll-mt-24 border-y">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">From people who brewed it</p>
              <h2 className="mt-2 text-3xl sm:text-4xl">Reviews</h2>
            </div>
            <div className="flex items-center gap-3">
              <p className="text-bean-950 text-4xl font-semibold">
                {reviewCount > 0 ? average.toFixed(1) : "—"}
              </p>
              <div>
                <RatingStars rating={average} count={undefined} />
                <p className="text-bean-400 mt-0.5 text-xs">
                  {formatNumber(reviewCount)} verified {reviewCount === 1 ? "review" : "reviews"}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_0.85fr] lg:items-start">
            <div className="space-y-4">
              {reviewCount > 0 ? (
                <div className="border-bean-900/8 shadow-card rounded-3xl border bg-white/55 p-5">
                  <div className="space-y-2">
                    {breakdown.map(({ star, count }) => (
                      <div key={star} className="flex items-center gap-3 text-xs">
                        <span className="text-bean-500 w-8 text-right font-medium">{star}★</span>
                        <div className="bg-cream-200 h-1.5 flex-1 overflow-hidden rounded-full">
                          <div
                            className="bg-gold-500 h-full rounded-full"
                            style={{
                              width: `${reviewCount === 0 ? 0 : (count / reviewCount) * 100}%`,
                            }}
                          />
                        </div>
                        <span className="text-bean-400 w-6 text-right">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {product.reviews.length === 0 ? (
                <p className="border-bean-900/15 bg-cream-50/60 text-bean-500 rounded-3xl border border-dashed px-6 py-10 text-center text-sm">
                  No reviews yet. If you have received this coffee, you can be the first.
                </p>
              ) : (
                <ul className="space-y-4">
                  {product.reviews.map((review) => (
                    <li
                      key={review.id}
                      className="border-bean-900/8 shadow-card rounded-3xl border bg-white/55 p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="bg-bean-950 text-cream-50 flex size-9 items-center justify-center rounded-full text-xs font-semibold">
                            {initials(review.user.name)}
                          </span>
                          <div>
                            <p className="text-bean-950 text-sm font-semibold">
                              {review.user.name}
                            </p>
                            <p className="text-bean-400 text-[0.65rem]">
                              {formatDate(review.createdAt)}
                            </p>
                          </div>
                        </div>
                        <RatingStars rating={review.rating} />
                      </div>
                      {review.comment ? (
                        <p className="text-bean-600 mt-3 text-sm leading-relaxed text-pretty">
                          {review.comment}
                        </p>
                      ) : null}
                      {review.orderId ? (
                        <p className="text-sage-700 mt-3 flex items-center gap-1.5 text-[0.65rem] font-medium">
                          <BadgeCheck className="size-3.5" aria-hidden="true" />
                          Verified purchase
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="border-bean-900/8 shadow-card rounded-3xl border bg-white/55 p-6">
              <h3 className="text-xl">{ownReview ? "Your review" : "Write a review"}</h3>
              {deliveredOrder ? (
                <>
                  <p className="text-bean-500 mt-1 text-sm leading-relaxed">
                    You have received this coffee — thank you for sharing what you tasted.
                  </p>
                  <div className="mt-5">
                    <ReviewForm
                      productId={product.id}
                      defaultRating={ownReview?.rating}
                      defaultComment={ownReview?.comment ?? undefined}
                      isUpdate={Boolean(ownReview)}
                    />
                  </div>
                </>
              ) : user ? (
                <div className="bg-cream-100 text-bean-500 mt-3 rounded-2xl px-4 py-4 text-sm leading-relaxed">
                  <Sprout className="text-copper-600 mb-2 size-5" aria-hidden="true" />
                  Reviews come from verified purchases. Once an order containing this coffee is
                  delivered, the review form unlocks here.
                  <Link
                    href="/account/orders"
                    className="text-copper-700 mt-2 block text-xs font-semibold hover:underline"
                  >
                    View your orders
                  </Link>
                </div>
              ) : (
                <div className="bg-cream-100 text-bean-500 mt-3 rounded-2xl px-4 py-4 text-sm leading-relaxed">
                  <Sprout className="text-copper-600 mb-2 size-5" aria-hidden="true" />
                  Sign in to review coffee you have purchased. Reviews are tied to delivered orders
                  so the notes stay honest.
                  <Link
                    href={`/login?next=${encodeURIComponent(`/products/${product.slug}`)}`}
                    className="text-copper-700 mt-2 block text-xs font-semibold hover:underline"
                  >
                    Sign in
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 ? (
        <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">From the same soil</p>
              <h2 className="mt-2 text-3xl">More from {product.origin.country}</h2>
            </div>
            <Link
              href={`/coffee-hub/origins/${product.origin.slug}`}
              className={buttonStyles({ variant: "outline", size: "sm" })}
            >
              About the origin
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}

function Meter({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div>
      <div className="text-bean-400 flex items-center justify-between text-[0.68rem] font-medium tracking-wide uppercase">
        <span>{label}</span>
        <span className="text-bean-600">{value}/5</span>
      </div>
      <div className="mt-1.5 flex gap-1" aria-hidden="true">
        {range(5).map((step) => (
          <span
            key={step}
            className="h-1 flex-1 rounded-full"
            style={{ backgroundColor: step <= value ? color : "#e9dfcd" }}
          />
        ))}
      </div>
    </div>
  );
}
