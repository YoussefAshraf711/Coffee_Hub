import "server-only";

import type { Prisma } from "@prisma/client";

import { ROAST_LEVELS, type RoastLevel } from "@/lib/constants";
import { db } from "@/lib/db";

export const PRODUCT_PAGE_SIZE = 9;

export type ProductSort = "featured" | "price-asc" | "price-desc" | "newest" | "name";

export type ProductFilters = {
  q: string;
  origin: string;
  roast: RoastLevel | "";
  note: string;
  min: number | null;
  max: number | null;
  sort: ProductSort;
  page: number;
};

const first = (value: string | string[] | undefined): string =>
  (Array.isArray(value) ? value[0] : value)?.trim() ?? "";

export function parseProductFilters(
  params: Record<string, string | string[] | undefined>,
): ProductFilters {
  const sortValue = first(params.sort);
  const sort: ProductSort = (
    ["featured", "price-asc", "price-desc", "newest", "name"].includes(sortValue)
      ? sortValue
      : "featured"
  ) as ProductSort;

  const roastValue = first(params.roast).toUpperCase();
  const roast = (ROAST_LEVELS as readonly string[]).includes(roastValue)
    ? (roastValue as RoastLevel)
    : "";

  const min = Number(first(params.min));
  const max = Number(first(params.max));
  const page = Number(first(params.page));

  return {
    q: first(params.q),
    origin: first(params.origin),
    roast,
    note: first(params.note),
    min: Number.isFinite(min) && min > 0 ? Math.round(min * 100) : null,
    max: Number.isFinite(max) && max > 0 ? Math.round(max * 100) : null,
    sort,
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

export const productCardInclude = {
  origin: true,
  flavorNotes: { include: { flavorNote: { include: { category: true } } } },
  reviews: { select: { rating: true } },
} satisfies Prisma.ProductInclude;

export type ProductCardData = Prisma.ProductGetPayload<{
  include: typeof productCardInclude;
}>;

export type ProductCardView = {
  id: number;
  slug: string;
  name: string;
  description: string;
  pricePer250gCents: number;
  roastLevel: ProductCardData["roastLevel"];
  beanType: ProductCardData["beanType"];
  isAvailable: boolean;
  isFeatured: boolean;
  imageUrl: string | null;
  origin: { country: string; slug: string; accent: string; region: string | null };
  flavorNotes: { name: string; slug: string; color: string }[];
  rating: { average: number; count: number };
};

export function toProductCard(product: ProductCardData): ProductCardView {
  const count = product.reviews.length;
  const average =
    count === 0 ? 0 : product.reviews.reduce((sum, review) => sum + review.rating, 0) / count;

  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    description: product.description,
    pricePer250gCents: product.pricePer250gCents,
    roastLevel: product.roastLevel,
    beanType: product.beanType,
    isAvailable: product.isAvailable,
    isFeatured: product.isFeatured,
    imageUrl: product.imageUrl,
    origin: {
      country: product.origin.country,
      slug: product.origin.slug,
      accent: product.origin.accent,
      region: product.origin.region,
    },
    flavorNotes: product.flavorNotes.map(({ flavorNote }) => ({
      name: flavorNote.name,
      slug: flavorNote.slug,
      color: flavorNote.category.color,
    })),
    rating: { average, count },
  };
}

export async function getProducts(filters: ProductFilters): Promise<{
  products: ProductCardView[];
  total: number;
  pages: number;
}> {
  const where: Prisma.ProductWhereInput = {
    isAvailable: true,
    ...(filters.origin ? { origin: { slug: filters.origin } } : {}),
    ...(filters.roast ? { roastLevel: filters.roast } : {}),
    ...(filters.q
      ? {
          OR: [
            { name: { contains: filters.q } },
            { description: { contains: filters.q } },
            { origin: { country: { contains: filters.q } } },
          ],
        }
      : {}),
    ...(filters.note ? { flavorNotes: { some: { flavorNote: { slug: filters.note } } } } : {}),
    ...(filters.min !== null || filters.max !== null
      ? {
          pricePer250gCents: {
            ...(filters.min !== null ? { gte: filters.min } : {}),
            ...(filters.max !== null ? { lte: filters.max } : {}),
          },
        }
      : {}),
  };

  const orderBy: Prisma.ProductOrderByWithRelationInput[] =
    filters.sort === "price-asc"
      ? [{ pricePer250gCents: "asc" }, { name: "asc" }]
      : filters.sort === "price-desc"
        ? [{ pricePer250gCents: "desc" }, { name: "asc" }]
        : filters.sort === "newest"
          ? [{ createdAt: "desc" }]
          : filters.sort === "name"
            ? [{ name: "asc" }]
            : [{ isFeatured: "desc" }, { sortOrder: "asc" }, { name: "asc" }];

  const skip = (filters.page - 1) * PRODUCT_PAGE_SIZE;

  const [total, products] = await Promise.all([
    db.product.count({ where }),
    db.product.findMany({
      where,
      include: productCardInclude,
      orderBy,
      skip,
      take: PRODUCT_PAGE_SIZE,
    }),
  ]);

  return {
    products: products.map(toProductCard),
    total,
    pages: Math.max(1, Math.ceil(total / PRODUCT_PAGE_SIZE)),
  };
}

export async function getProductFilterOptions() {
  const [origins, notes, priceRange] = await Promise.all([
    db.origin.findMany({
      select: { slug: true, country: true, region: true, accent: true },
      orderBy: [{ sortOrder: "asc" }, { country: "asc" }],
    }),
    db.flavorNote.findMany({
      select: {
        slug: true,
        name: true,
        category: { select: { name: true, color: true, sortOrder: true } },
      },
      orderBy: [{ name: "asc" }],
    }),
    db.product.aggregate({
      where: { isAvailable: true },
      _min: { pricePer250gCents: true },
      _max: { pricePer250gCents: true },
    }),
  ]);

  return {
    origins,
    notes: notes.sort((a, b) => a.category.sortOrder - b.category.sortOrder),
    priceRange: {
      minCents: priceRange._min.pricePer250gCents ?? 0,
      maxCents: priceRange._max.pricePer250gCents ?? 0,
    },
  };
}

export async function getFeaturedProducts(limit = 4): Promise<ProductCardView[]> {
  const products = await db.product.findMany({
    where: { isAvailable: true, isFeatured: true },
    include: productCardInclude,
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    take: limit,
  });
  return products.map(toProductCard);
}

export async function getProductBySlug(slug: string) {
  return db.product.findUnique({
    where: { slug },
    include: {
      origin: {
        include: {
          flavorNotes: { include: { flavorNote: { include: { category: true } } } },
        },
      },
      flavorNotes: { include: { flavorNote: { include: { category: true } } } },
      reviews: {
        include: { user: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
  });
}

export async function getRelatedProducts(
  productId: number,
  originId: number,
  limit = 3,
): Promise<ProductCardView[]> {
  const products = await db.product.findMany({
    where: { id: { not: productId }, originId, isAvailable: true },
    include: productCardInclude,
    orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }],
    take: limit,
  });
  return products.map(toProductCard);
}

export async function getOrigins() {
  return db.origin.findMany({
    orderBy: [{ sortOrder: "asc" }, { country: "asc" }],
    include: {
      flavorNotes: { include: { flavorNote: { include: { category: true } } } },
      _count: { select: { products: true } },
    },
  });
}

export async function getOriginBySlug(slug: string) {
  return db.origin.findUnique({
    where: { slug },
    include: {
      flavorNotes: { include: { flavorNote: { include: { category: true } } } },
      products: {
        where: { isAvailable: true },
        include: productCardInclude,
        orderBy: { sortOrder: "asc" },
      },
    },
  });
}

export async function getOriginsForCompare() {
  return db.origin.findMany({
    orderBy: [{ sortOrder: "asc" }, { country: "asc" }],
    include: {
      flavorNotes: { include: { flavorNote: { include: { category: true } } } },
      products: {
        where: { isAvailable: true },
        select: { name: true, slug: true, roastLevel: true },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      },
    },
  });
}

export async function getBrewMethods() {
  return db.brewMethod.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
}

export async function getContentBlocks(group?: string) {
  return db.contentBlock.findMany({
    where: group ? { group } : undefined,
    orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
  });
}

export async function getFlavorWheel() {
  return db.flavorCategory.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      notes: {
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        include: {
          products: {
            where: { product: { isAvailable: true } },
            include: {
              product: {
                include: {
                  origin: true,
                  flavorNotes: { include: { flavorNote: { include: { category: true } } } },
                  reviews: { select: { rating: true } },
                },
              },
            },
          },
        },
      },
    },
  });
}

