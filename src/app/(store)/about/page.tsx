import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Coffee,
  Compass,
  HeartHandshake,
  Leaf,
  Mail,
  MapPin,
  Package,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { buttonStyles } from "@/components/ui/button";
import { SITE } from "@/lib/constants";
import { getAboutBlocks } from "@/lib/site";

export const metadata: Metadata = {
  title: "Our story",
  description:
    "Coffee Hub is a small-batch roastery and coffee encyclopedia built around one idea: buying coffee should feel like understanding it.",
};

const values = [
  {
    icon: Compass,
    title: "Origin over marketing",
    text: "Every bag names the place, the species, and the process. If we cannot explain it plainly, it does not go on the shelf.",
  },
  {
    icon: Leaf,
    title: "Freshness as a standard",
    text: "We roast to order in small batches. Coffee is a fresh food, and we treat it like one — not like a shelf-stable product.",
  },
  {
    icon: HeartHandshake,
    title: "No gatekeeping",
    text: "No scores out of a hundred, no tasting notes designed to intimidate. The Coffee Hub exists so the language belongs to everyone.",
  },
  {
    icon: ShieldCheck,
    title: "Honest by default",
    text: "Flat $5 shipping, free over $60. Card details never touch our servers. If a bag arrives damaged, we make it right.",
  },
] as const;

