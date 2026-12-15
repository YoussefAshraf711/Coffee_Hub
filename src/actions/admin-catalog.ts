"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireAdmin } from "@/lib/auth";
import { checkbox, errorResult, parseForm, type ActionResult } from "@/lib/forms";
import { db } from "@/lib/db";
import { uniqueSlug } from "@/lib/admin";
import {
  brewMethodSchema,
  contentBlockSchema,
  flavorCategorySchema,
  flavorNoteSchema,
  originSchema,
  productSchema,
} from "@/lib/validation";
import { safeRedirectPath } from "@/lib/utils";

function adminFailure(error: unknown, fallback: string): ActionResult {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return errorResult("That slug or value is already in use. Try a different one.");
    }
    if (error.code === "P2003") {
      return errorResult("A record this form depends on no longer exists.");
    }
  }
  console.error("[admin: catalog]", error);
  return errorResult(fallback);
}

function refreshStorefront() {
  revalidatePath("/", "layout");
}

function adminReturnPath(formData: FormData, fallback: string): string {
  const value = safeRedirectPath(
    typeof formData.get("returnTo") === "string" ? String(formData.get("returnTo")) : null,
    fallback,
  );
  return value.startsWith("/admin") ? value : fallback;
}

function noteIds(formData: FormData): number[] {
  return [
    ...new Set(
      formData
        .getAll("flavorNoteIds")
        .map((value) => Number(value))
        .filter((value) => Number.isInteger(value) && value > 0),
    ),
  ];
}

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------

export async function createProductAction(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  await requireAdmin("/admin/products/new");
  const parsed = parseForm(productSchema, formData);
  if (!parsed.success) return parsed.state;

  const origin = await db.origin.findUnique({
    where: { id: parsed.data.originId },
    select: { id: true },
  });
  if (!origin) return errorResult("Choose a valid origin.");

  const slug = await uniqueSlug("product", parsed.data.slug ?? parsed.data.name);
  let productId: number;

  try {
    const product = await db.product.create({
      data: {
        name: parsed.data.name,
        slug,
        originId: parsed.data.originId,
        beanType: parsed.data.beanType,
        roastLevel: parsed.data.roastLevel,
        description: parsed.data.description,
        pricePer250gCents: Math.round(parsed.data.price * 100),
        imageUrl: parsed.data.imageUrl ?? null,
        sortOrder: parsed.data.sortOrder,
        isAvailable: checkbox(formData, "isAvailable"),
        isFeatured: checkbox(formData, "isFeatured"),
        allowRoastCustomization: checkbox(formData, "allowRoastCustomization"),
        flavorNotes: {
          create: noteIds(formData).map((flavorNoteId) => ({ flavorNoteId })),
        },
      },
    });
    productId = product.id;
    refreshStorefront();
  } catch (error) {
    return adminFailure(error, "We could not create that product.");
  }

  redirect(`/admin/products/${productId}/edit?created=1`);
}

export async function updateProductAction(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  await requireAdmin();
  const productId = Number(formData.get("productId"));
  if (!Number.isInteger(productId) || productId <= 0) {
    return errorResult("That product could not be found.");
  }

  const parsed = parseForm(productSchema, formData);
  if (!parsed.success) return parsed.state;

  const [product, origin] = await Promise.all([
    db.product.findUnique({ where: { id: productId }, select: { id: true, slug: true } }),
    db.origin.findUnique({ where: { id: parsed.data.originId }, select: { id: true } }),
  ]);
  if (!product) return errorResult("That product no longer exists.");
  if (!origin) return errorResult("Choose a valid origin.");

  const slug = parsed.data.slug
    ? await uniqueSlug("product", parsed.data.slug, product.id)
    : product.slug;

  try {
    await db.product.update({
      where: { id: product.id },
      data: {
        name: parsed.data.name,
        slug,
        originId: parsed.data.originId,
        beanType: parsed.data.beanType,
        roastLevel: parsed.data.roastLevel,
        description: parsed.data.description,
        pricePer250gCents: Math.round(parsed.data.price * 100),
        imageUrl: parsed.data.imageUrl ?? null,
        sortOrder: parsed.data.sortOrder,
        isAvailable: checkbox(formData, "isAvailable"),
        isFeatured: checkbox(formData, "isFeatured"),
        allowRoastCustomization: checkbox(formData, "allowRoastCustomization"),
        flavorNotes: {
          deleteMany: {},
          create: noteIds(formData).map((flavorNoteId) => ({ flavorNoteId })),
        },
      },
    });
    refreshStorefront();
  } catch (error) {
    return adminFailure(error, "We could not update that product.");
  }

  redirect(`/admin/products/${product.id}/edit?saved=1`);
}

