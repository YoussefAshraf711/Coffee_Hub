"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  Compass,
  Flame,
  LayoutDashboard,
  Package,
  Palette,
  ShoppingBag,
  Users,
  Wand2,
} from "lucide-react";

import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
};

const groups: { label: string; items: NavItem[] }[] = [
  {
    label: "Overview",
    items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true }],
  },
  {
    label: "Commerce",
    items: [
      { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
      { href: "/admin/products", label: "Products", icon: Package },
      { href: "/admin/customers", label: "Customers", icon: Users },
      { href: "/admin/reports", label: "Reports", icon: BarChart3 },
    ],
  },
  {
    label: "Encyclopedia",
    items: [
      { href: "/admin/origins", label: "Origins", icon: Compass },
      { href: "/admin/flavor", label: "Flavor wheel", icon: Palette },
      { href: "/admin/brewing", label: "Brewing", icon: Flame },
      { href: "/admin/wizard", label: "Wizard rules", icon: Wand2 },
      { href: "/admin/content", label: "Editorial", icon: BookOpen },
    ],
  },
];

function isActive(pathname: string, href: string, exact?: boolean) {
  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminNav({ variant = "sidebar" }: { variant?: "sidebar" | "mobile" }) {
  const pathname = usePathname();

  if (variant === "mobile") {
    return (
      <nav
        aria-label="Admin sections"
        className="flex [scrollbar-width:none] gap-1 overflow-x-auto px-4 py-2 sm:px-6"
      >
        {groups
          .flatMap((group) => group.items)
          .map((item) => {
            const active = isActive(pathname, item.href, item.exact);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
                  active
                    ? "bg-bean-950 text-cream-50"
                    : "text-bean-500 hover:bg-cream-100 hover:text-bean-900",
                )}
              >
                <Icon className="size-3.5" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
      </nav>
    );
  }

  return (
    <nav aria-label="Admin sections" className="space-y-6 px-4">
      {groups.map((group) => (
        <div key={group.label}>
          <p className="text-cream-400/50 px-3 text-[0.6rem] font-bold tracking-[0.2em] uppercase">
            {group.label}
          </p>
          <ul className="mt-2 space-y-0.5">
            {group.items.map((item) => {
              const active = isActive(pathname, item.href, item.exact);
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                      active
                        ? "bg-cream-50/10 text-cream-50"
                        : "text-cream-200/65 hover:bg-cream-50/5 hover:text-cream-50",
                    )}
                  >
                    <Icon
                      className={cn(
                        "size-4 shrink-0",
                        active ? "text-copper-300" : "text-cream-300/45",
                      )}
                      aria-hidden="true"
                    />
                    {item.label}
                    {active ? (
                      <span className="bg-copper-400 ml-auto size-1.5 rounded-full" />
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
