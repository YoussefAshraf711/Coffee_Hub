import "server-only";

import { db } from "@/lib/db";

export async function getCoffeeProfileOptions() {
  const [products, brewMethods] = await Promise.all([
    db.product.findMany({
      where: { isAvailable: true },
      select: {
        id: true,
        name: true,
        origin: { select: { country: true } },
      },
      orderBy: [{ isFeatured: "desc" }, { name: "asc" }],
    }),
    db.brewMethod.findMany({
      select: { id: true, name: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
  ]);

  return {
    products: products.map((product) => ({
      id: product.id,
      name: product.name,
      originCountry: product.origin.country,
    })),
    brewMethods,
  };
}
