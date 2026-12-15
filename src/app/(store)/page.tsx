import Link from "next/link";
import { ArrowRight, Check, Compass, Leaf, Quote, Sparkles, Truck } from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { ProductBag } from "@/components/store/product-bag";
import { ProductCard } from "@/components/store/product-card";
import { OriginCard } from "@/components/store/origin-card";
import { BrewMethodCard } from "@/components/store/brew-method-card";
import { FlavorChips } from "@/components/store/flavor-chips";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { RatingStars } from "@/components/ui/rating-stars";
import { SectionHeading } from "@/components/ui/section-heading";
import { getBrewMethods, getFeaturedProducts, getOrigins, getRecentReviews } from "@/lib/catalog";
import { formatMoney } from "@/lib/format";
import { ROAST_META } from "@/lib/constants";

export default async function HomePage() {
  const [featured, origins, brewMethods, reviews] = await Promise.all([
    getFeaturedProducts(4),
    getOrigins(),
    getBrewMethods(),
    getRecentReviews(3),
  ]);

  const heroProduct = featured[0] ?? null;
  const heroOrigin = origins[0] ?? null;
  const spotlightOrigins = origins.slice(0, 3);

  return (
    <>
      {/* ------------------------------------------------------------------ */}
      {/* Hero                                                               */}
      {/* ------------------------------------------------------------------ */}
      <section className="bg-bean-950 text-cream-100 relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background:
              "radial-gradient(ellipse 60% 55% at 78% 18%, rgb(189 87 41 / 0.28), transparent 70%), radial-gradient(ellipse 40% 40% at 8% 88%, rgb(193 154 63 / 0.12), transparent 70%)",
          }}
        />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgb(251_247_239_/_0.05)_1px,transparent_0)] [background-size:22px_22px]" />

        <div className="relative mx-auto grid w-full max-w-7xl gap-14 px-4 pt-16 pb-20 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:px-8 lg:pt-24 lg:pb-28">
          <div className="animate-rise">
            <p className="border-cream-50/15 bg-cream-50/5 text-cream-200 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[0.68rem] font-semibold tracking-[0.2em] uppercase">
              <Sparkles className="text-copper-300 size-3.5" aria-hidden="true" />
              Specialty coffee, translated
            </p>

            <h1 className="text-cream-50 mt-6 text-5xl leading-[0.98] tracking-[-0.02em] text-balance sm:text-6xl lg:text-7xl">
              Coffee,
              <br />
              <em className="text-copper-300 font-light italic">understood.</em>
            </h1>

            <p className="text-cream-200/80 mt-6 max-w-xl text-[1.02rem] leading-relaxed text-pretty">
              An interactive encyclopedia, a three-question brew wizard, and a roastery that ships
              small lots. Find the coffee that fits your ritual — and know exactly why.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/wizard" className={buttonStyles({ variant: "copper", size: "lg" })}>
                Find my coffee
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/coffee-hub"
                className={buttonStyles({
                  variant: "outline",
                  size: "lg",
                  className: "border-cream-50/25 text-cream-50 hover:bg-cream-50/10",
                })}
              >
                <Compass className="size-4" aria-hidden="true" />
                Explore the Coffee Hub
              </Link>
            </div>

            <dl className="border-cream-50/10 mt-10 grid max-w-lg grid-cols-3 gap-6 border-t pt-6">
              {[
                ["6", "coffee origins"],
                ["24", "wizard paths"],
                ["6", "brew methods"],
              ].map(([value, label]) => (
                <div key={label}>
                  <dt className="text-cream-50 text-2xl font-semibold">{value}</dt>
                  <dd className="text-cream-300/70 mt-1 text-[0.7rem] tracking-wider uppercase">
                    {label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {heroProduct ? (
            <div className="animate-rise relative mx-auto w-full max-w-md [animation-delay:150ms]">
              <div className="bg-copper-500/10 absolute -inset-8 rounded-[3rem] blur-3xl" />

              <div className="border-cream-50/10 bg-cream-100 relative overflow-hidden rounded-[2rem] border p-5 shadow-2xl">
                <div className="flex items-center justify-between">
                  <Badge tone="dark">
                    <Leaf className="size-3" aria-hidden="true" /> Roaster&apos;s pick
                  </Badge>
                  <RatingStars
                    rating={heroProduct.rating.average}
                    count={heroProduct.rating.count}
                  />
                </div>

                <div className="relative mt-2">
                  <span className="text-cream-400/0 absolute top-0 left-1/2 -translate-x-1/2">
                    steam
                  </span>
                  <ProductBag product={heroProduct} className="mx-auto max-w-[17rem]" />
                </div>

                <div className="bg-cream-50 mt-2 flex items-end justify-between gap-4 rounded-2xl px-4 py-3">
                  <div>
                    <p className="text-bean-400 text-[0.65rem] tracking-wider uppercase">
                      {heroProduct.origin.region ?? "Single origin"} ·{" "}
                      {ROAST_META[heroProduct.roastLevel].label} roast
                    </p>
                    <p className="font-display text-bean-950 mt-0.5 text-lg font-semibold">
                      {heroProduct.name}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-bean-950 text-sm font-semibold">
                      {formatMoney(heroProduct.pricePer250gCents)}
                    </p>
                    <Link
                      href={`/products/${heroProduct.slug}`}
                      className="text-copper-700 text-[0.68rem] font-semibold hover:underline"
                    >
                      250g bag
                    </Link>
                  </div>
                </div>
              </div>

              <div className="border-bean-900/10 bg-cream-50 shadow-lift absolute top-24 -left-4 hidden w-44 rounded-2xl border p-4 sm:block">
                <p className="text-copper-600 text-[0.6rem] font-semibold tracking-[0.18em] uppercase">
                  Wizard result
                </p>
                <p className="font-display text-bean-950 mt-1 text-base font-semibold">
                  Ethiopia · Light
                </p>
                <p className="text-bean-500 mt-1 text-[0.68rem]">V60 · medium grind</p>
                <p className="text-sage-700 mt-2 flex items-center gap-1.5 text-[0.65rem] font-medium">
                  <Check className="size-3" aria-hidden="true" /> Matched in 1 second
                </p>
              </div>

              <div className="border-bean-900/10 bg-cream-50 shadow-lift absolute -right-3 -bottom-5 hidden max-w-56 rounded-2xl border p-4 sm:block">
                <p className="text-bean-400 text-[0.6rem] font-semibold tracking-[0.18em] uppercase">
                  Tasting notes
                </p>
                <FlavorChips
                  size="sm"
                  className="mt-2"
                  notes={[
                    { name: "Jasmine", color: "#b07aa1" },
                    { name: "Peach", color: "#c2452d" },
                    { name: "Honey", color: "#d4a017" },
                  ]}
                />
              </div>
            </div>
          ) : (
            <div className="border-cream-50/10 bg-cream-50/5 relative flex min-h-80 items-center justify-center rounded-[2rem] border">
              <Logo inverted className="opacity-70" />
            </div>
          )}
        </div>
      </section>

      {/* Value strip */}
      <section className="border-bean-900/10 bg-cream-100 border-b">
        <div className="text-bean-600 mx-auto grid w-full max-w-7xl grid-cols-2 gap-x-6 gap-y-4 px-4 py-5 text-[0.72rem] font-medium sm:grid-cols-4 sm:px-6 lg:px-8">
          {[
            [Leaf, "Small-lot, freshly roasted"],
            [Truck, "Free shipping over $60"],
            [Compass, "Guided by real brewing logic"],
            [Check, "Secure sandbox payments"],
          ].map(([Icon, label], index) => {
            const IconComponent = Icon as typeof Leaf;
            return (
              <div key={index} className="flex items-center gap-2">
                <IconComponent className="text-copper-600 size-4" aria-hidden="true" />
                <span>{label as string}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Wizard teaser                                                      */}
      {/* ------------------------------------------------------------------ */}
      <section className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="eyebrow">The Coffee Wizard</p>
            <h2 className="mt-3 text-3xl leading-[1.08] text-balance sm:text-4xl lg:text-[2.8rem]">
              Three questions.
              <br />
              One coffee that fits.
            </h2>
            <p className="text-bean-500 mt-4 max-w-md text-[0.98rem] leading-relaxed text-pretty">
              No login, no quiz fatigue. Tell us what you brew with, how you drink it, and what you
              enjoy — we map your answers to an origin, a roast, and the exact grind for your
              equipment.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/wizard" className={buttonStyles({ variant: "primary", size: "lg" })}>
                Start the wizard
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link href="/coffee-hub" className={buttonStyles({ variant: "outline", size: "lg" })}>
                Learn the why
              </Link>
            </div>
          </div>

          <ol className="grid gap-3 sm:grid-cols-3">
            {[
              {
                step: "01",
                title: "Your brewer",
                text: "Espresso, V60, moka, cezve, French press, or cold brew.",
                icon: Compass,
              },
              {
                step: "02",
                title: "Your cup",
                text: "Black, or with milk and additions? Fruity, or classic comfort?",
                icon: Sparkles,
              },
              {
                step: "03",
                title: "Your bag",
                text: "Origin, roast, and grind chosen for you — straight into the bag.",
                icon: Check,
              },
            ].map((item) => (
              <li
                key={item.step}
                className="group border-bean-900/8 shadow-card relative flex flex-col rounded-3xl border bg-white/55 p-5"
              >
                <span className="text-copper-500 text-[0.65rem] font-bold tracking-[0.2em]">
                  {item.step}
                </span>
                <span className="bg-cream-100 text-bean-700 mt-6 flex size-9 items-center justify-center rounded-full">
                  <item.icon className="size-4" aria-hidden="true" />
                </span>
                <h3 className="mt-3 text-lg">{item.title}</h3>
                <p className="text-bean-500 mt-1.5 text-sm leading-relaxed">{item.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Featured coffee                                                    */}
      {/* ------------------------------------------------------------------ */}
      <section className="border-bean-900/8 bg-cream-100/60 border-y">
        <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="The current roast list"
            title="Coffee worth slowing down for"
            description="Four small-lot coffees we are particularly proud of this week. Every bag lists the origin, the roast, and the grind — no mystery."
            action={
              <Link href="/products" className={buttonStyles({ variant: "outline" })}>
                Shop all coffee
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            }
          />

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Coffee Hub                                                         */}
      {/* ------------------------------------------------------------------ */}
      <section className="bg-bean-950 text-cream-100 relative overflow-hidden py-20 lg:py-24">
        <div
          className="pointer-events-none absolute inset-0 opacity-50"
          style={{
            background:
              "radial-gradient(ellipse 55% 50% at 15% 10%, rgb(189 87 41 / 0.22), transparent 70%)",
          }}
        />
        <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-copper-300 text-[0.7rem] font-semibold tracking-[0.22em] uppercase">
                The Coffee Hub
              </p>
              <h2 className="text-cream-50 mt-3 text-3xl leading-[1.08] text-balance sm:text-4xl">
                An encyclopedia you can taste.
              </h2>
              <p className="text-cream-200/75 mt-3 max-w-xl text-[0.98rem] leading-relaxed text-pretty">
                Compare origins side by side, trace Arabica and Robusta, and follow the Flavor Wheel
                from broad families to the exact note in your cup.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/coffee-hub/compare" className={buttonStyles({ variant: "copper" })}>
                Compare origins
              </Link>
              <Link
                href="/flavor-wheel"
                className={buttonStyles({
                  variant: "outline",
                  className: "border-cream-50/25 text-cream-50 hover:bg-cream-50/10",
                })}
              >
                Open the Flavor Wheel
              </Link>
            </div>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {spotlightOrigins.map((origin) => (
              <OriginCard key={origin.slug} origin={origin} />
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Brew methods                                                       */}
      {/* ------------------------------------------------------------------ */}
      <section className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Brewed your way"
          title="Six tools. Six completely different cups."
          description="The same bean can taste bright and tea-like or heavy and chocolatey depending on how you brew it. We match the grind to the method, not the other way around."
          action={
            <Link href="/learn" className={buttonStyles({ variant: "outline" })}>
              Brewing guides
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          }
        />

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {brewMethods.map((method) => (
            <BrewMethodCard key={method.id} method={method} />
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Flavor wheel teaser                                                */}
      {/* ------------------------------------------------------------------ */}
      <section className="border-bean-900/8 bg-cream-100/70 border-y">
        <div className="mx-auto grid w-full max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:px-8">
          <div className="relative mx-auto aspect-square w-full max-w-sm">
            <StaticWheel />
          </div>
          <div>
            <p className="eyebrow">Find the words</p>
            <h2 className="mt-3 text-3xl leading-[1.08] text-balance sm:text-4xl">
              You do not need to be a sommelier to taste well.
            </h2>
            <p className="text-bean-500 mt-4 max-w-xl text-[0.98rem] leading-relaxed text-pretty">
              The Flavor Wheel gives you plain-language words for what is already in your cup. Start
              broad, then get specific. Every note links back to the coffees that carry it.
            </p>
            <div className="mt-7">
              <Link
                href="/flavor-wheel"
                className={buttonStyles({ variant: "primary", size: "lg" })}
              >
                Explore the wheel
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Reviews                                                            */}
      {/* ------------------------------------------------------------------ */}
      {reviews.length > 0 ? (
        <section className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="From the kitchen table"
            title="What our regulars are brewing"
            description="Honest notes from customers who bought the coffee, brewed it at home, and came back to tell us."
            align="center"
          />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {reviews.map((review) => (
              <figure
                key={review.id}
                className="border-bean-900/8 shadow-card flex flex-col rounded-3xl border bg-white/55 p-6"
              >
                <Quote className="text-copper-300 size-6" aria-hidden="true" />
                <blockquote className="text-bean-700 mt-4 flex-1 text-[0.95rem] leading-relaxed text-pretty">
                  “{review.comment}”
                </blockquote>
                <figcaption className="border-bean-900/8 mt-5 border-t pt-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-bean-950 text-sm font-semibold">{review.user.name}</p>
                      <p className="text-bean-400 text-xs">
                        {review.product.origin.country} ·{" "}
                        <Link
                          href={`/products/${review.product.slug}`}
                          className="decoration-bean-300 hover:text-bean-700 underline underline-offset-2"
                        >
                          {review.product.name}
                        </Link>
                      </p>
                    </div>
                    <RatingStars rating={review.rating} />
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      ) : null}

      {/* ------------------------------------------------------------------ */}
      {/* Final CTA                                                          */}
      {/* ------------------------------------------------------------------ */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-4 sm:px-6 lg:px-8">
        <div className="bg-copper-600 text-cream-50 relative overflow-hidden rounded-[2.5rem] px-6 py-14 sm:px-12 lg:px-16">
          <div className="border-cream-50/20 pointer-events-none absolute -top-24 -right-16 size-80 rounded-full border opacity-50" />
          <div className="border-cream-50/15 pointer-events-none absolute right-16 -bottom-28 size-64 rounded-full border opacity-40" />
          <div className="relative max-w-2xl">
            <p className="text-cream-200/80 text-[0.7rem] font-semibold tracking-[0.22em] uppercase">
              Your next bag
            </p>
            <h2 className="text-cream-50 mt-3 text-3xl leading-[1.08] text-balance sm:text-4xl">
              Let your equipment and your taste decide.
            </h2>
            <p className="text-cream-100/85 mt-3 text-pretty">
              The wizard takes under a minute, works for guests, and can hand the finished bag
              straight to your cart.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/wizard"
                className={buttonStyles({
                  variant: "primary",
                  size: "lg",
                  className: "bg-cream-50 text-bean-950 hover:bg-cream-100",
                })}
              >
                Take the wizard
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/products"
                className={buttonStyles({
                  variant: "outline",
                  size: "lg",
                  className: "border-cream-50/35 text-cream-50 hover:bg-cream-50/10",
                })}
              >
                Browse the roast list
              </Link>
            </div>
          </div>
          {heroOrigin ? (
            <p className="text-cream-200/60 relative mt-10 text-[0.7rem] tracking-[0.2em] uppercase">
              This week&apos;s featured origin · {heroOrigin.country}
            </p>
          ) : null}
        </div>
      </section>
    </>
  );
}

function StaticWheel() {
  const categories = [
    { label: "Fruity", color: "#c2452d" },
    { label: "Floral", color: "#b07aa1" },
    { label: "Sweet", color: "#d4a017" },
    { label: "Cocoa", color: "#8b5e3c" },
    { label: "Spice", color: "#a0522d" },
    { label: "Roasted", color: "#5f4b3a" },
    { label: "Earthy", color: "#6b705c" },
    { label: "Bright", color: "#9c6b30" },
  ];

  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const segment = circumference / categories.length;

  return (
    <div className="border-bean-900/8 bg-cream-50 shadow-card relative flex size-full items-center justify-center rounded-full border p-8">
      <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden="true">
        {categories.map((category, index) => (
          <circle
            key={category.label}
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke={category.color}
            strokeWidth="13"
            strokeDasharray={`${segment - 2} ${circumference}`}
            strokeDashoffset={-index * segment}
            strokeLinecap="butt"
            opacity={0.9}
          />
        ))}
        <circle cx="50" cy="50" r="25" fill="#fbf7ef" stroke="rgb(25 16 11 / 0.08)" />
      </svg>
      <div className="text-bean-500 absolute inset-0 grid grid-cols-2 gap-1 p-2 text-center text-[0.6rem] font-semibold tracking-wider uppercase">
        {categories.map((category) => (
          <span
            key={category.label}
            className="flex items-center justify-center"
            style={{ color: category.color }}
          >
            {category.label}
          </span>
        ))}
      </div>
      <div className="absolute flex flex-col items-center text-center">
        <span className="text-bean-400 text-[0.55rem] font-bold tracking-[0.2em] uppercase">
          Taste
        </span>
        <span className="font-display text-bean-950 text-lg font-semibold">Wheel</span>
      </div>
    </div>
  );
}
