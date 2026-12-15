import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal, X } from "lucide-react";

import { ProductCard } from "@/components/store/product-card";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Field, Input, Select } from "@/components/ui/field";
import { getProductFilterOptions, getProducts, parseProductFilters } from "@/lib/catalog";
import { ROAST_LEVELS, ROAST_META } from "@/lib/constants";
import { formatMoney, pluralize } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Shop coffee",
  description:
    "Browse small-lot specialty coffee by origin, roast level, flavor note, and price. Customize grind, weight, and roast before adding to your bag.",
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const filters = parseProductFilters(params);
  const [{ products, total, pages }, options] = await Promise.all([
    getProducts(filters),
    getProductFilterOptions(),
  ]);

  const activeCount = [
    filters.q,
    filters.origin,
    filters.roast,
    filters.note,
    filters.min !== null ? "min" : "",
    filters.max !== null ? "max" : "",
  ].filter(Boolean).length;

  const pageHref = (page: number) => {
    const sp = new URLSearchParams();
    if (filters.q) sp.set("q", filters.q);
    if (filters.origin) sp.set("origin", filters.origin);
    if (filters.roast) sp.set("roast", filters.roast);
    if (filters.note) sp.set("note", filters.note);
    if (filters.min !== null) sp.set("min", String(filters.min / 100));
    if (filters.max !== null) sp.set("max", String(filters.max / 100));
    if (filters.sort !== "featured") sp.set("sort", filters.sort);
    if (page > 1) sp.set("page", String(page));
    const query = sp.toString();
    return query ? `/products?${query}` : "/products";
  };

  return (
    <>
      <section className="border-bean-900/8 bg-cream-100/60 border-b">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-end justify-between gap-6 px-4 pt-12 pb-10 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="eyebrow">The shop</p>
            <h1 className="mt-3 text-4xl leading-[1.05] text-balance sm:text-5xl">
              The current roast list
            </h1>
            <p className="text-bean-500 mt-3 max-w-xl text-[0.98rem] leading-relaxed text-pretty">
              Small lots, roasted to order. Filter by what you actually taste, then choose your
              grind and bag size. Every coffee shows its origin, roast, and available weights.
            </p>
          </div>
          <div className="flex gap-6 text-sm">
            <div>
              <p className="text-bean-950 text-2xl font-semibold">{total}</p>
              <p className="text-bean-400 text-[0.65rem] tracking-wider uppercase">
                {pluralize(total, "coffee")} found
              </p>
            </div>
            <div>
              <p className="text-bean-950 text-2xl font-semibold">{options.origins.length}</p>
              <p className="text-bean-400 text-[0.65rem] tracking-wider uppercase">origins</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <details
          className="border-bean-900/8 shadow-card mb-6 rounded-2xl border bg-white/55 lg:hidden"
          open
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 [&::-webkit-details-marker]:hidden">
            <span className="text-bean-800 flex items-center gap-2 text-sm font-semibold">
              <SlidersHorizontal className="text-copper-600 size-4" aria-hidden="true" />
              Filters
              {activeCount > 0 ? (
                <span className="bg-copper-600 text-cream-50 rounded-full px-2 py-0.5 text-[0.6rem] font-bold">
                  {activeCount}
                </span>
              ) : null}
            </span>
            <span className="text-bean-400 text-xs">{total} results</span>
          </summary>
          <div className="border-bean-900/8 border-t p-5">
            <FilterForm idPrefix="mobile" filters={filters} options={options} />
          </div>
        </details>

        <div className="grid gap-8 lg:grid-cols-[16.5rem_1fr] lg:items-start">
          <aside className="hidden lg:sticky lg:top-32 lg:block">
            <div className="border-bean-900/8 shadow-card rounded-3xl border bg-white/55 p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-bean-900 flex items-center gap-2 text-sm font-semibold">
                  <SlidersHorizontal className="text-copper-600 size-4" aria-hidden="true" />
                  Filters
                </h2>
                {activeCount > 0 ? (
                  <Link
                    href="/products"
                    className="text-bean-400 hover:text-copper-700 flex items-center gap-1 text-[0.68rem] font-medium"
                  >
                    <X className="size-3" aria-hidden="true" />
                    Clear
                  </Link>
                ) : null}
              </div>
              <div className="mt-5">
                <FilterForm idPrefix="desktop" filters={filters} options={options} />
              </div>
            </div>
          </aside>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-bean-500 text-sm">
                Showing{" "}
                <span className="text-bean-950 font-semibold">
                  {products.length === 0 ? 0 : (filters.page - 1) * 9 + 1}–
                  {(filters.page - 1) * 9 + products.length}
                </span>{" "}
                of <span className="text-bean-950 font-semibold">{total}</span>
              </p>
              <div className="flex items-center gap-2">
                {activeCount > 0 ? (
                  <Link
                    href="/products"
                    className="bg-cream-100 text-bean-600 hover:bg-cream-200 inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium transition-colors lg:hidden"
                  >
                    <X className="size-3" aria-hidden="true" />
                    Clear filters ({activeCount})
                  </Link>
                ) : null}
                <SortLinks filters={filters} />
              </div>
            </div>

            {products.length === 0 ? (
              <EmptyState
                className="mt-6"
                icon={<Search className="size-6" aria-hidden="true" />}
                title="No coffee matches those filters"
                description="Try a wider price range, another origin, or clear the search. The full roast list is always a click away."
                action={
                  <Link href="/products" className={buttonStyles()}>
                    Clear all filters
                  </Link>
                }
              />
            ) : (
              <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}

            {pages > 1 ? (
              <nav
                aria-label="Product pages"
                className="mt-10 flex items-center justify-center gap-1.5"
              >
                <Link
                  href={pageHref(Math.max(1, filters.page - 1))}
                  aria-disabled={filters.page === 1}
                  className={cn(
                    "text-bean-500 hover:bg-cream-100 flex size-9 items-center justify-center rounded-full transition-colors",
                    filters.page === 1 && "pointer-events-none opacity-40",
                  )}
                  aria-label="Previous page"
                >
                  <ChevronLeft className="size-4" aria-hidden="true" />
                </Link>
                {Array.from({ length: pages }, (_, index) => index + 1).map((page) => (
                  <Link
                    key={page}
                    href={pageHref(page)}
                    aria-current={page === filters.page ? "page" : undefined}
                    className={cn(
                      "flex size-9 items-center justify-center rounded-full text-sm font-medium transition-colors",
                      page === filters.page
                        ? "bg-bean-950 text-cream-50"
                        : "text-bean-500 hover:bg-cream-100",
                    )}
                  >
                    {page}
                  </Link>
                ))}
                <Link
                  href={pageHref(Math.min(pages, filters.page + 1))}
                  aria-disabled={filters.page === pages}
                  className={cn(
                    "text-bean-500 hover:bg-cream-100 flex size-9 items-center justify-center rounded-full transition-colors",
                    filters.page === pages && "pointer-events-none opacity-40",
                  )}
                  aria-label="Next page"
                >
                  <ChevronRight className="size-4" aria-hidden="true" />
                </Link>
              </nav>
            ) : null}
          </div>
        </div>
      </section>
    </>
  );
}