export async function toggleProductFlagAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const productId = Number(formData.get("productId"));
  const intent = formData.get("intent");
  const returnTo = adminReturnPath(formData, "/admin/products");

  if (!Number.isInteger(productId) || productId <= 0) redirect(returnTo);

  const product = await db.product.findUnique({
    where: { id: productId },
    select: { id: true, isAvailable: true, isFeatured: true },
  });
  if (!product) redirect(returnTo);

  if (intent === "available") {
    await db.product.update({
      where: { id: product.id },
      data: { isAvailable: !product.isAvailable },
    });
  } else if (intent === "featured") {
    await db.product.update({
      where: { id: product.id },
      data: { isFeatured: !product.isFeatured },
    });
  }

  refreshStorefront();
  redirect(`${returnTo}${returnTo.includes("?") ? "&" : "?"}updated=1`);
}

export async function deleteProductAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const productId = Number(formData.get("productId"));
  const returnTo = adminReturnPath(formData, "/admin/products");

  if (!Number.isInteger(productId) || productId <= 0) redirect(returnTo);

  const product = await db.product.findUnique({
    where: { id: productId },
    select: {
      id: true,
      _count: {
        select: {
          orderItems: true,
          cartItems: true,
          profiles: true,
          wizardRules: true,
        },
      },
    },
  });
  if (!product) redirect(`${returnTo}?error=missing`);

  const references =
    product._count.orderItems +
    product._count.cartItems +
    product._count.profiles +
    product._count.wizardRules;

  if (references > 0) {
    redirect(`${returnTo}?error=referenced`);
  }

  await db.product.delete({ where: { id: product.id } });
  refreshStorefront();
  redirect(`${returnTo}?deleted=1`);
}

// ---------------------------------------------------------------------------
// Origins
// ---------------------------------------------------------------------------

export async function createOriginAction(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  await requireAdmin("/admin/origins/new");
  const parsed = parseForm(originSchema, formData);
  if (!parsed.success) return parsed.state;

  const slug = await uniqueSlug("origin", parsed.data.slug ?? parsed.data.country);
  let originId: number;

  try {
    const origin = await db.origin.create({
      data: {
        country: parsed.data.country,
        slug,
        region: parsed.data.region ?? null,
        summary: parsed.data.summary,
        description: parsed.data.description,
        heritage: parsed.data.heritage ?? null,
        funFact: parsed.data.funFact ?? null,
        acidity: parsed.data.acidity,
        body: parsed.data.body,
        accent: parsed.data.accent,
        sortOrder: parsed.data.sortOrder,
        flavorNotes: {
          create: noteIds(formData).map((flavorNoteId) => ({ flavorNoteId })),
        },
      },
    });
    originId = origin.id;
    refreshStorefront();
  } catch (error) {
    return adminFailure(error, "We could not create that origin.");
  }

  redirect(`/admin/origins/${originId}/edit?created=1`);
}

export async function updateOriginAction(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  await requireAdmin();
  const originId = Number(formData.get("originId"));
  if (!Number.isInteger(originId) || originId <= 0) {
    return errorResult("That origin could not be found.");
  }

  const parsed = parseForm(originSchema, formData);
  if (!parsed.success) return parsed.state;

  const origin = await db.origin.findUnique({
    where: { id: originId },
    select: { id: true, slug: true },
  });
  if (!origin) return errorResult("That origin no longer exists.");

  const slug = parsed.data.slug
    ? await uniqueSlug("origin", parsed.data.slug, origin.id)
    : origin.slug;

  try {
    await db.origin.update({
      where: { id: origin.id },
      data: {
        country: parsed.data.country,
        slug,
        region: parsed.data.region ?? null,
        summary: parsed.data.summary,
        description: parsed.data.description,
        heritage: parsed.data.heritage ?? null,
        funFact: parsed.data.funFact ?? null,
        acidity: parsed.data.acidity,
        body: parsed.data.body,
        accent: parsed.data.accent,
        sortOrder: parsed.data.sortOrder,
        flavorNotes: {
          deleteMany: {},
          create: noteIds(formData).map((flavorNoteId) => ({ flavorNoteId })),
        },
      },
    });
    refreshStorefront();
  } catch (error) {
    return adminFailure(error, "We could not update that origin.");
  }

  redirect(`/admin/origins/${origin.id}/edit?saved=1`);
}

