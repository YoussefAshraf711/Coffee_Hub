import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { deleteFlavorCategoryAction, updateFlavorCategoryAction } from "@/actions/admin-catalog";
import { AdminDeleteButton } from "@/components/admin/delete-button";
import { FlavorCategoryForm } from "@/components/admin/flavor-forms";
import { AdminBanner } from "@/components/admin/ui";
import { getAdminFlavorCategory } from "@/lib/admin";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const metadata: Metadata = { title: "Edit flavor family" };

export default async function EditFlavorCategoryPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const query = await searchParams;
  const categoryId = Number(id);
  if (!Number.isInteger(categoryId) || categoryId <= 0) notFound();

  const category = await getAdminFlavorCategory(categoryId);
  if (!category) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        href="/admin/flavor"
        className="text-bean-500 hover:text-bean-900 inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Flavor wheel
      </Link>

      {query.created === "1" ? (
        <AdminBanner tone="success">Flavor family created.</AdminBanner>
      ) : null}
      {query.saved === "1" ? <AdminBanner tone="success">Changes saved.</AdminBanner> : null}

      <div>
        <p className="text-copper-600 text-[0.62rem] font-bold tracking-[0.2em] uppercase">
          {category._count.notes} notes
        </p>
        <h1 className="mt-1.5 text-3xl">{category.name}</h1>
      </div>

      <div className="border-bean-900/8 shadow-card rounded-3xl border bg-white/60 p-5 sm:p-7">
        <FlavorCategoryForm
          action={updateFlavorCategoryAction}
          categoryId={category.id}
          submitLabel="Save changes"
          defaults={{
            name: category.name,
            slug: category.slug,
            description: category.description,
            color: category.color,
            sortOrder: category.sortOrder,
          }}
        />
      </div>

      <div className="border-bean-900/8 bg-cream-100/60 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-4">
        <div>
          <p className="text-bean-800 text-sm font-semibold">Delete this family</p>
          <p className="text-bean-400 text-xs">
            Also deletes its {category._count.notes} notes and removes them from coffees and
            origins.
          </p>
        </div>
        <AdminDeleteButton
          action={deleteFlavorCategoryAction}
          idName="categoryId"
          idValue={category.id}
          label="Delete family"
          confirmMessage={`Delete ${category.name} and all of its notes?`}
        />
      </div>
    </div>
  );
}
