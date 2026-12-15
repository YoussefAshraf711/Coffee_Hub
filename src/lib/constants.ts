// Shared, client-safe domain constants. Keep this module free of server-only
// imports so it can be used from client components.

export const SITE = {
  name: "Coffee Hub",
  shortName: "Coffee Hub",
  tagline: "Coffee, understood.",
  description:
    "A specialty coffee store, interactive encyclopedia, and guided brew wizard — built to help you find the coffee that fits your ritual.",
  email: "hello@coffeehub.example",
  address: "14 Roastery Lane, Portland, OR",
  hours: "Mon–Fri · 8:00–18:00",
} as const;

export const CURRENCY = "USD" as const;

export const WEIGHT_OPTIONS = [250, 500, 1000] as const;
export type WeightOption = (typeof WEIGHT_OPTIONS)[number];

export const MAX_ITEM_QUANTITY = 12;

export const SHIPPING_FLAT_CENTS = 500;
export const FREE_SHIPPING_THRESHOLD_CENTS = 6000;

export const ROAST_LEVELS = ["LIGHT", "MEDIUM", "DARK"] as const;
export type RoastLevel = (typeof ROAST_LEVELS)[number];

export const GRIND_SIZES = ["WHOLE_BEAN", "EXTRA_FINE", "FINE", "MEDIUM", "COARSE"] as const;
export type GrindSize = (typeof GRIND_SIZES)[number];

export const DRINK_STYLES = ["BLACK", "WITH_MILK"] as const;
export type DrinkStyle = (typeof DRINK_STYLES)[number];

export const FLAVOR_PREFS = ["FRUITY_ACIDIC", "CLASSIC"] as const;
export type FlavorPref = (typeof FLAVOR_PREFS)[number];

export const BEAN_TYPES = ["ARABICA", "ROBUSTA", "BLEND"] as const;
export type BeanType = (typeof BEAN_TYPES)[number];

export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "PAYMENT_FAILED",
] as const;
export type OrderStatusValue = (typeof ORDER_STATUSES)[number];

export const ROAST_META: Record<
  RoastLevel,
  { label: string; description: string; tone: string; dot: string }
> = {
  LIGHT: {
    label: "Light",
    description: "Bright acidity, delicate body, and the origin's fruit and florals up front.",
    tone: "bg-amber-100 text-amber-900 ring-amber-800/15",
    dot: "bg-amber-500",
  },
  MEDIUM: {
    label: "Medium",
    description: "Balanced sweetness and body with caramelised sugars and a rounded finish.",
    tone: "bg-orange-100 text-orange-900 ring-orange-800/15",
    dot: "bg-orange-600",
  },
  DARK: {
    label: "Dark",
    description: "Deep cocoa, molasses, and a heavy body with a lingering bittersweet finish.",
    tone: "bg-stone-200 text-stone-900 ring-stone-800/15",
    dot: "bg-stone-700",
  },
};

export const GRIND_META: Record<GrindSize, { label: string; description: string }> = {
  WHOLE_BEAN: {
    label: "Whole bean",
    description: "Grind fresh at home for the brightest cup. Recommended if you have a grinder.",
  },
  EXTRA_FINE: {
    label: "Extra fine",
    description: "Powder-fine, for Turkish cezve and ibrik brewing.",
  },
  FINE: {
    label: "Fine",
    description: "For espresso and AeroPress-style immersion.",
  },
  MEDIUM: {
    label: "Medium",
    description: "For pour-over, V60, and drip brewers.",
  },
  COARSE: {
    label: "Coarse",
    description: "For French press, cold brew, and long steeped extractions.",
  },
};

export const BEAN_TYPE_META: Record<BeanType, { label: string; description: string }> = {
  ARABICA: { label: "Arabica", description: "Aromatic, complex, and naturally lower in caffeine." },
  ROBUSTA: {
    label: "Robusta",
    description: "Bold, earthy, higher in caffeine, with a heavy body.",
  },
  BLEND: { label: "Blend", description: "Arabica and Robusta combined for balance and strength." },
};

export const DRINK_STYLE_LABELS: Record<DrinkStyle, string> = {
  BLACK: "Black",
  WITH_MILK: "With milk",
};

export const FLAVOR_PREF_LABELS: Record<FlavorPref, string> = {
  FRUITY_ACIDIC: "Fruity & acidic",
  CLASSIC: "Classic & comforting",
};

export const ORDER_STATUS_META: Record<
  OrderStatusValue,
  { label: string; description: string; tone: string; dot: string }
> = {
  PENDING: {
    label: "Pending",
    description: "We have your order and are waiting for payment verification.",
    tone: "bg-amber-50 text-amber-900 ring-amber-700/20",
    dot: "bg-amber-500",
  },
  CONFIRMED: {
    label: "Confirmed",
    description: "Payment verified. Our roastery is preparing your order.",
    tone: "bg-sky-50 text-sky-900 ring-sky-700/20",
    dot: "bg-sky-500",
  },
  PREPARING: {
    label: "Preparing",
    description: "Your beans are being weighed, ground, and packed.",
    tone: "bg-indigo-50 text-indigo-900 ring-indigo-700/20",
    dot: "bg-indigo-500",
  },
  SHIPPED: {
    label: "Shipped",
    description: "On its way. You will receive a notification when it is delivered.",
    tone: "bg-violet-50 text-violet-900 ring-violet-700/20",
    dot: "bg-violet-500",
  },
  DELIVERED: {
    label: "Delivered",
    description: "Delivered. We hope it brews beautifully — tell us how it tasted.",
    tone: "bg-sage-100 text-sage-700 ring-sage-700/20",
    dot: "bg-sage-500",
  },
  CANCELLED: {
    label: "Cancelled",
    description: "This order was cancelled. Paid amounts are refunded to the original method.",
    tone: "bg-stone-100 text-stone-700 ring-stone-600/20",
    dot: "bg-stone-500",
  },
  PAYMENT_FAILED: {
    label: "Payment failed",
    description: "The payment did not go through. You can retry checkout safely.",
    tone: "bg-red-50 text-red-900 ring-red-700/20",
    dot: "bg-red-500",
  },
};

export const PAYMENT_STATUS_META = {
  PENDING: { label: "Pending", tone: "bg-amber-50 text-amber-900 ring-amber-700/20" },
  PAID: { label: "Paid", tone: "bg-sage-100 text-sage-700 ring-sage-700/20" },
  FAILED: { label: "Failed", tone: "bg-red-50 text-red-900 ring-red-700/20" },
  REFUNDED: { label: "Refunded", tone: "bg-stone-100 text-stone-700 ring-stone-600/20" },
} as const;

export const NAV_LINKS = [
  { href: "/coffee-hub", label: "Coffee Hub" },
  { href: "/wizard", label: "Brew Wizard" },
  { href: "/products", label: "Shop" },
  { href: "/flavor-wheel", label: "Flavor Wheel" },
  { href: "/learn", label: "Learn" },
] as const;

/** Test cards for the sandbox payment gateway. Never real card data. */
export const SANDBOX_CARDS = {
  success: "4242 4242 4242 4242",
  decline: "4000 0000 0000 0002",
} as const;

export const PASSWORD_MIN_LENGTH = 8;
