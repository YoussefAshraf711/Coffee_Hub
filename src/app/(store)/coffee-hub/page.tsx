import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Bean,
  BookOpen,
  Compass,
  Flame,
  Leaf,
  Sparkles,
  Thermometer,
} from "lucide-react";

import { OriginCard } from "@/components/store/origin-card";
import { BrewMethodCard } from "@/components/store/brew-method-card";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { getBrewMethods, getContentBlocks, getOrigins } from "@/lib/catalog";
import { ROAST_LEVELS, ROAST_META } from "@/lib/constants";

export const metadata: Metadata = {
  title: "The Coffee Hub",
  description:
    "An interactive coffee encyclopedia: compare origins side by side, meet Arabica and Robusta, understand roast levels, and learn to read the Flavor Wheel.",
};

export default async function CoffeeHubPage() {
  const [origins, brewMethods, blocks] = await Promise.all([
    getOrigins(),
    getBrewMethods(),
    getContentBlocks("hub"),
  ]);

  const arabicaBlock = blocks.find((block) => block.key === "arabica-vs-robusta");
  const wheelBlock = blocks.find((block) => block.key === "flavor-wheel-explained");

  return (
    <>
      <section className="bg-bean-950 text-cream-100 relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            background:
              "radial-gradient(ellipse 55% 60% at 85% 10%, rgb(189 87 41 / 0.3), transparent 70%), radial-gradient(ellipse 50% 50% at 10% 90%, rgb(193 154 63 / 0.14), transparent 70%)",
          }}
        />
        <div className="relative mx-auto grid w-full max-w-7xl gap-12 px-4 pt-16 pb-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-end lg:px-8 lg:pt-24 lg:pb-24">
          <div>
            <p className="border-cream-50/15 bg-cream-50/5 text-cream-200 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[0.68rem] font-semibold tracking-[0.2em] uppercase">
              <BookOpen className="text-copper-300 size-3.5" aria-hidden="true" />
              The Coffee Hub
            </p>
            <h1 className="text-cream-50 mt-6 text-5xl leading-[0.98] tracking-[-0.02em] text-balance sm:text-6xl lg:text-7xl">
              Coffee is a place.
              <br />
              <em className="text-copper-300 font-light italic">Learn the map.</em>
            </h1>
            <p className="text-cream-200/80 mt-6 max-w-xl text-[1.02rem] leading-relaxed text-pretty">
              Origins compared side by side. Species explained without snobbery. Roast levels and
              brewing methods in plain language. Everything here exists to make your next cup more
              legible — and more delicious.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/coffee-hub/compare"
                className={buttonStyles({ variant: "copper", size: "lg" })}
              >
                Compare origins
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/flavor-wheel"
                className={buttonStyles({
                  variant: "outline",
                  size: "lg",
                  className: "border-cream-50/25 text-cream-50 hover:bg-cream-50/10",
                })}
              >
                Open the Flavor Wheel
              </Link>
            </div>
          </div>

          <dl className="border-cream-50/10 bg-cream-50/5 grid grid-cols-3 gap-4 rounded-3xl border p-6 backdrop-blur">
            {[
              { value: origins.length, label: "origins", icon: Compass },
              { value: "33", label: "flavor notes", icon: Sparkles },
              { value: brewMethods.length, label: "brew methods", icon: Thermometer },
            ].map((item) => (
              <div key={item.label}>
                <item.icon className="text-copper-300 size-4" aria-hidden="true" />
                <dt className="text-cream-50 mt-4 text-3xl font-semibold">{item.value}</dt>
                <dd className="text-cream-300/70 mt-1 text-[0.66rem] tracking-wider uppercase">
                  {item.label}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <SectionHeading
          eyebrow="The growing world"
          title="Six origins, six different arguments."
          description="Coffee is agriculture before it is a drink. Altitude, soil, variety, and processing all leave a signature. Start with the places — the flavours follow."
          action={
            <Link href="/coffee-hub/compare" className={buttonStyles({ variant: "outline" })}>
              Compare them side by side
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          }
        />

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {origins.map((origin) => (
            <OriginCard key={origin.slug} origin={origin} />
          ))}
        </div>
      </section>

      <section className="border-bean-900/8 bg-cream-100/60 border-y">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
            <div className="lg:sticky lg:top-32">
              <p className="eyebrow">Species, not brands</p>
              <h2 className="mt-3 text-3xl leading-[1.08] text-balance sm:text-4xl">
                Arabica vs Robusta
              </h2>
              <p className="text-bean-500 mt-4 text-[0.98rem] leading-relaxed text-pretty">
                Almost every bag in the world comes from one of two species. They are not grades of
                quality — they are different strategies for flavour and resilience.
              </p>
              {arabicaBlock ? (
                <div className="text-bean-500 mt-5 space-y-3 text-sm leading-relaxed">
                  {arabicaBlock.body
                    .split("\n\n")
                    .slice(0, 2)
                    .map((paragraph) => (
                      <p key={paragraph.slice(0, 32)}>{paragraph}</p>
                    ))}
                </div>
              ) : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <SpeciesCard
                name="Arabica"
                badge="Nuance"
                icon={Leaf}
                color="#748a6a"
                points={[
                  ["Flavour", "Aromatic, fruity, floral"],
                  ["Acidity", "Higher and more complex"],
                  ["Caffeine", "Lower — around 1.2–1.5%"],
                  ["Grows at", "900–2,000 m"],
                  ["Typically costs", "More to grow and process"],
                ]}
                note="The backbone of specialty coffee. Delicate, and worth the fuss."
              />
              <SpeciesCard
                name="Robusta"
                badge="Strength"
                icon={Flame}
                color="#a2461f"
                points={[
                  ["Flavour", "Earthy, nutty, bittersweet"],
                  ["Acidity", "Lower, with a heavier body"],
                  ["Caffeine", "Higher — around 2.2–2.7%"],
                  ["Grows at", "0–800 m"],
                  ["Typically costs", "Cheaper and hardier"],
                ]}
                note="Not inferior — just different. Adds crema and punch to blends."
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <SectionHeading
          eyebrow="The roast curve"
          title="How heat changes what you taste."
          description="Roasting is a dial, not a quality setting. The same bean can lean fruity and tea-like, or chocolatey and deep, depending on where the roaster stops."
        />

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {ROAST_LEVELS.map((level, index) => {
            const meta = ROAST_META[level];
            return (
              <div
                key={level}
                className="border-bean-900/8 shadow-card relative flex flex-col overflow-hidden rounded-3xl border bg-white/55 p-6"
              >
                <div
                  className="absolute top-0 right-0 h-24 w-24 rounded-full opacity-15 blur-2xl"
                  style={{
                    backgroundColor: ["#d4a017", "#bd5729", "#533a2b"][index],
                  }}
                />
                <div className="flex items-center justify-between">
                  <Badge tone={index === 0 ? "gold" : index === 1 ? "copper" : "dark"}>
                    {meta.label}
                  </Badge>
                  <span className="text-bean-300 text-[0.62rem] font-semibold tracking-wider uppercase">
                    Level {index + 1}
                  </span>
                </div>
                <h3 className="mt-4 text-xl">{meta.label} roast</h3>
                <p className="text-bean-500 mt-2 flex-1 text-sm leading-relaxed">
                  {meta.description}
                </p>
                <p className="border-bean-900/8 text-bean-400 mt-4 border-t pt-3 text-xs leading-relaxed">
                  {index === 0
                    ? "Best for pour-over and filter, where clarity matters."
                    : index === 1
                      ? "The most flexible choice for espresso, milk, and filter."
                      : "Forgiving in espresso and milk drinks; mutes origin character."}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="bg-bean-950 text-cream-100 py-16 lg:py-20">
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_1fr] lg:items-center lg:px-8">
          <div>
            <p className="text-copper-300 text-[0.7rem] font-semibold tracking-[0.22em] uppercase">
              A shared vocabulary
            </p>
            <h2 className="text-cream-50 mt-3 text-3xl leading-[1.08] text-balance sm:text-4xl">
              The Flavor Wheel, explained.
            </h2>
            <div className="text-cream-200/75 mt-4 space-y-3 text-sm leading-relaxed">
              {wheelBlock ? (
                wheelBlock.body
                  .split("\n\n")
                  .map((paragraph) => <p key={paragraph.slice(0, 32)}>{paragraph}</p>)
              ) : (
                <p>Start broad, then get specific. The wheel is a vocabulary, not a test.</p>
              )}
            </div>
            <Link
              href="/flavor-wheel"
              className={buttonStyles({
                variant: "copper",
                size: "lg",
                className: "mt-7",
              })}
            >
              Explore the interactive wheel
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { label: "Fruity", notes: "Berry · citrus · stone fruit", color: "#c2452d" },
              { label: "Floral", notes: "Jasmine · rose · orange blossom", color: "#b07aa1" },
              { label: "Sweet", notes: "Honey · caramel · brown sugar", color: "#d4a017" },
              { label: "Cocoa", notes: "Dark chocolate · cocoa nib", color: "#8b5e3c" },
              { label: "Spice", notes: "Cinnamon · clove · cardamom", color: "#a0522d" },
              { label: "Roasted", notes: "Toast · smoke · molasses", color: "#5f4b3a" },
            ].map((family) => (
              <div
                key={family.label}
                className="border-cream-50/10 bg-cream-50/5 rounded-2xl border p-4"
              >
                <span
                  className="block size-2 rounded-full"
                  style={{ backgroundColor: family.color }}
                />
                <p className="text-cream-50 mt-2 text-sm font-semibold">{family.label}</p>
                <p className="text-cream-300/60 mt-0.5 text-[0.68rem]">{family.notes}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <SectionHeading
          eyebrow="Method matters"
          title="Six tools, six extractions."
          description="Grind, temperature, ratio, and time change the same bean dramatically. These are the baselines we recommend — then adjust to taste."
          action={
            <Link href="/learn#brewing" className={buttonStyles({ variant: "outline" })}>
              Read the brewing guides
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
    </>
  );
}

function SpeciesCard({
  name,
  badge,
  icon: Icon,
  color,
  points,
  note,
}: {
  name: string;
  badge: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  points: [string, string][];
  note: string;
}) {
  return (
    <div className="border-bean-900/8 shadow-card flex flex-col rounded-3xl border bg-white/60 p-6">
      <div className="flex items-center justify-between">
        <span
          className="text-cream-50 flex size-10 items-center justify-center rounded-full"
          style={{ backgroundColor: color }}
        >
          <Icon className="size-5" />
        </span>
        <span className="text-bean-400 text-[0.6rem] font-bold tracking-[0.18em] uppercase">
          {badge}
        </span>
      </div>
      <h3 className="mt-4 text-2xl">{name}</h3>
      <dl className="border-bean-900/8 mt-4 flex-1 space-y-2.5 border-t pt-4 text-xs">
        {points.map(([label, value]) => (
          <div key={label} className="flex items-start justify-between gap-3">
            <dt className="text-bean-400 tracking-wide uppercase">{label}</dt>
            <dd className="text-bean-700 text-right font-medium">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="bg-cream-100 text-bean-500 mt-4 rounded-xl px-3 py-2 text-[0.7rem] leading-relaxed">
        <Bean className="text-bean-400 mr-1 inline size-3" aria-hidden="true" />
        {note}
      </p>
    </div>
  );
}
