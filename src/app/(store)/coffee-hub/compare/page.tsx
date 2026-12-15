import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Compass, Scale } from "lucide-react";

import { OriginCompare } from "@/components/store/origin-compare";
import { getOriginsForCompare } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Compare coffee origins",
  description:
    "Compare coffee origins side by side: acidity, body, flavor notes, best brewing methods, and the coffees we currently stock from each place.",
};

export default async function CompareOriginsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const raw = typeof query.origins === "string" ? query.origins : "";
  const initialSlugs = raw
    .split(",")
    .map((slug) => slug.trim())
    .filter(Boolean);

  const origins = await getOriginsForCompare();
  const mapped = origins.map((origin) => ({
    slug: origin.slug,
    country: origin.country,
    region: origin.region,
    summary: origin.summary,
    acidity: origin.acidity,
    body: origin.body,
    accent: origin.accent,
    flavorNotes: origin.flavorNotes.map(({ flavorNote }) => ({
      name: flavorNote.name,
      color: flavorNote.category.color,
    })),
    products: origin.products,
  }));

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Link
        href="/coffee-hub"
        className="text-bean-500 hover:text-bean-900 inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Coffee Hub
      </Link>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-copper-600 flex items-center gap-2 text-[0.7rem] font-semibold tracking-[0.22em] uppercase">
            <Scale className="size-3.5" aria-hidden="true" />
            Side by side
          </p>
          <h1 className="mt-3 text-4xl leading-[1.05] text-balance sm:text-5xl">
            Compare origins without the guesswork.
          </h1>
          <p className="text-bean-500 mt-3 max-w-xl text-[0.98rem] leading-relaxed text-pretty">
            Acidity and body are not good or bad — they are directions. Put two places next to each
            other and the choice becomes much easier.
          </p>
        </div>
        <div className="bg-cream-100 text-bean-500 flex items-center gap-2 rounded-full px-4 py-2 text-xs">
          <Compass className="text-copper-600 size-3.5" aria-hidden="true" />
          {origins.length} origins in the encyclopedia
        </div>
      </div>

      <div className="mt-8">
        <OriginCompare origins={mapped} initialSlugs={initialSlugs} />
      </div>
    </section>
  );
}
