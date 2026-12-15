import { z } from "zod";

import {
  BEAN_TYPES,
  DRINK_STYLES,
  FLAVOR_PREFS,
  GRIND_SIZES,
  MAX_ITEM_QUANTITY,
  PASSWORD_MIN_LENGTH,
  ROAST_LEVELS,
  WEIGHT_OPTIONS,
} from "@/lib/constants";

const trimmed = (min: number, max: number, label: string) =>
  z
    .string()
    .trim()
    .min(min, `${label} must be at least ${min} characters.`)
    .max(max, `${label} must be at most ${max} characters.`);

const email = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address."));

const password = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`)
  .max(72, "Password must be at most 72 characters.")
  .regex(/[A-Za-z]/, "Password must include a letter.")
  .regex(/[0-9]/, "Password must include a number.");

const optionalPhone = z
  .string()
  .trim()
  .max(30, "Phone must be at most 30 characters.")
  .optional()
  .transform((value) => (value && value.length > 0 ? value : undefined));

const optionalText = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, `${label} must be at most ${max} characters.`)
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined));

const weight = z.coerce
  .number()
  .int()
  .refine(
    (value) => (WEIGHT_OPTIONS as readonly number[]).includes(value),
    "Choose a valid weight.",
  );

export const registerSchema = z.object({
  name: trimmed(2, 80, "Name"),
  email,
  password,
  phone: optionalPhone,
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password."),
  next: z.string().optional(),
});

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z
  .object({
    token: z.string().min(10, "This reset link is invalid."),
    password,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const accountProfileSchema = z.object({
  name: trimmed(2, 80, "Name"),
  phone: optionalPhone,
  address: optionalText(300, "Delivery address"),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password."),
    newPassword: password,
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const addToCartSchema = z.object({
  productId: z.coerce.number().int().positive("Choose a product."),
  grindSize: z.enum(GRIND_SIZES),
  roastLevel: z.enum(ROAST_LEVELS),
  weightGrams: weight,
  quantity: z.coerce.number().int().min(1).max(MAX_ITEM_QUANTITY).default(1),
});

export const updateCartQuantitySchema = z.object({
  itemId: z.coerce.number().int().positive(),
  quantity: z.coerce.number().int().min(1).max(MAX_ITEM_QUANTITY),
});

export const removeCartItemSchema = z.object({
  itemId: z.coerce.number().int().positive(),
});

export const checkoutSchema = z.object({
  deliveryAddress: trimmed(10, 300, "Delivery address"),
  notes: optionalText(500, "Order notes"),
});

export const cardPaymentSchema = z.object({
  nameOnCard: trimmed(2, 80, "Name on card"),
  cardNumber: z
    .string()
    .trim()
    .transform((value) => value.replace(/\s+/g, ""))
    .refine((value) => /^\d{12,19}$/.test(value), "Enter a valid card number."),
  expiry: z
    .string()
    .trim()
    .regex(/^(0[1-9]|1[0-2])\s*\/\s*\d{2}$/, "Use MM/YY format."),
  cvc: z
    .string()
    .trim()
    .regex(/^\d{3,4}$/, "Enter a valid CVC."),
});

export const reviewSchema = z.object({
  productId: z.coerce.number().int().positive(),
  rating: z.coerce.number().int().min(1, "Choose a rating.").max(5),
  comment: optionalText(1200, "Review"),
});

export const coffeeProfileSchema = z.object({
  name: trimmed(2, 80, "Profile name"),
  productId: z.coerce.number().int().positive("Choose a coffee."),
  brewMethodId: z.coerce.number().int().positive("Choose a brewing tool."),
  roastLevel: z.enum(ROAST_LEVELS),
  grindSize: z.enum(GRIND_SIZES),
  weightGrams: weight,
  notes: optionalText(500, "Notes"),
});

export const wizardAnswersSchema = z.object({
  brewMethodId: z.coerce.number().int().positive(),
  drinkStyle: z.enum(DRINK_STYLES),
  flavorPref: z.enum(FLAVOR_PREFS),
});

// ---------------------------------------------------------------------------
// Admin forms
// ---------------------------------------------------------------------------

export const productSchema = z.object({
  name: trimmed(2, 100, "Product name"),
  slug: z
    .string()
    .trim()
    .max(90, "Slug must be at most 90 characters.")
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined)),
  originId: z.coerce.number().int().positive("Choose an origin."),
  beanType: z.enum(BEAN_TYPES),
  roastLevel: z.enum(ROAST_LEVELS),
  description: trimmed(20, 2000, "Description"),
  price: z.coerce
    .number()
    .min(0.5, "Price must be at least $0.50.")
    .max(500, "Price must be at most $500."),
  imageUrl: z
    .string()
    .trim()
    .url("Enter a valid URL.")
    .optional()
    .or(z.literal("").transform(() => undefined)),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const originSchema = z.object({
  country: trimmed(2, 80, "Country"),
  slug: z
    .string()
    .trim()
    .max(80, "Slug must be at most 80 characters.")
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined)),
  region: optionalText(120, "Region"),
  summary: trimmed(20, 300, "Summary"),
  description: trimmed(50, 4000, "Description"),
  heritage: optionalText(1500, "Heritage"),
  funFact: optionalText(300, "Fun fact"),
  acidity: z.coerce.number().int().min(1).max(5),
  body: z.coerce.number().int().min(1).max(5),
  accent: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Use a hex colour such as #b4552d."),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const flavorCategorySchema = z.object({
  name: trimmed(2, 80, "Category name"),
  slug: z
    .string()
    .trim()
    .max(80)
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined)),
  description: trimmed(10, 500, "Description"),
  color: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Use a hex colour such as #b4552d."),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const flavorNoteSchema = z.object({
  name: trimmed(2, 60, "Flavor note"),
  slug: z
    .string()
    .trim()
    .max(60)
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined)),
  description: optionalText(300, "Description"),
  categoryId: z.coerce.number().int().positive("Choose a category."),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const brewMethodSchema = z.object({
  name: trimmed(2, 80, "Brewing tool name"),
  slug: z
    .string()
    .trim()
    .max(80)
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined)),
  description: trimmed(20, 1000, "Description"),
  waterTempC: z.coerce.number().int().min(60).max(100),
  ratio: trimmed(2, 40, "Ratio"),
  extractionTime: trimmed(2, 60, "Extraction time"),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const wizardRuleSchema = z.object({
  ruleId: z.coerce.number().int().positive(),
  originId: z.coerce.number().int().positive("Choose an origin."),
  productId: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value && value.length > 0 ? Number(value) : null)),
  roastLevel: z.enum(ROAST_LEVELS),
  grindSize: z.enum(GRIND_SIZES),
  rationale: trimmed(10, 500, "Rationale"),
  priority: z.coerce.number().int().min(0).max(99).default(0),
});

export const contentBlockSchema = z.object({
  title: trimmed(2, 140, "Title"),
  body: trimmed(20, 12000, "Body"),
  group: z.enum(["learn", "hub", "about"]).default("learn"),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const reportSchema = z
  .object({
    type: z.enum(["SALES", "ORDERS", "CUSTOMERS"]),
    start: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a start date."),
    end: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose an end date."),
  })
  .refine((data) => new Date(data.start) <= new Date(data.end), {
    message: "The start date must be before the end date.",
    path: ["end"],
  });

export type ProductInput = z.infer<typeof productSchema>;
export type OriginInput = z.infer<typeof originSchema>;
export type CoffeeProfileInput = z.infer<typeof coffeeProfileSchema>;
