import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Compass } from "lucide-react";

import { deleteOriginAction, updateOriginAction } from "@/actions/admin-catalog";
import { AdminDeleteButton } from "@/components/admin/delete-button";
import { OriginForm } from "@/components/admin/origin-form";
import { AdminBanner, AdminPageHeader } from "@/components/admin/ui";
import { buttonStyles } from "@/components/ui/button";
import { getAdminCatalogOptions, getAdminOrigin } from "@/lib/admin";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const origin = await getAdminOrigin(Number(id));
  return { title: origin ? `Edit ${origin.country}` : "Origin not found" };
}

export default async function EditOriginPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const query = await searchParams;
  const originId = Number(id);
  if (!Number.isInteger(originId) || originId <= 0) notFound();

  const [origin, options] = await Promise.all([getAdminOrigin(originId), getAdminCatalogOptions()]);
  if (!origin) notFound();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        href="/admin/origins"
        className="text-bean-500 hover:text-bean-900 inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Origins
      </Link>

      {query.created === "1" ? <AdminBanner tone="success">Origin created.</AdminBanner> : null}
      {query.saved === "1" ? (
        <AdminBanner tone="success">Changes saved and storefront revalidated.</AdminBanner>
      ) : null}

      <AdminPageHeader
        eyebrow={`Coffee Hub · ${origin.slug}`}
        title={origin.country}
        description={origin.summary}
        actions={
          <Link
            href={`/coffee-hub/origins/${origin.slug}`}
            target="_blank"
            className={buttonStyles({ variant: "outline", size: "sm" })}
          >
            <Compass className="size-3.5" aria-hidden="true" />
            View origin page
          </Link>
        }
      />

      <div className="border-bean-900/8 shadow-card rounded-3xl border bg-white/60 p-5 sm:p-7">
        <OriginForm
          action={updateOriginAction}
          categories={options.categories}
          originId={origin.id}
          submitLabel="Save changes"
          defaults={{
            country: origin.country,
            slug: origin.slug,
            region: origin.region ?? "",
            summary: origin.summary,
            description: origin.description,
            heritage: origin.heritage ?? "",
            funFact: origin.funFact ?? "",
            acidity: origin.acidity,
            body: origin.body,
            accent: origin.accent,
            sortOrder: origin.sortOrder,
            flavorNoteIds: origin.flavorNotes.map((note) => note.flavorNoteId),
          }}
        />
      </div>

      <div className="border-bean-900/8 bg-cream-100/60 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-4">
        <div>
          <p className="text-bean-800 text-sm font-semibold">Delete this origin</p>
          <p className="text-bean-400 text-xs">
            Referenced by {origin._count.products} products and {origin._count.wizardRules} wizard
            rules.
          </p>
        </div>
        <AdminDeleteButton
          action={deleteOriginAction}
          idName="originId"
          idValue={origin.id}
          label="Delete origin"
          confirmMessage={`Delete ${origin.country}? This cannot be undone.`}
        />
      </div>
    </div>
  );
}