export async function deleteOriginAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const originId = Number(formData.get("originId"));

  if (!Number.isInteger(originId) || originId <= 0) redirect("/admin/origins");

  const origin = await db.origin.findUnique({
    where: { id: originId },
    select: { id: true, _count: { select: { products: true, wizardRules: true } } },
  });
  if (!origin) redirect("/admin/origins?error=missing");

  if (origin._count.products > 0 || origin._count.wizardRules > 0) {
    redirect("/admin/origins?error=referenced");
  }

  await db.origin.delete({ where: { id: origin.id } });
  refreshStorefront();
  redirect("/admin/origins?deleted=1");
}

// ---------------------------------------------------------------------------
// Flavor categories and notes
// ---------------------------------------------------------------------------

export async function createFlavorCategoryAction(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  await requireAdmin("/admin/flavor/categories/new");
  const parsed = parseForm(flavorCategorySchema, formData);
  if (!parsed.success) return parsed.state;

  let categoryId: number;
  try {
    const category = await db.flavorCategory.create({
      data: {
        name: parsed.data.name,
        slug: await uniqueSlug("flavorCategory", parsed.data.slug ?? parsed.data.name),
        description: parsed.data.description,
        color: parsed.data.color,
        sortOrder: parsed.data.sortOrder,
      },
    });
    categoryId = category.id;
    refreshStorefront();
  } catch (error) {
    return adminFailure(error, "We could not create that flavor family.");
  }

  redirect(`/admin/flavor/categories/${categoryId}/edit?created=1`);
}

export async function updateFlavorCategoryAction(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  await requireAdmin();
  const categoryId = Number(formData.get("categoryId"));
  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    return errorResult("That flavor family could not be found.");
  }

  const parsed = parseForm(flavorCategorySchema, formData);
  if (!parsed.success) return parsed.state;

  const category = await db.flavorCategory.findUnique({
    where: { id: categoryId },
    select: { id: true, slug: true },
  });
  if (!category) return errorResult("That flavor family no longer exists.");

  try {
    await db.flavorCategory.update({
      where: { id: category.id },
      data: {
        name: parsed.data.name,
        slug: parsed.data.slug
          ? await uniqueSlug("flavorCategory", parsed.data.slug, category.id)
          : category.slug,
        description: parsed.data.description,
        color: parsed.data.color,
        sortOrder: parsed.data.sortOrder,
      },
    });
    refreshStorefront();
  } catch (error) {
    return adminFailure(error, "We could not update that flavor family.");
  }

  redirect(`/admin/flavor/categories/${category.id}/edit?saved=1`);
}

export async function deleteFlavorCategoryAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const categoryId = Number(formData.get("categoryId"));
  if (!Number.isInteger(categoryId) || categoryId <= 0) redirect("/admin/flavor");

  await db.flavorCategory.deleteMany({ where: { id: categoryId } });
  refreshStorefront();
  redirect("/admin/flavor?deleted=1");
}

export async function createFlavorNoteAction(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  await requireAdmin("/admin/flavor/notes/new");
  const parsed = parseForm(flavorNoteSchema, formData);
  if (!parsed.success) return parsed.state;

  const category = await db.flavorCategory.findUnique({
    where: { id: parsed.data.categoryId },
    select: { id: true },
  });
  if (!category) return errorResult("Choose a valid flavor family.");

  let noteId: number;
  try {
    const note = await db.flavorNote.create({
      data: {
        name: parsed.data.name,
        slug: await uniqueSlug("flavorNote", parsed.data.slug ?? parsed.data.name),
        description: parsed.data.description ?? null,
        categoryId: parsed.data.categoryId,
        sortOrder: parsed.data.sortOrder,
      },
    });
    noteId = note.id;
    refreshStorefront();
  } catch (error) {
    return adminFailure(error, "We could not create that flavor note.");
  }

  redirect(`/admin/flavor/notes/${noteId}/edit?created=1`);
}

export async function updateFlavorNoteAction(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  await requireAdmin();
  const noteId = Number(formData.get("noteId"));
  if (!Number.isInteger(noteId) || noteId <= 0) {
    return errorResult("That flavor note could not be found.");
  }

  const parsed = parseForm(flavorNoteSchema, formData);
  if (!parsed.success) return parsed.state;

  const [note, category] = await Promise.all([
    db.flavorNote.findUnique({ where: { id: noteId }, select: { id: true, slug: true } }),
    db.flavorCategory.findUnique({
      where: { id: parsed.data.categoryId },
      select: { id: true },
    }),
  ]);
  if (!note) return errorResult("That flavor note no longer exists.");
  if (!category) return errorResult("Choose a valid flavor family.");

  try {
    await db.flavorNote.update({
      where: { id: note.id },
      data: {
        name: parsed.data.name,
        slug: parsed.data.slug
          ? await uniqueSlug("flavorNote", parsed.data.slug, note.id)
          : note.slug,
        description: parsed.data.description ?? null,
        categoryId: parsed.data.categoryId,
        sortOrder: parsed.data.sortOrder,
      },
    });
    refreshStorefront();
  } catch (error) {
    return adminFailure(error, "We could not update that flavor note.");
  }

  redirect(`/admin/flavor/notes/${note.id}/edit?saved=1`);
}