export async function getRecentReviews(limit = 3) {
  return db.review.findMany({
    where: { comment: { not: null } },
    include: {
      user: { select: { name: true } },
      product: {
        select: {
          name: true,
          slug: true,
          origin: { select: { country: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function getWizardData() {
  const [brewMethods, rules, products] = await Promise.all([
    db.brewMethod.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }),
    db.wizardRule.findMany({
      include: {
        origin: true,
        product: {
          include: productCardInclude,
        },
      },
      orderBy: { priority: "desc" },
    }),
    db.product.findMany({
      where: { isAvailable: true },
      include: productCardInclude,
      orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }],
    }),
  ]);

  return {
    brewMethods: brewMethods.map((method) => ({
      id: method.id,
      slug: method.slug,
      name: method.name,
      description: method.description,
      waterTempC: method.waterTempC,
      ratio: method.ratio,
      extractionTime: method.extractionTime,
    })),
    rules: rules.map((rule) => ({
      id: rule.id,
      brewMethodId: rule.brewMethodId,
      drinkStyle: rule.drinkStyle,
      flavorPref: rule.flavorPref,
      originId: rule.originId,
      origin: {
        country: rule.origin.country,
        slug: rule.origin.slug,
        summary: rule.origin.summary,
        acidity: rule.origin.acidity,
        body: rule.origin.body,
        accent: rule.origin.accent,
      },
      product: rule.product ? toProductCard(rule.product) : null,
      roastLevel: rule.roastLevel,
      grindSize: rule.grindSize,
      rationale: rule.rationale,
    })),
    products: products.map(toProductCard),
  };
}
