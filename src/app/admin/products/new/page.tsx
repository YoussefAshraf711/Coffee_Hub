import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { createProductAction } from "@/actions/admin-catalog";
import { ProductForm } from "@/components/admin/product-form";
import { getAdminCatalogOptions } from "@/lib/admin";

export const metadata: Metadata = { title: "New product" };

export default async function NewProductPage() {
  const { origins, categories } = await getAdminCatalogOptions();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        href="/admin/products"
        className="text-bean-500 hover:text-bean-900 inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Products
      </Link>

      <div>
        <p className="text-copper-600 text-[0.62rem] font-bold tracking-[0.2em] uppercase">
          Catalog
        </p>
        <h1 className="mt-1.5 text-3xl">New coffee</h1>
        <p className="text-bean-500 mt-2 max-w-2xl text-sm leading-relaxed">
          The slug is generated from the name unless you provide one. Price is entered per 250g;
          500g and 1kg bags scale automatically in the storefront.
        </p>
      </div>

      <div className="border-bean-900/8 shadow-card rounded-3xl border bg-white/60 p-5 sm:p-7">
        <ProductForm
          action={createProductAction}
          origins={origins}
          categories={categories}
          submitLabel="Create product"
        />
      </div>
    </div>
  );
}
