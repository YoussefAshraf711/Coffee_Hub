import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Coffee,
  Droplets,
  Flame,
  Gauge,
  Palette,
  Scale,
  Sparkles,
  Thermometer,
  Timer,
} from "lucide-react";

import { BrewMethodCard } from "@/components/store/brew-method-card";
import { buttonStyles } from "@/components/ui/button";
import { getBrewMethods, getContentBlocks } from "@/lib/catalog";
import { GRIND_META, GRIND_SIZES, ROAST_LEVELS, ROAST_META } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Learn coffee",
  description:
    "A plain-language guide to roasting, the four brewing variables, grind size, and tasting. Learn the why behind every cup without the gatekeeping.",
};

const variables = [
  {
    icon: Gauge,
    name: "Grind",
    summary: "Finer means faster extraction. Match it to the brewer, not the other way around.",
    detail:
      "Fine for espresso and Moka, medium for pour-over, coarse for French press and cold brew.",
    color: "#8b5e3c",
  },
  {
    icon: Scale,
    name: "Ratio",
    summary: "Coffee to water, by weight. 1:16 is a balanced starting point for filter.",
    detail:
      "Tighter ratios (1:15) suit milk; longer ratios (1:17) let delicate filter coffees open up.",
    color: "#bd5729",
  },
  {
    icon: Thermometer,
    name: "Temperature",
    summary: "Hotter water extracts more, faster. Most filter coffee likes 92–96°C.",
    detail: "If a cup tastes sour, raise the temperature slightly before changing anything else.",
    color: "#c19a3f",
  },
  {
    icon: Timer,
    name: "Time",
    summary: "Contact time is the brake. Longer contact pulls more sweetness — then bitterness.",
    detail: "Change one variable at a time so you can actually taste what changed.",
    color: "#748a6a",
  },
] as const;

