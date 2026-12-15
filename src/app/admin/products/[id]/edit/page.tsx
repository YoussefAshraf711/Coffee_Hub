import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Eye, Star } from "lucide-react";

import { deleteProductAction, updateProductAction } from "@/actions/admin-catalog";
import { ProductForm } from "@/components/admin/product-form";
import { AdminDeleteButton } from "@/components/admin/delete-button";
import { AdminBanner, AdminPageHeader } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { getAdminCatalogOptions, getAdminProduct } from "@/lib/admin";
import { ROAST_META } from "@/lib/constants";
import { formatMoney } from "@/lib/format";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await getAdminProduct(Number(id));
  return { title: product ? `Edit ${product.name}` : "Product not found" };
}

export default async function EditProductPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const query = await searchParams;
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) notFound();

  const [product, options] = await Promise.all([
    getAdminProduct(productId),
    getAdminCatalogOptions(),
  ]);
  if (!product) notFound();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        href="/admin/products"
        className="text-bean-500 hover:text-bean-900 inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Products
      </Link>

      {query.created === "1" ? (
        <AdminBanner tone="success">
          Product created. It is live in the storefront
          {product.isAvailable ? "" : " as unavailable"}.
        </AdminBanner>
      ) : null}
      {query.saved === "1" ? (
        <AdminBanner tone="success">Changes saved and storefront revalidated.</AdminBanner>
      ) : null}

      <AdminPageHeader
        eyebrow={`Catalog · ${product.slug}`}
        title={product.name}
        description={product.description}
        actions={
          <>
            <Badge tone={product.isAvailable ? "sage" : "danger"}>
              {product.isAvailable ? "Available" : "Unavailable"}
            </Badge>
            {product.isFeatured ? (
              <Badge tone="gold">
                <Star className="size-3" aria-hidden="true" />
                Featured
              </Badge>
            ) : null}
            <Link
              href={`/products/${product.slug}`}
              target="_blank"
              className={buttonStyles({ variant: "outline", size: "sm" })}
            >
              <Eye className="size-3.5" aria-hidden="true" />
              View in store
            </Link>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-4">
        {[
          ["Price", formatMoney(product.pricePer250gCents)],
          ["Roast", ROAST_META[product.roastLevel].label],
          ["Order items", String(product._count.orderItems)],
          ["Reviews", String(product._count.reviews)],
        ].map(([label, value]) => (
          <div key={label} className="border-bean-900/8 rounded-2xl border bg-white/55 px-4 py-3">
            <p className="text-bean-400 text-[0.6rem] tracking-wider uppercase">{label}</p>
            <p className="text-bean-800 mt-0.5 text-sm font-semibold">{value}</p>
          </div>
        ))}
      </div>

      <div className="border-bean-900/8 shadow-card rounded-3xl border bg-white/60 p-5 sm:p-7">
        <ProductForm
          action={updateProductAction}
          origins={options.origins}
          categories={options.categories}
          productId={product.id}
          submitLabel="Save changes"
          defaults={{
            name: product.name,
            slug: product.slug,
            originId: product.originId,
            beanType: product.beanType,
            roastLevel: product.roastLevel,
            description: product.description,
            price: product.pricePer250gCents / 100,
            imageUrl: product.imageUrl ?? "",
            sortOrder: product.sortOrder,
            isAvailable: product.isAvailable,
            isFeatured: product.isFeatured,
            allowRoastCustomization: product.allowRoastCustomization,
            flavorNoteIds: product.flavorNotes.map((note) => note.flavorNoteId),
          }}
        />
      </div>

      <div className="border-bean-900/8 bg-cream-100/60 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-4">
        <div>
          <p className="text-bean-800 text-sm font-semibold">Delete this product</p>
          <p className="text-bean-400 text-xs">
            Only products with no orders, carts, profiles, or wizard rules can be deleted. Otherwise
            mark it unavailable.
          </p>
        </div>
        <AdminDeleteButton
          action={deleteProductAction}
          idName="productId"
          idValue={product.id}
          returnTo="/admin/products"
          label="Delete product"
          confirmMessage={`Delete ${product.name}? This cannot be undone.`}
        />
      </div>
    </div>
  );
}
