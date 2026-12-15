import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { deleteFlavorNoteAction, updateFlavorNoteAction } from "@/actions/admin-catalog";
import { AdminDeleteButton } from "@/components/admin/delete-button";
import { FlavorNoteForm } from "@/components/admin/flavor-forms";
import { AdminBanner } from "@/components/admin/ui";
import { getAdminFlavorNote } from "@/lib/admin";
import { db } from "@/lib/db";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const metadata: Metadata = { title: "Edit flavor note" };

export default async function EditFlavorNotePage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const query = await searchParams;
  const noteId = Number(id);
  if (!Number.isInteger(noteId) || noteId <= 0) notFound();

  const [note, categories] = await Promise.all([
    getAdminFlavorNote(noteId),
    db.flavorCategory.findMany({
      select: { id: true, name: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
  ]);
  if (!note) notFound();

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
        <AdminBanner tone="success">Flavor note created.</AdminBanner>
      ) : null}
      {query.saved === "1" ? <AdminBanner tone="success">Changes saved.</AdminBanner> : null}

      <div>
        <p className="text-copper-600 text-[0.62rem] font-bold tracking-[0.2em] uppercase">
          Flavor note
        </p>
        <h1 className="mt-1.5 text-3xl">{note.name}</h1>
      </div>

      <div className="border-bean-900/8 shadow-card rounded-3xl border bg-white/60 p-5 sm:p-7">
        <FlavorNoteForm
          action={updateFlavorNoteAction}
          categories={categories}
          noteId={note.id}
          submitLabel="Save changes"
          defaults={{
            name: note.name,
            slug: note.slug,
            description: note.description ?? "",
            categoryId: note.categoryId,
            sortOrder: note.sortOrder,
          }}
        />
      </div>

      <div className="border-bean-900/8 bg-cream-100/60 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-4">
        <div>
          <p className="text-bean-800 text-sm font-semibold">Delete this note</p>
          <p className="text-bean-400 text-xs">
            Coffees and origins using this note will lose the link immediately.
          </p>
        </div>
        <AdminDeleteButton
          action={deleteFlavorNoteAction}
          idName="noteId"
          idValue={note.id}
          label="Delete note"
          confirmMessage={`Delete ${note.name}? This cannot be undone.`}
        />
      </div>
    </div>
  );
}
