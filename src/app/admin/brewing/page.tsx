import Link from "next/link";
import { Flame, Pencil, Plus } from "lucide-react";

import { deleteBrewMethodAction } from "@/actions/admin-catalog";
import { AdminDeleteButton } from "@/components/admin/delete-button";
import { AdminBanner, AdminPageHeader, AdminPanel } from "@/components/admin/ui";
import { buttonStyles } from "@/components/ui/button";
import { brewIcon } from "@/components/store/brew-method-card";
import { db } from "@/lib/db";

export const metadata = { title: "Brewing methods" };

export default async function AdminBrewingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const methods = await db.brewMethod.findMany({
    include: { _count: { select: { profiles: true, wizardRules: true } } },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Coffee Hub"
        title="Brewing methods"
        description="The tools behind the recipes. Temperature, ratio, and extraction time appear on the Learn page, product pages, and saved coffee profiles."
        actions={
          <Link href="/admin/brewing/new" className={buttonStyles({ size: "sm" })}>
            <Plus className="size-4" aria-hidden="true" />
            New method
          </Link>
        }
      />

      {query.deleted === "1" ? (
        <AdminBanner tone="success">Brewing method deleted.</AdminBanner>
      ) : null}
      {query.error === "referenced" ? (
        <AdminBanner tone="danger">
          This method is used by coffee profiles or wizard rules. Reassign those records first.
        </AdminBanner>
      ) : null}

      <AdminPanel>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[46rem] text-left text-sm">
            <thead>
              <tr className="border-bean-900/8 text-bean-400 border-b text-[0.6rem] tracking-wider uppercase">
                <th scope="col" className="px-5 py-3 font-semibold">
                  Method
                </th>
                <th scope="col" className="px-5 py-3 font-semibold">
                  Recipe baseline
                </th>
                <th scope="col" className="px-5 py-3 text-center font-semibold">
                  Profiles
                </th>
                <th scope="col" className="px-5 py-3 text-center font-semibold">
                  Rules
                </th>
                <th scope="col" className="px-5 py-3 text-right font-semibold">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {methods.map((method) => {
                const Icon = brewIcon(method.slug);
                return (
                  <tr
                    key={method.id}
                    className="border-bean-900/8 hover:bg-cream-50/60 border-b last:border-0"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="bg-cream-100 text-copper-600 flex size-9 items-center justify-center rounded-full">
                          <Icon className="size-4" aria-hidden="true" />
                        </span>
                        <div>
                          <Link
                            href={`/admin/brewing/${method.id}/edit`}
                            className="text-bean-900 hover:text-copper-700 font-semibold"
                          >
                            {method.name}
                          </Link>
                          <p className="text-bean-400 text-[0.62rem]">2026 /{method.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="text-bean-500 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                        <span>{method.waterTempC}°C</span>
                        <span>{method.ratio}</span>
                        <span>{method.extractionTime}</span>
                      </div>
                      <p className="text-bean-400 mt-1 line-clamp-1 max-w-sm text-[0.65rem]">
                        {method.description}
                      </p>
                    </td>
                    <td className="text-bean-500 px-5 py-4 text-center text-xs tabular-nums">
                      {method._count.profiles}
                    </td>
                    <td className="text-bean-500 px-5 py-4 text-center text-xs tabular-nums">
                      {method._count.wizardRules}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          href={`/admin/brewing/${method.id}/edit`}
                          className="text-bean-400 hover:bg-cream-100 hover:text-bean-800 flex size-8 items-center justify-center rounded-full transition-colors"
                          aria-label={`Edit ${method.name}`}
                        >
                          <Pencil className="size-3.5" aria-hidden="true" />
                        </Link>
                        <AdminDeleteButton
                          action={deleteBrewMethodAction}
                          idName="methodId"
                          idValue={method.id}
                          confirmMessage={`Delete ${method.name}? Methods in use cannot be deleted.`}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </AdminPanel>

      <p className="text-bean-400 flex items-center gap-2 text-xs">
        <Flame className="text-copper-600 size-3.5" aria-hidden="true" />
        Adding a method does not create wizard rules automatically — update the mapping after adding
        one.
      </p>
    </div>
  );
}
