import Link from "next/link";
import { Eye, Package, Pencil, Plus, Search, Star } from "lucide-react";

import { AdminDeleteButton } from "@/components/admin/delete-button";
import { AdminBanner, AdminPageHeader, AdminPagination, AdminPanel } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Select } from "@/components/ui/field";
import { deleteProductAction, toggleProductFlagAction } from "@/actions/admin-catalog";
import { listAdminProducts, parseAdminPage, parseAdminSearch, parseAdminStatus } from "@/lib/admin";
import { ROAST_META } from "@/lib/constants";
import { formatMoney, pluralize } from "@/lib/format";

export const metadata = { title: "Products" };

const STATUS_OPTIONS = ["available", "unavailable", "featured"] as const;

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const q = parseAdminSearch(params.q);
  const status = parseAdminStatus(params.status, STATUS_OPTIONS);
  const page = parseAdminPage(params.page);
  const { products, total, pages } = await listAdminProducts({ q, status, page });

  const returnTo = `/admin/products${q || status || page > 1 ? `?${new URLSearchParams({ ...(q ? { q } : {}), ...(status ? { status } : {}), ...(page > 1 ? { page: String(page) } : {}) }).toString()}` : ""}`;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Catalog"
        title="Products"
        description={`${total} ${pluralize(total, "coffee")} in the catalog. Manage price, roast, availability, and the tasting notes that power the Flavor Wheel.`}
        actions={
          <Link href="/admin/products/new" className={buttonStyles({ size: "sm" })}>
            <Plus className="size-4" aria-hidden="true" />
            New coffee
          </Link>
        }
      />

      {params.deleted === "1" ? (
        <AdminBanner tone="success">Product deleted from the catalog.</AdminBanner>
      ) : null}
      {params.updated === "1" ? <AdminBanner tone="success">Product updated.</AdminBanner> : null}
      {params.error === "referenced" ? (
        <AdminBanner tone="danger">
          That product is referenced by existing orders, carts, profiles, or wizard rules. Mark it
          unavailable instead of deleting it.
        </AdminBanner>
      ) : null}
      {params.error === "missing" ? (
        <AdminBanner tone="danger">That product no longer exists.</AdminBanner>
      ) : null}

      <AdminPanel>
        <form
          action="/admin/products"
          method="get"
          className="border-bean-900/8 flex flex-wrap items-end gap-3 border-b px-5 py-4"
        >
          <div className="relative min-w-48 flex-1">
            <Search
              className="text-bean-300 pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
              aria-hidden="true"
            />
            <Input
              name="q"
              defaultValue={q}
              placeholder="Search name, slug, origin…"
              aria-label="Search products"
              className="pl-9"
            />
          </div>
          <Select
            name="status"
            defaultValue={status}
            aria-label="Filter by status"
            className="w-full sm:w-44"
          >
            <option value="">All statuses</option>
            <option value="available">Available</option>
            <option value="unavailable">Unavailable</option>
            <option value="featured">Featured</option>
          </Select>
          <button type="submit" className={buttonStyles({ size: "md" })}>
            Filter
          </button>
          {q || status ? (
            <Link href="/admin/products" className={buttonStyles({ variant: "ghost", size: "md" })}>
              Reset
            </Link>
          ) : null}
        </form>

        {products.length === 0 ? (
          <EmptyState
            className="m-5 border-0 bg-transparent"
            icon={<Package className="size-6" aria-hidden="true" />}
            title="No products match"
            description="Try another search or status filter. You can also add a new coffee to the catalog."
            action={
              <Link href="/admin/products/new" className={buttonStyles()}>
                Add a coffee
              </Link>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[52rem] text-left text-sm">
              <thead>
                <tr className="border-bean-900/8 text-bean-400 border-b text-[0.6rem] tracking-wider uppercase">
                  <th scope="col" className="px-5 py-3 font-semibold">
                    Coffee
                  </th>
                  <th scope="col" className="px-5 py-3 font-semibold">
                    Origin
                  </th>
                  <th scope="col" className="px-5 py-3 font-semibold">
                    Roast
                  </th>
                  <th scope="col" className="px-5 py-3 text-right font-semibold">
                    Price
                  </th>
                  <th scope="col" className="px-5 py-3 font-semibold">
                    Status
                  </th>
                  <th scope="col" className="px-5 py-3 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr
                    key={product.id}
                    className="border-bean-900/8 hover:bg-cream-50/60 border-b last:border-0"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/admin/products/${product.id}/edit`}
                          className="text-bean-900 hover:text-copper-700 font-semibold"
                        >
                          {product.name}
                        </Link>
                        {product.isFeatured ? (
                          <Star
                            className="fill-gold-500 text-gold-500 size-3"
                            aria-label="Featured"
                          />
                        ) : null}
                      </div>
                      <p className="text-bean-400 text-[0.62rem]">
                        /{product.slug} · {product._count.orderItems} sold ·{" "}
                        {product._count.flavorNotes} notes
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-bean-600 inline-flex items-center gap-1.5">
                        <span
                          className="size-1.5 rounded-full"
                          style={{ backgroundColor: product.origin.accent }}
                          aria-hidden="true"
                        />
                        {product.origin.country}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge
                        tone={
                          product.roastLevel === "LIGHT"
                            ? "gold"
                            : product.roastLevel === "DARK"
                              ? "dark"
                              : "copper"
                        }
                      >
                        {ROAST_META[product.roastLevel].label}
                      </Badge>
                    </td>
                    <td className="text-bean-900 px-5 py-3.5 text-right font-semibold tabular-nums">
                      {formatMoney(product.pricePer250gCents)}
                    </td>
                    <td className="px-5 py-3.5">
                      <form action={toggleProductFlagAction} className="inline-flex">
                        <input type="hidden" name="productId" value={product.id} />
                        <input type="hidden" name="intent" value="available" />
                        <input type="hidden" name="returnTo" value={returnTo} />
                        <button type="submit" title="Toggle availability">
                          <Badge tone={product.isAvailable ? "sage" : "danger"}>
                            {product.isAvailable ? "Available" : "Unavailable"}
                          </Badge>
                        </button>
                      </form>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          href={`/products/${product.slug}`}
                          className="text-bean-400 hover:bg-cream-100 hover:text-bean-800 flex size-8 items-center justify-center rounded-full transition-colors"
                          aria-label={`View ${product.name} in store`}
                        >
                          <Eye className="size-3.5" aria-hidden="true" />
                        </Link>
                        <Link
                          href={`/admin/products/${product.id}/edit`}
                          className="text-bean-400 hover:bg-cream-100 hover:text-bean-800 flex size-8 items-center justify-center rounded-full transition-colors"
                          aria-label={`Edit ${product.name}`}
                        >
                          <Pencil className="size-3.5" aria-hidden="true" />
                        </Link>
                        <AdminDeleteButton
                          action={deleteProductAction}
                          idName="productId"
                          idValue={product.id}
                          returnTo={returnTo}
                          confirmMessage={`Delete ${product.name}? Products with order history cannot be deleted.`}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <AdminPagination
          basePath="/admin/products"
          page={page}
          pages={pages}
          params={{ q, status }}
        />
      </AdminPanel>
    </div>
  );
}
