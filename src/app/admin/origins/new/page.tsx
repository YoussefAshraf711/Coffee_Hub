import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { createOriginAction } from "@/actions/admin-catalog";
import { OriginForm } from "@/components/admin/origin-form";
import { getAdminCatalogOptions } from "@/lib/admin";

export const metadata: Metadata = { title: "New origin" };

export default async function NewOriginPage() {
  const { categories } = await getAdminCatalogOptions();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        href="/admin/origins"
        className="text-bean-500 hover:text-bean-900 inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Origins
      </Link>
      <div>
        <p className="text-copper-600 text-[0.62rem] font-bold tracking-[0.2em] uppercase">
          Coffee Hub
        </p>
        <h1 className="mt-1.5 text-3xl">New origin</h1>
        <p className="text-bean-500 mt-2 max-w-2xl text-sm leading-relaxed">
          Origins drive the comparison table, the flavor wheel links, and the story section on every
          product page. Write for a curious beginner.
        </p>
      </div>
      <div className="border-bean-900/8 shadow-card rounded-3xl border bg-white/60 p-5 sm:p-7">
        <OriginForm
          action={createOriginAction}
          categories={categories}
          submitLabel="Create origin"
        />
      </div>
    </div>
  );
}
