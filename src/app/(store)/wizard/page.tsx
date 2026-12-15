import type { Metadata } from "next";
import { Clock, Compass, Sparkles } from "lucide-react";

import { WizardExperience } from "@/components/store/wizard-experience";
import { getWizardData } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "The Brew Wizard",
  description:
    "Answer three questions about your brewing tool, drink style, and flavor preference. Get a rule-based coffee recommendation with the exact origin, roast, and grind.",
};

export default async function WizardPage() {
  const { brewMethods, rules, products } = await getWizardData();

  return (
    <>
      <section className="bg-bean-950 text-cream-100 relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            background:
              "radial-gradient(ellipse 50% 60% at 90% 0%, rgb(189 87 41 / 0.32), transparent 70%), radial-gradient(ellipse 45% 55% at 5% 100%, rgb(193 154 63 / 0.12), transparent 70%)",
          }}
        />
        <div className="relative mx-auto w-full max-w-7xl px-4 pt-14 pb-12 sm:px-6 lg:px-8 lg:pt-20 lg:pb-16">
          <p className="border-cream-50/15 bg-cream-50/5 text-cream-200 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[0.68rem] font-semibold tracking-[0.2em] uppercase">
            <Sparkles className="text-copper-300 size-3.5" aria-hidden="true" />
            The Brew Wizard
          </p>
          <h1 className="text-cream-50 mt-5 max-w-3xl text-5xl leading-[0.98] tracking-[-0.02em] text-balance sm:text-6xl">
            Three questions.
            <br />
            <em className="text-copper-300 font-light italic">One coffee that fits.</em>
          </h1>
          <p className="text-cream-200/80 mt-5 max-w-xl text-[1.02rem] leading-relaxed text-pretty">
            No account needed, no machine learning, no vague quiz. Tell us how you brew, how you
            drink, and what you enjoy — we map it to a specific origin, roast, and grind.
          </p>

          <dl className="text-cream-200/70 mt-8 flex flex-wrap gap-x-8 gap-y-3 text-xs">
            <div className="flex items-center gap-2">
              <Clock className="text-copper-300 size-3.5" aria-hidden="true" />
              <dt className="sr-only">Time</dt>
              <dd>Under a minute</dd>
            </div>
            <div className="flex items-center gap-2">
              <Compass className="text-copper-300 size-3.5" aria-hidden="true" />
              <dt className="sr-only">Rules</dt>
              <dd>24 hand-written rules</dd>
            </div>
            <div className="flex items-center gap-2">
              <Sparkles className="text-copper-300 size-3.5" aria-hidden="true" />
              <dt className="sr-only">Result</dt>
              <dd>Answered instantly, explained clearly</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <WizardExperience brewMethods={brewMethods} rules={rules} products={products} />
      </section>
    </>
  );
}