function FilterForm({
  filters,
  options,
  idPrefix,
}: {
  filters: ReturnType<typeof parseProductFilters>;
  options: Awaited<ReturnType<typeof getProductFilterOptions>>;
  idPrefix: string;
}) {
  const categories = [...new Set(options.notes.map((note) => note.category.name))];
  const fieldId = (name: string) => `${idPrefix}-${name}`;

  return (
    <form action="/products" method="get" className="space-y-4">
      <Field label="Search" htmlFor={fieldId("q")}>
        <div className="relative">
          <Search
            className="text-bean-300 pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
            aria-hidden="true"
          />
          <Input
            id={fieldId("q")}
            name="q"
            defaultValue={filters.q}
            placeholder="Name, origin, keyword"
            className="pl-9"
          />
        </div>
      </Field>

      <Field label="Origin" htmlFor={fieldId("origin")}>
        <Select id={fieldId("origin")} name="origin" defaultValue={filters.origin}>
          <option value="">All origins</option>
          {options.origins.map((origin) => (
            <option key={origin.slug} value={origin.slug}>
              {origin.country}
              {origin.region ? ` — ${origin.region}` : ""}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Roast level" htmlFor={fieldId("roast")}>
        <Select id={fieldId("roast")} name="roast" defaultValue={filters.roast}>
          <option value="">Any roast</option>
          {ROAST_LEVELS.map((level) => (
            <option key={level} value={level}>
              {ROAST_META[level].label}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Flavor note" htmlFor={fieldId("note")}>
        <Select id={fieldId("note")} name="note" defaultValue={filters.note}>
          <option value="">Any flavor</option>
          {categories.map((category) => (
            <optgroup key={category} label={category}>
              {options.notes
                .filter((note) => note.category.name === category)
                .map((note) => (
                  <option key={note.slug} value={note.slug}>
                    {note.name}
                  </option>
                ))}
            </optgroup>
          ))}
        </Select>
      </Field>

      <fieldset>
        <legend className="text-bean-800 text-sm font-semibold">Price per 250g</legend>
        <div className="mt-1.5 grid grid-cols-2 gap-2">
          <Input
            aria-label="Minimum price"
            name="min"
            type="number"
            min={0}
            step="0.5"
            placeholder={`$${(options.priceRange.minCents / 100).toFixed(0)}`}
            defaultValue={filters.min !== null ? filters.min / 100 : ""}
          />
          <Input
            aria-label="Maximum price"
            name="max"
            type="number"
            min={0}
            step="0.5"
            placeholder={`$${(options.priceRange.maxCents / 100).toFixed(0)}`}
            defaultValue={filters.max !== null ? filters.max / 100 : ""}
          />
        </div>
        <p className="text-bean-400 mt-1.5 text-[0.65rem]">
          Range in this list: {formatMoney(options.priceRange.minCents)} –{" "}
          {formatMoney(options.priceRange.maxCents)}
        </p>
      </fieldset>

      <Field label="Sort by" htmlFor={fieldId("sort")}>
        <Select id={fieldId("sort")} name="sort" defaultValue={filters.sort}>
          <option value="featured">Featured first</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          <option value="newest">Newest additions</option>
          <option value="name">Name A–Z</option>
        </Select>
      </Field>

      <div className="flex items-center gap-2 pt-1">
        <button type="submit" className={buttonStyles({ size: "sm", className: "flex-1" })}>
          Apply filters
        </button>
        <Link href="/products" className={buttonStyles({ variant: "ghost", size: "sm" })}>
          Reset
        </Link>
      </div>
    </form>
  );
}

function SortLinks({ filters }: { filters: ReturnType<typeof parseProductFilters> }) {
  return (
    <span className="text-bean-400 hidden text-xs sm:inline">
      Sorted by{" "}
      <span className="text-bean-600 font-medium">
        {filters.sort === "featured"
          ? "featured"
          : filters.sort === "price-asc"
            ? "price, low to high"
            : filters.sort === "price-desc"
              ? "price, high to low"
              : filters.sort === "newest"
                ? "newest"
                : "name"}
      </span>
    </span>
  );
}