export default async function LearnPage() {
  const [brewMethods, blocks] = await Promise.all([getBrewMethods(), getContentBlocks("learn")]);

  const roastBlock = blocks.find((block) => block.key === "roast-levels");
  const brewingBlock = blocks.find((block) => block.key === "brewing-principles");

  return (
    <>
      <section className="border-bean-900/8 bg-cream-100/60 border-b">
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 pt-14 pb-12 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-end lg:px-8 lg:pt-20 lg:pb-16">
          <div>
            <p className="eyebrow">The plain-language guide</p>
            <h1 className="mt-3 max-w-3xl text-5xl leading-[0.98] tracking-[-0.015em] text-balance sm:text-6xl">
              Learn coffee without the gatekeeping.
            </h1>
            <p className="text-bean-500 mt-5 max-w-xl text-[1.02rem] leading-relaxed text-pretty">
              Four variables, three roast levels, and one vocabulary. You do not need a certificate
              to brew a better cup — you need a starting point and a willingness to taste.
            </p>
            <div className="mt-7 flex flex-wrap gap-2">
              {[
                { href: "#roasting", label: "Roasting" },
                { href: "#variables", label: "The variables" },
                { href: "#brewing", label: "Brew methods" },
                { href: "#tasting", label: "Tasting" },
              ].map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="border-bean-900/15 bg-cream-50 text-bean-600 hover:border-bean-900/30 hover:text-bean-950 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: Flame, value: "3", label: "roast levels" },
              { icon: Droplets, value: "6", label: "brew methods" },
              { icon: Scale, value: "4", label: "variables" },
              { icon: Palette, value: "33", label: "flavor notes" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="border-bean-900/8 bg-cream-50/80 rounded-2xl border p-4"
              >
                <stat.icon className="text-copper-600 size-4" aria-hidden="true" />
                <p className="text-bean-950 mt-3 text-2xl font-semibold">{stat.value}</p>
                <p className="text-bean-400 text-[0.62rem] tracking-wider uppercase">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="roasting" className="scroll-mt-28">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
            <div className="lg:sticky lg:top-32">
              <p className="eyebrow">Before the water</p>
              <h2 className="mt-3 text-3xl leading-[1.08] text-balance sm:text-4xl">
                Roast levels, without the guesswork.
              </h2>
              {roastBlock ? (
                <div className="text-bean-500 mt-4 space-y-3 text-sm leading-[1.8]">
                  {roastBlock.body
                    .split("\n\n")
                    .slice(0, 2)
                    .map((paragraph) => (
                      <p key={paragraph.slice(0, 32)}>{paragraph}</p>
                    ))}
                </div>
              ) : null}
              <Link
                href="/products"
                className="text-copper-700 mt-5 inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
              >
                Browse by roast level
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="space-y-4">
              {ROAST_LEVELS.map((level, index) => {
                const meta = ROAST_META[level];
                const detail = roastBlock?.body.split("\n\n")[index + 1];
                return (
                  <article
                    key={level}
                    className="border-bean-900/8 shadow-card flex gap-4 rounded-3xl border bg-white/55 p-5 sm:p-6"
                  >
                    <span
                      className="text-cream-50 mt-1 flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-bold"
                      style={{ backgroundColor: ["#d4a017", "#bd5729", "#533a2b"][index] }}
                    >
                      {index + 1}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-xl">{meta.label} roast</h3>
                        <span className="bg-cream-100 text-bean-500 rounded-full px-2 py-0.5 text-[0.6rem] font-semibold tracking-wide uppercase">
                          {index === 0 ? "Origin-forward" : index === 1 ? "Balanced" : "Comfort"}
                        </span>
                      </div>
                      <p className="text-bean-500 mt-1.5 text-sm leading-relaxed">
                        {detail ?? meta.description}
                      </p>
                      <p className="text-bean-400 mt-2 text-xs leading-relaxed">
                        {meta.description}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section
        id="variables"
        className="border-bean-900/8 bg-bean-950 text-cream-100 scroll-mt-28 border-y"
      >
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-copper-300 text-[0.7rem] font-semibold tracking-[0.22em] uppercase">
              The four variables
            </p>
            <h2 className="text-cream-50 mt-3 text-3xl leading-[1.08] text-balance sm:text-4xl">
              Every brew is a negotiation between four things.
            </h2>
            {brewingBlock ? (
              <p className="text-cream-200/75 mt-4 text-sm leading-relaxed text-pretty">
                {brewingBlock.body.split("\n\n")[0]}
              </p>
            ) : null}
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {variables.map((variable) => (
              <div
                key={variable.name}
                className="border-cream-50/10 bg-cream-50/5 flex flex-col rounded-3xl border p-5"
              >
                <span
                  className="text-cream-50 flex size-10 items-center justify-center rounded-full"
                  style={{ backgroundColor: variable.color }}
                >
                  <variable.icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="text-cream-50 mt-4 text-lg">{variable.name}</h3>
                <p className="text-cream-200/75 mt-1.5 flex-1 text-sm leading-relaxed">
                  {variable.summary}
                </p>
                <p className="border-cream-50/10 text-cream-300/60 mt-3 border-t pt-3 text-[0.7rem] leading-relaxed">
                  {variable.detail}
                </p>
              </div>
            ))}
          </div>

          <div className="border-cream-50/10 bg-cream-50/5 mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border px-5 py-4">
            <p className="text-cream-200/70 flex items-center gap-2 text-xs">
              <Sparkles className="text-copper-300 size-3.5" aria-hidden="true" />
              In the wizard, we fix the grind to your brewer so you only have to think about taste.
            </p>
            <Link href="/wizard" className={buttonStyles({ variant: "copper", size: "sm" })}>
              Try the Brew Wizard
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section id="brewing" className="scroll-mt-28">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="eyebrow">Method by method</p>
              <h2 className="mt-3 text-3xl sm:text-4xl">Six tools, six extractions.</h2>
              <p className="text-bean-500 mt-3 text-sm leading-relaxed text-pretty">
                These are our baselines, not commandments. Start here, then adjust one variable at a
                time until the cup tastes like yours.
              </p>
            </div>
            <Link href="/products" className={buttonStyles({ variant: "outline", size: "sm" })}>
              Shop coffee
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {brewMethods.map((method) => (
              <BrewMethodCard key={method.id} method={method} />
            ))}
          </div>

          <div className="border-bean-900/8 shadow-card mt-10 overflow-hidden rounded-3xl border bg-white/55">
            <div className="border-bean-900/8 bg-cream-100/60 border-b px-5 py-4">
              <h3 className="text-bean-900 flex items-center gap-2 text-sm font-semibold">
                <Coffee className="text-copper-600 size-4" aria-hidden="true" />
                Match the grind to the brewer
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[34rem] text-left text-sm">
                <caption className="sr-only">Recommended grind size by brew method</caption>
                <thead>
                  <tr className="border-bean-900/8 text-bean-400 border-b text-[0.62rem] tracking-wider uppercase">
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Grind
                    </th>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      What it feels like
                    </th>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Brewers
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {GRIND_SIZES.filter((grind) => grind !== "WHOLE_BEAN").map((grind) => (
                    <tr key={grind} className="border-bean-900/8 border-b last:border-0">
                      <th scope="row" className="text-bean-800 px-5 py-3.5 font-semibold">
                        {GRIND_META[grind].label}
                      </th>
                      <td className="text-bean-500 px-5 py-3.5">{GRIND_META[grind].description}</td>
                      <td className="text-bean-400 px-5 py-3.5 text-xs">
                        {grind === "EXTRA_FINE"
                          ? "Turkish cezve"
                          : grind === "FINE"
                            ? "Espresso, Moka pot"
                            : grind === "MEDIUM"
                              ? "V60, drip, AeroPress"
                              : "French press, cold brew"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      <section id="tasting" className="border-bean-900/8 bg-cream-100/60 scroll-mt-28 border-t">
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1fr] lg:items-center lg:px-8 lg:py-20">
          <div>
            <p className="eyebrow">Taste, then name it</p>
            <h2 className="mt-3 text-3xl leading-[1.08] text-balance sm:text-4xl">
              You already taste more than you can describe.
            </h2>
            <p className="text-bean-500 mt-4 text-sm leading-relaxed text-pretty">
              The Flavor Wheel gives you words for what is already in the cup. Start broad, narrow
              down, and follow the note to a coffee that carries it. There is no wrong answer — only
              a more precise one.
            </p>
            <ol className="mt-6 space-y-4">
              {[
                [
                  "Let it cool",
                  "A few minutes of cooling reveals fruit and florals that heat hides.",
                ],
                [
                  "Smell before you sip",
                  "Most of what you call taste is aroma. Breathe it in slowly.",
                ],
                ["Start broad", "Fruity, sweet, cocoa, spice. Precision can come later."],
                ["Write it down", "A saved coffee profile is a memory you can reorder."],
              ].map(([title, text], index) => (
                <li key={title} className="flex gap-3">
                  <span className="bg-bean-950 text-cream-50 flex size-6 shrink-0 items-center justify-center rounded-full text-[0.6rem] font-bold">
                    {index + 1}
                  </span>
                  <p className="text-bean-500 text-sm leading-relaxed">
                    <span className="text-bean-800 font-semibold">{title}. </span>
                    {text}
                  </p>
                </li>
              ))}
            </ol>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/flavor-wheel" className={buttonStyles()}>
                <Palette className="size-4" aria-hidden="true" />
                Open the Flavor Wheel
              </Link>
              <Link href="/coffee-hub/compare" className={buttonStyles({ variant: "outline" })}>
                Compare origins
              </Link>
            </div>
          </div>

          <div className="border-bean-900/8 shadow-card rounded-[2rem] border bg-white/60 p-7">
            <p className="text-copper-600 flex items-center gap-2 text-[0.62rem] font-bold tracking-[0.2em] uppercase">
              <BookOpen className="size-3.5" aria-hidden="true" />A quick glossary
            </p>
            <dl className="divide-bean-900/8 mt-4 divide-y">
              {[
                [
                  "Acidity",
                  "The bright, juicy sensation — not sourness. Think apple, not vinegar.",
                ],
                ["Body", "How heavy the coffee feels on your tongue. Tea-like to syrupy."],
                ["Extraction", "What water pulls out of the grounds. More is not always better."],
                ["Ratio", "Coffee to water by weight. 1:16 means 1g coffee to 16g water."],
                ["Terroir", "The place — soil, altitude, and climate — showing up in the cup."],
                [
                  "Process",
                  "How the fruit was removed. Washed is clean; natural is fruit-forward.",
                ],
              ].map(([term, definition]) => (
                <div key={term} className="py-3 first:pt-0 last:pb-0">
                  <dt className="text-bean-900 text-sm font-semibold">{term}</dt>
                  <dd className="text-bean-500 mt-0.5 text-xs leading-relaxed">{definition}</dd>
                </div>
              ))}
            </dl>
            <Link
              href="/coffee-hub"
              className="text-copper-700 mt-5 inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
            >
              Keep exploring the Coffee Hub
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
