import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { createFlavorNoteAction } from "@/actions/admin-catalog";
import { FlavorNoteForm } from "@/components/admin/flavor-forms";
import { db } from "@/lib/db";

type PageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export const metadata: Metadata = { title: "New flavor note" };

export default async function NewFlavorNotePage({ searchParams }: PageProps) {
  const query = await searchParams;
  const categories = await db.flavorCategory.findMany({
    select: { id: true, name: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
  const selected = Number(query.category);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        href="/admin/flavor"
        className="text-bean-500 hover:text-bean-900 inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Flavor wheel
      </Link>
      <div>
        <p className="text-copper-600 text-[0.62rem] font-bold tracking-[0.2em] uppercase">
          Coffee Hub
        </p>
        <h1 className="mt-1.5 text-3xl">New flavor note</h1>
        <p className="text-bean-500 mt-2 text-sm leading-relaxed">
          Notes are specific and tasteable: jasmine, dark chocolate, bergamot. They appear on
          coffees, origins, and the interactive wheel.
        </p>
      </div>
      <div className="border-bean-900/8 shadow-card rounded-3xl border bg-white/60 p-5 sm:p-7">
        <FlavorNoteForm
          action={createFlavorNoteAction}
          categories={categories}
          defaults={
            Number.isInteger(selected) && selected > 0
              ? {
                  name: "",
                  slug: "",
                  description: "",
                  categoryId: selected,
                  sortOrder: 0,
                }
              : undefined
          }
          submitLabel="Create note"
        />
      </div>
    </div>
  );
}
