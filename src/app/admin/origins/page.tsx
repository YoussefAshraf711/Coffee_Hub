import Link from "next/link";
import { Compass, Pencil, Plus } from "lucide-react";

import { deleteOriginAction } from "@/actions/admin-catalog";
import { AdminDeleteButton } from "@/components/admin/delete-button";
import { AdminBanner, AdminPageHeader, AdminPanel } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { db } from "@/lib/db";
import { formatNumber } from "@/lib/format";

export const metadata = { title: "Origins" };

export default async function AdminOriginsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const origins = await db.origin.findMany({
    include: {
      _count: { select: { products: true, wizardRules: true, flavorNotes: true } },
    },
    orderBy: [{ sortOrder: "asc" }, { country: "asc" }],
  });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Coffee Hub"
        title="Origins"
        description="The encyclopedia's places. Each origin powers its product page, comparison column, and wizard answers."
        actions={
          <Link href="/admin/origins/new" className={buttonStyles({ size: "sm" })}>
            <Plus className="size-4" aria-hidden="true" />
            New origin
          </Link>
        }
      />

      {query.deleted === "1" ? <AdminBanner tone="success">Origin deleted.</AdminBanner> : null}
      {query.error === "referenced" ? (
        <AdminBanner tone="danger">
          This origin still has products or wizard rules. Reassign them before deleting it.
        </AdminBanner>
      ) : null}

      <AdminPanel>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[46rem] text-left text-sm">
            <thead>
              <tr className="border-bean-900/8 text-bean-400 border-b text-[0.6rem] tracking-wider uppercase">
                <th scope="col" className="px-5 py-3 font-semibold">
                  Origin
                </th>
                <th scope="col" className="px-5 py-3 font-semibold">
                  Character
                </th>
                <th scope="col" className="px-5 py-3 text-center font-semibold">
                  Coffees
                </th>
                <th scope="col" className="px-5 py-3 text-center font-semibold">
                  Notes
                </th>
                <th scope="col" className="px-5 py-3 text-right font-semibold">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {origins.map((origin) => (
                <tr
                  key={origin.id}
                  className="border-bean-900/8 hover:bg-cream-50/60 border-b last:border-0"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="size-2.5 rounded-full"
                        style={{ backgroundColor: origin.accent }}
                        aria-hidden="true"
                      />
                      <div>
                        <Link
                          href={`/admin/origins/${origin.id}/edit`}
                          className="text-bean-900 hover:text-copper-700 font-semibold"
                        >
                          {origin.country}
                        </Link>
                        <p className="text-bean-400 text-[0.62rem]">
                          {origin.region ?? "Single origin"} · /{origin.slug}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="max-w-sm px-5 py-4">
                    <p className="text-bean-500 line-clamp-2 text-xs leading-relaxed">
                      {origin.summary}
                    </p>
                    <div className="text-bean-400 mt-1.5 flex gap-2 text-[0.6rem]">
                      <span>Acidity {origin.acidity}/5</span>
                      <span>Body {origin.body}/5</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-center">
                    <Badge tone={origin._count.products > 0 ? "neutral" : "outline"}>
                      {formatNumber(origin._count.products)}
                    </Badge>
                  </td>
                  <td className="px-5 py-4 text-center">
                    <Badge tone="outline">{origin._count.flavorNotes}</Badge>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/coffee-hub/origins/${origin.slug}`}
                        target="_blank"
                        className="text-bean-400 hover:bg-cream-100 hover:text-bean-800 flex size-8 items-center justify-center rounded-full transition-colors"
                        aria-label={`View ${origin.country} page`}
                      >
                        <Compass className="size-3.5" aria-hidden="true" />
                      </Link>
                      <Link
                        href={`/admin/origins/${origin.id}/edit`}
                        className="text-bean-400 hover:bg-cream-100 hover:text-bean-800 flex size-8 items-center justify-center rounded-full transition-colors"
                        aria-label={`Edit ${origin.country}`}
                      >
                        <Pencil className="size-3.5" aria-hidden="true" />
                      </Link>
                      <AdminDeleteButton
                        action={deleteOriginAction}
                        idName="originId"
                        idValue={origin.id}
                        confirmMessage={`Delete ${origin.country}? Origins with products or wizard rules cannot be deleted.`}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AdminPanel>
    </div>
  );
}
