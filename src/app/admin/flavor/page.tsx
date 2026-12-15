import Link from "next/link";
import { Palette, Pencil, Plus, Sparkles } from "lucide-react";

import { deleteFlavorCategoryAction, deleteFlavorNoteAction } from "@/actions/admin-catalog";
import { AdminDeleteButton } from "@/components/admin/delete-button";
import { AdminBanner, AdminPageHeader, AdminPanel } from "@/components/admin/ui";
import { buttonStyles } from "@/components/ui/button";
import { db } from "@/lib/db";

export const metadata = { title: "Flavor wheel" };

export default async function AdminFlavorPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const categories = await db.flavorCategory.findMany({
    include: {
      notes: {
        include: { _count: { select: { products: true, origins: true } } },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      },
    },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  const noteCount = categories.reduce((sum, category) => sum + category.notes.length, 0);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Coffee Hub"
        title="Flavor wheel"
        description={`${categories.length} families and ${noteCount} notes. Notes connect coffees, origins, and the interactive wheel — edit sparingly.`}
        actions={
          <>
            <Link
              href="/admin/flavor/notes/new"
              className={buttonStyles({ variant: "outline", size: "sm" })}
            >
              <Sparkles className="size-3.5" aria-hidden="true" />
              New note
            </Link>
            <Link href="/admin/flavor/categories/new" className={buttonStyles({ size: "sm" })}>
              <Plus className="size-4" aria-hidden="true" />
              New family
            </Link>
          </>
        }
      />

      {query.deleted === "1" ? (
        <AdminBanner tone="success">
          Flavor record deleted. Linked coffees and origins were updated.
        </AdminBanner>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        {categories.map((category) => (
          <AdminPanel key={category.id}>
            <div className="border-bean-900/8 flex items-start justify-between gap-3 border-b px-5 py-4">
              <div className="flex items-start gap-3">
                <span
                  className="text-cream-50 mt-1 flex size-9 items-center justify-center rounded-full"
                  style={{ backgroundColor: category.color }}
                >
                  <Palette className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-bean-950 text-base font-semibold">{category.name}</h2>
                  <p className="text-bean-400 mt-0.5 max-w-xs text-xs leading-relaxed">
                    {category.description}
                  </p>
                  <p className="text-bean-300 mt-1 text-[0.6rem] tracking-wider uppercase">
                    /{category.slug} · order {category.sortOrder}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-0.5">
                <Link
                  href={`/admin/flavor/categories/${category.id}/edit`}
                  className="text-bean-400 hover:bg-cream-100 hover:text-bean-800 flex size-8 items-center justify-center rounded-full transition-colors"
                  aria-label={`Edit ${category.name}`}
                >
                  <Pencil className="size-3.5" aria-hidden="true" />
                </Link>
                <AdminDeleteButton
                  action={deleteFlavorCategoryAction}
                  idName="categoryId"
                  idValue={category.id}
                  confirmMessage={`Delete the ${category.name} family and all ${category.notes.length} notes? Coffees and origins will lose these links.`}
                />
              </div>
            </div>

            <ul className="divide-bean-900/8 divide-y">
              {category.notes.length === 0 ? (
                <li className="text-bean-400 px-5 py-6 text-center text-xs">
                  No notes in this family yet.
                </li>
              ) : (
                category.notes.map((note) => (
                  <li key={note.id} className="flex items-center gap-3 px-5 py-2.5">
                    <span
                      className="size-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: category.color }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/admin/flavor/notes/${note.id}/edit`}
                        className="text-bean-700 hover:text-copper-700 text-sm font-medium"
                      >
                        {note.name}
                      </Link>
                      <p className="text-bean-400 truncate text-[0.6rem]">
                        {note._count.products} coffees · {note._count.origins} origins
                      </p>
                    </div>
                    <Link
                      href={`/admin/flavor/notes/${note.id}/edit`}
                      className="text-bean-300 hover:bg-cream-100 hover:text-bean-700 flex size-7 items-center justify-center rounded-full transition-colors"
                      aria-label={`Edit ${note.name}`}
                    >
                      <Pencil className="size-3" aria-hidden="true" />
                    </Link>
                    <AdminDeleteButton
                      action={deleteFlavorNoteAction}
                      idName="noteId"
                      idValue={note.id}
                      label="Delete"
                      confirmMessage={`Delete ${note.name}? Coffees and origins will lose this note.`}
                    />
                  </li>
                ))
              )}
            </ul>
          </AdminPanel>
        ))}
      </div>
    </div>
  );
}
