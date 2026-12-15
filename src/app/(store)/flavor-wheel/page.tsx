import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Palette } from "lucide-react";

import { FlavorWheelExplorer } from "@/components/store/flavor-wheel-explorer";
import { getFlavorWheel, toProductCard } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "The Flavor Wheel",
  description:
    "Explore coffee flavor families and notes interactively, then see every coffee on the shelf that carries them.",
};

export default async function FlavorWheelPage() {
  const wheel = await getFlavorWheel();

  const categories = wheel.map((category) => ({
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description,
    color: category.color,
    notes: category.notes.map((note) => ({
      id: note.id,
      name: note.name,
      slug: note.slug,
      description: note.description,
      products: note.products.map(({ product }) => toProductCard(product)),
    })),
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
            <Palette className="size-3.5" aria-hidden="true" />A shared vocabulary
          </p>
          <h1 className="mt-3 text-4xl leading-[1.05] text-balance sm:text-5xl">
            The Flavor Wheel
          </h1>
          <p className="text-bean-500 mt-3 max-w-xl text-[0.98rem] leading-relaxed text-pretty">
            Start with a broad family, then narrow to the exact note. Every note is connected to the
            coffees that carry it, so the vocabulary leads somewhere useful.
          </p>
        </div>
        <p className="text-bean-400 max-w-xs text-xs leading-relaxed text-pretty">
          Tip: let the cup cool for a few minutes. Warmth hides aromatics — cooling reveals the
          fruit, flowers, and sweetness underneath.
        </p>
      </div>

      <div className="mt-8">
        <FlavorWheelExplorer categories={categories} />
      </div>

      <div className="border-bean-900/8 bg-cream-100/60 mt-10 grid gap-4 rounded-3xl border p-6 sm:grid-cols-3">
        {[
          {
            step: "1",
            title: "Start broad",
            text: "Choose the family that sounds closest to what you taste: fruity, sweet, cocoa, spice.",
          },
          {
            step: "2",
            title: "Get specific",
            text: "Open a note you recognise. The count tells you how many coffees carry that note.",
          },
          {
            step: "3",
            title: "Taste the match",
            text: "Open a coffee, read its origin story, and add the bag with the grind you actually use.",
          },
        ].map((item) => (
          <div key={item.step}>
            <span className="bg-bean-950 text-cream-50 flex size-7 items-center justify-center rounded-full text-[0.65rem] font-bold">
              {item.step}
            </span>
            <p className="text-bean-900 mt-3 text-sm font-semibold">{item.title}</p>
            <p className="text-bean-500 mt-1 text-xs leading-relaxed">{item.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
