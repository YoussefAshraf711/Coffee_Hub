import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { deleteBrewMethodAction, updateBrewMethodAction } from "@/actions/admin-catalog";
import { AdminDeleteButton } from "@/components/admin/delete-button";
import { BrewMethodForm } from "@/components/admin/brew-method-form";
import { AdminBanner } from "@/components/admin/ui";
import { getAdminBrewMethod } from "@/lib/admin";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const metadata: Metadata = { title: "Edit brewing method" };

export default async function EditBrewMethodPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const query = await searchParams;
  const methodId = Number(id);
  if (!Number.isInteger(methodId) || methodId <= 0) notFound();

  const method = await getAdminBrewMethod(methodId);
  if (!method) notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/admin/brewing"
        className="text-bean-500 hover:text-bean-900 inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Brewing methods
      </Link>

      {query.created === "1" ? (
        <AdminBanner tone="success">Brewing method created.</AdminBanner>
      ) : null}
      {query.saved === "1" ? <AdminBanner tone="success">Changes saved.</AdminBanner> : null}

      <div>
        <p className="text-copper-600 text-[0.62rem] font-bold tracking-[0.2em] uppercase">
          {method._count.profiles} profiles · {method._count.wizardRules} rules
        </p>
        <h1 className="mt-1.5 text-3xl">{method.name}</h1>
      </div>

      <div className="border-bean-900/8 shadow-card rounded-3xl border bg-white/60 p-5 sm:p-7">
        <BrewMethodForm
          action={updateBrewMethodAction}
          methodId={method.id}
          submitLabel="Save changes"
          defaults={{
            name: method.name,
            slug: method.slug,
            description: method.description,
            waterTempC: method.waterTempC,
            ratio: method.ratio,
            extractionTime: method.extractionTime,
            sortOrder: method.sortOrder,
          }}
        />
      </div>

      <div className="border-bean-900/8 bg-cream-100/60 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-4">
        <div>
          <p className="text-bean-800 text-sm font-semibold">Delete this method</p>
          <p className="text-bean-400 text-xs">
            Blocked while {method._count.profiles} profiles or {method._count.wizardRules} wizard
            rules reference it.
          </p>
        </div>
        <AdminDeleteButton
          action={deleteBrewMethodAction}
          idName="methodId"
          idValue={method.id}
          label="Delete method"
          confirmMessage={`Delete ${method.name}? This cannot be undone.`}
        />
      </div>
    </div>
  );
}