export default async function AboutPage() {
  const blocks = await getAboutBlocks();
  const storyBlock = blocks.find((block) => block.key === "our-story");
  const shippingBlock = blocks.find((block) => block.key === "shipping-and-returns");

  return (
    <>
      <section className="bg-bean-950 text-cream-100 relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-75"
          style={{
            background:
              "radial-gradient(ellipse 55% 65% at 88% 0%, rgb(189 87 41 / 0.3), transparent 70%), radial-gradient(ellipse 45% 50% at 8% 100%, rgb(193 154 63 / 0.14), transparent 70%)",
          }}
        />
        <div className="relative mx-auto grid w-full max-w-7xl gap-12 px-4 pt-16 pb-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:px-8 lg:pt-24 lg:pb-24">
          <div>
            <p className="border-cream-50/15 bg-cream-50/5 text-cream-200 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[0.68rem] font-semibold tracking-[0.2em] uppercase">
              <Sparkles className="text-copper-300 size-3.5" aria-hidden="true" />
              Our story
            </p>
            <h1 className="text-cream-50 mt-6 text-5xl leading-[0.98] tracking-[-0.02em] text-balance sm:text-6xl">
              A store built around
              <br />
              <em className="text-copper-300 font-light italic">understanding.</em>
            </h1>
            <p className="text-cream-200/80 mt-6 max-w-xl text-[1.02rem] leading-relaxed text-pretty">
              Coffee Hub began with a frustration familiar to anyone who has bought coffee online: a
              hundred beautiful bags, and no way to know what any of them would taste like in your
              own kitchen. So we built the platform we wanted.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/products" className={buttonStyles({ variant: "copper", size: "lg" })}>
                Shop the roast list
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
                Explore the Coffee Hub
              </Link>
            </div>
          </div>

          <div className="border-cream-50/10 bg-cream-50/5 rounded-[2rem] border p-6 backdrop-blur sm:p-8">
            <Logo inverted />
            <p className="font-display text-cream-100 mt-5 text-2xl leading-snug font-light italic">
              “Buying coffee should feel like understanding it — not guessing at it.”
            </p>
            <dl className="border-cream-50/10 mt-6 grid grid-cols-3 gap-4 border-t pt-5">
              {[
                { value: "2019", label: "roasting since" },
                { value: "6", label: "origins" },
                { value: "12", label: "coffees" },
              ].map((stat) => (
                <div key={stat.label}>
                  <dt className="text-cream-50 text-2xl font-semibold">{stat.value}</dt>
                  <dd className="text-cream-300/60 mt-0.5 text-[0.62rem] tracking-wider uppercase">
                    {stat.label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <div className="lg:sticky lg:top-32">
            <p className="eyebrow">How we got here</p>
            <h2 className="mt-3 text-3xl leading-[1.08] text-balance sm:text-4xl">
              {storyBlock?.title ?? "A store built around understanding"}
            </h2>
            <p className="text-bean-500 mt-4 text-sm leading-relaxed">
              We are roasters, teachers, and occasionally over-caffeinated software people. This
              project is all three at once.
            </p>
          </div>

          <div className="text-bean-600 space-y-5 text-[0.98rem] leading-[1.85] text-pretty">
            {storyBlock ? (
              storyBlock.body
                .split("\n\n")
                .map((paragraph) => <p key={paragraph.slice(0, 32)}>{paragraph}</p>)
            ) : (
              <p>We built the coffee store we wanted to shop at.</p>
            )}
            <div className="flex flex-wrap gap-3 pt-2">
              <span className="bg-cream-100 text-bean-600 rounded-full px-3 py-1 text-xs font-medium">
                Small-batch roasting
              </span>
              <span className="bg-cream-100 text-bean-600 rounded-full px-3 py-1 text-xs font-medium">
                Transparent origins
              </span>
              <span className="bg-cream-100 text-bean-600 rounded-full px-3 py-1 text-xs font-medium">
                Plain-language education
              </span>
            </div>
          </div>
        </div>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((value) => (
            <div
              key={value.title}
              className="border-bean-900/8 shadow-card rounded-3xl border bg-white/55 p-5"
            >
              <span className="bg-cream-100 text-copper-600 flex size-10 items-center justify-center rounded-full">
                <value.icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base">{value.title}</h3>
              <p className="text-bean-500 mt-1.5 text-xs leading-relaxed">{value.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-bean-900/8 bg-cream-100/60 border-y">
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1fr] lg:px-8 lg:py-20">
          <div>
            <p className="eyebrow">How we work</p>
            <h2 className="mt-3 text-3xl leading-[1.08] text-balance sm:text-4xl">
              Small batches, short shelf times, no theatre.
            </h2>
            <p className="text-bean-500 mt-4 max-w-lg text-sm leading-relaxed text-pretty">
              We roast what we can sell fresh. Orders are packed within two business days. The
              coffee arrives with the origin, roast date, and brewing baselines printed on the bag —
              because you should not need an account to know what you are drinking.
            </p>
            <div className="mt-7 space-y-4">
              {[
                {
                  icon: Coffee,
                  title: "Roasted to order",
                  text: "Green coffee keeps. Roasted coffee does not. We roast in small lots against real orders.",
                },
                {
                  icon: Package,
                  title: "Packed with the details",
                  text: "Origin, species, roast level, and the grind you chose — all on the label.",
                },
                {
                  icon: Truck,
                  title: "Flat, honest shipping",
                  text: "$5 flat, free over $60. No membership, no surprise handling fees at checkout.",
                },
              ].map((item) => (
                <div key={item.title} className="flex gap-3.5">
                  <span className="bg-cream-50 text-copper-600 mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full">
                    <item.icon className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-bean-900 text-sm font-semibold">{item.title}</p>
                    <p className="text-bean-500 mt-0.5 text-xs leading-relaxed">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="border-bean-900/8 shadow-card rounded-[2rem] border bg-white/60 p-7 sm:p-9">
            <p className="text-copper-600 flex items-center gap-2 text-[0.62rem] font-bold tracking-[0.2em] uppercase">
              <Sparkles className="size-3.5" aria-hidden="true" />
              The platform
            </p>
            <h3 className="mt-3 text-2xl">Built to teach while it sells.</h3>
            <ul className="text-bean-500 mt-5 space-y-3.5 text-sm leading-relaxed">
              {[
                ["Coffee Hub", "Six origins compared by acidity, body, and flavor notes."],
                [
                  "Brew Wizard",
                  "Three questions, twenty-four hand-written rules, one concrete bag.",
                ],
                [
                  "Flavor Wheel",
                  "Thirty-three notes, each connected to the coffees that carry it.",
                ],
                [
                  "Coffee profiles",
                  "Your grind, roast, and brewer — remembered for one-click reorders.",
                ],
              ].map(([term, text]) => (
                <li key={term} className="flex gap-3">
                  <span className="bg-copper-500 mt-1.5 size-1.5 shrink-0 rounded-full" />
                  <p>
                    <span className="text-bean-800 font-semibold">{term}. </span>
                    {text}
                  </p>
                </li>
              ))}
            </ul>
            <Link
              href="/learn"
              className="text-copper-700 mt-6 inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
            >
              Read the plain-language guide
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section id="shipping-and-returns" className="scroll-mt-28">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
            <div>
              <p className="eyebrow">The practical part</p>
              <h2 className="mt-3 text-3xl sm:text-4xl">Shipping & returns</h2>
              <p className="text-bean-500 mt-3 text-sm leading-relaxed">
                Coffee is a fresh food. Our policy is built around that fact, not around fine print.
              </p>
            </div>
            <div className="border-bean-900/8 shadow-card rounded-3xl border bg-white/55 p-6 sm:p-8">
              <div className="text-bean-600 space-y-4 text-sm leading-[1.8]">
                {shippingBlock ? (
                  shippingBlock.body
                    .split("\n\n")
                    .map((paragraph) => <p key={paragraph.slice(0, 32)}>{paragraph}</p>)
                ) : (
                  <p>Flat $5 shipping, free over $60. Damaged bags are always made right.</p>
                )}
              </div>
              <dl className="border-bean-900/10 mt-6 grid gap-3 border-t pt-5 sm:grid-cols-3">
                {[
                  ["Shipping", "$5 flat · free over $60"],
                  ["Packed in", "1–2 business days"],
                  ["Currency", "USD"],
                ].map(([term, detail]) => (
                  <div key={term}>
                    <dt className="text-bean-400 text-[0.6rem] tracking-wider uppercase">{term}</dt>
                    <dd className="text-bean-800 mt-0.5 text-sm font-semibold">{detail}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      <section id="contact" className="border-bean-900/8 bg-cream-100/60 scroll-mt-28 border-t">
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1fr] lg:items-center lg:px-8 lg:py-20">
          <div>
            <p className="eyebrow">Say hello</p>
            <h2 className="mt-3 text-3xl leading-[1.08] text-balance sm:text-4xl">
              Questions about a bag, a brew, or a return?
            </h2>
            <p className="text-bean-500 mt-4 max-w-lg text-sm leading-relaxed">
              Write to us and a person will answer. We are a small team, which means we actually
              taste the coffee we are recommending.
            </p>
            <a href={`mailto:${SITE.email}`} className={buttonStyles({ className: "mt-6" })}>
              <Mail className="size-4" aria-hidden="true" />
              {SITE.email}
            </a>
          </div>

          <div className="border-bean-900/8 shadow-card rounded-3xl border bg-white/60 p-6 sm:p-8">
            <ul className="space-y-5 text-sm">
              <li className="flex gap-3.5">
                <span className="bg-cream-100 text-copper-600 flex size-10 shrink-0 items-center justify-center rounded-full">
                  <MapPin className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-bean-900 font-semibold">Roastery</p>
                  <p className="text-bean-500 mt-0.5">{SITE.address}</p>
                </div>
              </li>
              <li className="flex gap-3.5">
                <span className="bg-cream-100 text-copper-600 flex size-10 shrink-0 items-center justify-center rounded-full">
                  <Clock className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-bean-900 font-semibold">Hours</p>
                  <p className="text-bean-500 mt-0.5">{SITE.hours}</p>
                  <p className="text-bean-400 mt-0.5 text-xs">Weekend pickup by arrangement.</p>
                </div>
              </li>
              <li className="flex gap-3.5">
                <span className="bg-cream-100 text-copper-600 flex size-10 shrink-0 items-center justify-center rounded-full">
                  <Mail className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-bean-900 font-semibold">Email</p>
                  <a
                    href={`mailto:${SITE.email}`}
                    className="text-bean-500 hover:text-copper-700 mt-0.5 block"
                  >
                    {SITE.email}
                  </a>
                </div>
              </li>
            </ul>
            <p className="border-bean-900/10 text-bean-400 mt-6 border-t pt-4 text-[0.68rem] leading-relaxed">
              Coffee Hub is a course project. Orders and payments run against a sandbox gateway; no
              real charge is ever made.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
