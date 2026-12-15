import "server-only";

import { cache } from "react";

import { db } from "@/lib/db";

/** Footer/editorial content shared across the storefront. */
export const getAboutBlocks = cache(async () => {
  return db.contentBlock.findMany({
    where: { group: "about" },
    orderBy: { sortOrder: "asc" },
  });
});
