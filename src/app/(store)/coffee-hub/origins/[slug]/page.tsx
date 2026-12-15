import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Compass, Leaf, Lightbulb, Mountain, Sparkles } from "lucide-react";

import { FlavorChips } from "@/components/store/flavor-chips";
import { ProductCard } from "@/components/store/product-card";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { getOriginBySlug } from "@/lib/catalog";
import { formatNumber } from "@/lib/format";
import { range } from "@/lib/utils";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const origin = await getOriginBySlug(slug);
  if (!origin) return { title: "Origin not found" };

  return {
    title: `${origin.country} coffee`,
    description: origin.summary,
  };
}

export default async function OriginPage({ params }: PageProps) {
  const { slug } = await params;
  const origin = await getOriginBySlug(slug);
  if (!origin) notFound();

  return (
    <article>
      <div className="mx-auto w-full max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="text-bean-400 flex flex-wrap items-center gap-1 text-xs"
        >
          <Link href="/coffee-hub" className="hover:text-bean-700">
            Coffee Hub
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-bean-600">{origin.country}</span>
        </nav>
      </div>

      <header
        className="relative mx-auto mt-6 w-full max-w-7xl overflow-hidden rounded-[2.5rem] px-6 py-12 sm:px-10 lg:px-14 lg:py-16"
        style={{
          background: `linear-gradient(135deg, ${origin.accent}22, #fbf7ef 70%)`,
          border: `1px solid ${origin.accent}33`,
        }}
      >
        <div
          className="pointer-events-none absolute -top-24 -right-20 size-80 rounded-full opacity-20 blur-3xl"
          style={{ backgroundColor: origin.accent }}
        />
        <div className="relative grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div>
            <p className="bg-cream-50/80 text-bean-500 inline-flex items-center gap-2 rounded-full px-3 py-1 text-[0.65rem] font-semibold tracking-[0.2em] uppercase">
              <Compass className="size-3" style={{ color: origin.accent }} aria-hidden="true" />
              {origin.region ? `${origin.region} · ${origin.country}` : "Single origin"}
            </p>
            <h1 className="mt-4 text-5xl leading-[0.98] text-balance sm:text-6xl lg:text-7xl">
              {origin.country}
            </h1>
            <p className="text-bean-600 mt-4 max-w-xl text-lg leading-relaxed text-pretty">
              {origin.summary}
            </p>
            <FlavorChips
              className="mt-5"
              notes={origin.flavorNotes.map(({ flavorNote }) => ({
                name: flavorNote.name,
                color: flavorNote.category.color,
              }))}
            />
          </div>

          <dl className="grid grid-cols-2 gap-3">
            <div className="border-bean-900/8 bg-cream-50/85 rounded-2xl border p-4">
              <dt className="text-bean-400 flex items-center gap-1.5 text-[0.62rem] font-semibold tracking-wider uppercase">
                <Sparkles className="size-3" aria-hidden="true" /> Acidity
              </dt>
              <dd className="mt-2 flex items-baseline gap-1">
                <span className="text-bean-950 text-3xl font-semibold">{origin.acidity}</span>
                <span className="text-bean-400 text-xs">/ 5</span>
              </dd>
              <div className="mt-2 flex gap-1" aria-hidden="true">
                {range(5).map((step) => (
                  <span
                    key={step}
                    className="h-1 flex-1 rounded-full"
                    style={{
                      backgroundColor: step <= origin.acidity ? origin.accent : "#e9dfcd",
                    }}
                  />
                ))}
              </div>
            </div>
            <div className="border-bean-900/8 bg-cream-50/85 rounded-2xl border p-4">
              <dt className="text-bean-400 flex items-center gap-1.5 text-[0.62rem] font-semibold tracking-wider uppercase">
                <Mountain className="size-3" aria-hidden="true" /> Body
              </dt>
              <dd className="mt-2 flex items-baseline gap-1">
                <span className="text-bean-950 text-3xl font-semibold">{origin.body}</span>
                <span className="text-bean-400 text-xs">/ 5</span>
              </dd>
              <div className="mt-2 flex gap-1" aria-hidden="true">
                {range(5).map((step) => (
                  <span
                    key={step}
                    className="h-1 flex-1 rounded-full"
                    style={{ backgroundColor: step <= origin.body ? origin.accent : "#e9dfcd" }}
                  />
                ))}
              </div>
            </div>
            <div className="border-bean-900/8 bg-cream-50/85 col-span-2 rounded-2xl border p-4">
              <dt className="text-bean-400 text-[0.62rem] font-semibold tracking-wider uppercase">
                Coffees from here
              </dt>
              <dd className="mt-1 flex items-baseline justify-between gap-2">
                <span className="text-bean-950 text-2xl font-semibold">
                  {formatNumber(origin.products.length)}
                </span>
                <Link
                  href={`/products?origin=${origin.slug}`}
                  className="text-copper-700 text-xs font-semibold hover:underline"
                >
                  Shop the origin
                </Link>
              </dd>
            </div>
          </dl>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.4fr_0.6fr] lg:px-8">
        <div className="space-y-8">
          <section>
            <h2 className="text-3xl">The place behind the cup</h2>
            <div className="text-bean-600 mt-4 space-y-4 text-[0.98rem] leading-[1.8] text-pretty">
              {origin.description.split("\n\n").map((paragraph) => (
                <p key={paragraph.slice(0, 32)}>{paragraph}</p>
              ))}
            </div>
          </section>

          {origin.heritage ? (
            <section className="border-bean-900/8 shadow-card rounded-3xl border bg-white/55 p-6">
              <h2 className="flex items-center gap-2 text-xl">
                <Leaf className="text-copper-600 size-4" aria-hidden="true" />
                Heritage
              </h2>
              <div className="text-bean-500 mt-3 space-y-3 text-sm leading-[1.8]">
                {origin.heritage.split("\n\n").map((paragraph) => (
                  <p key={paragraph.slice(0, 32)}>{paragraph}</p>
                ))}
              </div>
            </section>
          ) : null}

          {origin.funFact ? (
            <aside
              className="flex gap-4 rounded-3xl p-6"
              style={{ backgroundColor: `${origin.accent}12` }}
            >
              <Lightbulb
                className="mt-0.5 size-5 shrink-0"
                style={{ color: origin.accent }}
                aria-hidden="true"
              />
              <div>
                <p className="text-bean-500 text-[0.65rem] font-bold tracking-[0.18em] uppercase">
                  One more thing
                </p>
                <p className="text-bean-700 mt-1.5 text-sm leading-relaxed text-pretty">
                  {origin.funFact}
                </p>
              </div>
            </aside>
          ) : null}

          <section>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="text-3xl">Coffees from {origin.country}</h2>
              <Link
                href={`/products?origin=${origin.slug}`}
                className="text-copper-700 text-xs font-semibold hover:underline"
              >
                View in shop
              </Link>
            </div>
            {origin.products.length > 0 ? (
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                {origin.products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={{
                      id: product.id,
                      slug: product.slug,
                      name: product.name,
                      description: product.description,
                      pricePer250gCents: product.pricePer250gCents,
                      roastLevel: product.roastLevel,
                      beanType: product.beanType,
                      isAvailable: product.isAvailable,
                      isFeatured: product.isFeatured,
                      imageUrl: product.imageUrl,
                      origin: {
                        country: product.origin.country,
                        slug: product.origin.slug,
                        accent: product.origin.accent,
                        region: product.origin.region,
                      },
                      flavorNotes: product.flavorNotes.map(({ flavorNote }) => ({
                        name: flavorNote.name,
                        slug: flavorNote.slug,
                        color: flavorNote.category.color,
                      })),
                      rating: {
                        average:
                          product.reviews.length === 0
                            ? 0
                            : product.reviews.reduce((sum, review) => sum + review.rating, 0) /
                              product.reviews.length,
                        count: product.reviews.length,
                      },
                    }}
                  />
                ))}
              </div>
            ) : (
              <p className="border-bean-900/15 text-bean-500 mt-4 rounded-2xl border border-dashed px-5 py-8 text-center text-sm">
                No coffees from this origin are on the shelf right now. Check back soon.
              </p>
            )}
          </section>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-32 lg:self-start">
          <div className="bg-bean-950 text-cream-100 rounded-3xl p-6">
            <p className="text-copper-300 text-[0.65rem] font-bold tracking-[0.2em] uppercase">
              Taste this origin
            </p>
            <p className="text-cream-200/75 mt-2 text-sm leading-relaxed">
              The wizard can match {origin.country} to your brewing tool, your milk preference, and
              the flavors you reach for.
            </p>
            <Link
              href="/wizard"
              className={buttonStyles({
                variant: "copper",
                className: "mt-4 w-full",
              })}
            >
              Take the wizard
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="border-bean-900/8 shadow-card rounded-3xl border bg-white/55 p-5">
            <h2 className="text-bean-900 text-sm font-semibold">Compare this origin</h2>
            <p className="text-bean-400 mt-1 text-xs leading-relaxed">
              See acidity, body, and flavor notes against up to three other origins.
            </p>
            <Link
              href={`/coffee-hub/compare?origins=${origin.slug}`}
              className={buttonStyles({ variant: "outline", size: "sm", className: "mt-4 w-full" })}
            >
              Open comparison
            </Link>
          </div>

          <div className="border-bean-900/8 bg-cream-100/70 rounded-3xl border p-5">
            <p className="text-bean-400 text-[0.65rem] font-bold tracking-[0.18em] uppercase">
              Flavor family
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {origin.flavorNotes.map(({ flavorNote }) => (
                <Badge key={flavorNote.id} tone="outline" className="bg-cream-50/80 border-0">
                  <span
                    className="size-1.5 rounded-full"
                    style={{ backgroundColor: flavorNote.category.color }}
                    aria-hidden="true"
                  />
                  {flavorNote.name}
                </Badge>
              ))}
            </div>
            <Link
              href="/flavor-wheel"
              className="text-copper-700 mt-4 inline-flex items-center gap-1 text-xs font-semibold hover:underline"
            >
              Find these notes on the wheel
              <ArrowRight className="size-3" aria-hidden="true" />
            </Link>
          </div>
        </aside>
      </div>

      <div className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <Link
          href="/coffee-hub"
          className="text-bean-500 hover:text-bean-900 inline-flex items-center gap-1.5 text-sm font-medium"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to the Coffee Hub
        </Link>
      </div>
    </article>
  );
}
