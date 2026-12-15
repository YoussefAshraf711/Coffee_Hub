import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { createFlavorCategoryAction } from "@/actions/admin-catalog";
import { FlavorCategoryForm } from "@/components/admin/flavor-forms";

export const metadata: Metadata = { title: "New flavor family" };

export default function NewFlavorCategoryPage() {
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
        <h1 className="mt-1.5 text-3xl">New flavor family</h1>
        <p className="text-bean-500 mt-2 text-sm leading-relaxed">
          Families are the broad wedges of the wheel. Keep the description short and sensory.
        </p>
      </div>
      <div className="border-bean-900/8 shadow-card rounded-3xl border bg-white/60 p-5 sm:p-7">
        <FlavorCategoryForm action={createFlavorCategoryAction} submitLabel="Create family" />
      </div>
    </div>
  );
}