export async function deleteFlavorNoteAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const noteId = Number(formData.get("noteId"));
  if (!Number.isInteger(noteId) || noteId <= 0) redirect("/admin/flavor");

  await db.flavorNote.deleteMany({ where: { id: noteId } });
  refreshStorefront();
  redirect("/admin/flavor?deleted=1");
}

// ---------------------------------------------------------------------------
// Brewing methods
// ---------------------------------------------------------------------------

export async function createBrewMethodAction(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  await requireAdmin("/admin/brewing/new");
  const parsed = parseForm(brewMethodSchema, formData);
  if (!parsed.success) return parsed.state;

  let methodId: number;
  try {
    const method = await db.brewMethod.create({
      data: {
        name: parsed.data.name,
        slug: await uniqueSlug("brewMethod", parsed.data.slug ?? parsed.data.name),
        description: parsed.data.description,
        waterTempC: parsed.data.waterTempC,
        ratio: parsed.data.ratio,
        extractionTime: parsed.data.extractionTime,
        sortOrder: parsed.data.sortOrder,
      },
    });
    methodId = method.id;
    refreshStorefront();
  } catch (error) {
    return adminFailure(error, "We could not create that brewing method.");
  }

  redirect(`/admin/brewing/${methodId}/edit?created=1`);
}

export async function updateBrewMethodAction(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  await requireAdmin();
  const methodId = Number(formData.get("methodId"));
  if (!Number.isInteger(methodId) || methodId <= 0) {
    return errorResult("That brewing method could not be found.");
  }

  const parsed = parseForm(brewMethodSchema, formData);
  if (!parsed.success) return parsed.state;

  const method = await db.brewMethod.findUnique({
    where: { id: methodId },
    select: { id: true, slug: true },
  });
  if (!method) return errorResult("That brewing method no longer exists.");

  try {
    await db.brewMethod.update({
      where: { id: method.id },
      data: {
        name: parsed.data.name,
        slug: parsed.data.slug
          ? await uniqueSlug("brewMethod", parsed.data.slug, method.id)
          : method.slug,
        description: parsed.data.description,
        waterTempC: parsed.data.waterTempC,
        ratio: parsed.data.ratio,
        extractionTime: parsed.data.extractionTime,
        sortOrder: parsed.data.sortOrder,
      },
    });
    refreshStorefront();
  } catch (error) {
    return adminFailure(error, "We could not update that brewing method.");
  }

  redirect(`/admin/brewing/${method.id}/edit?saved=1`);
}

export async function deleteBrewMethodAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const methodId = Number(formData.get("methodId"));
  if (!Number.isInteger(methodId) || methodId <= 0) redirect("/admin/brewing");

  const method = await db.brewMethod.findUnique({
    where: { id: methodId },
    select: { id: true, _count: { select: { profiles: true, wizardRules: true } } },
  });
  if (!method) redirect("/admin/brewing?error=missing");

  if (method._count.profiles > 0 || method._count.wizardRules > 0) {
    redirect("/admin/brewing?error=referenced");
  }

  await db.brewMethod.delete({ where: { id: method.id } });
  refreshStorefront();
  redirect("/admin/brewing?deleted=1");
}

// ---------------------------------------------------------------------------
// Editorial content
// ---------------------------------------------------------------------------

export async function updateContentBlockAction(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  await requireAdmin();
  const blockId = Number(formData.get("blockId"));
  if (!Number.isInteger(blockId) || blockId <= 0) {
    return errorResult("That content block could not be found.");
  }

  const parsed = parseForm(contentBlockSchema, formData);
  if (!parsed.success) return parsed.state;

  const block = await db.contentBlock.findUnique({ where: { id: blockId }, select: { id: true } });
  if (!block) return errorResult("That content block no longer exists.");

  try {
    await db.contentBlock.update({
      where: { id: block.id },
      data: {
        title: parsed.data.title,
        body: parsed.data.body,
        group: parsed.data.group,
        sortOrder: parsed.data.sortOrder,
      },
    });
    refreshStorefront();
  } catch (error) {
    return adminFailure(error, "We could not update that content block.");
  }

  redirect(`/admin/content/${block.id}/edit?saved=1`);
}
