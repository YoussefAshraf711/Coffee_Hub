"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Coffee, LayoutDashboard, Package, Settings, UserRound } from "lucide-react";

import { cn } from "@/lib/utils";

const items = [
  { href: "/account", label: "Overview", icon: UserRound, exact: true },
  { href: "/account/orders", label: "Orders", icon: Package, exact: false },
  { href: "/account/profiles", label: "Coffee profiles", icon: Coffee, exact: false },
  { href: "/account/notifications", label: "Notifications", icon: Bell, exact: false },
  { href: "/account/settings", label: "Settings", icon: Settings, exact: false },
] as const;

export function AccountNav({ isAdmin, unreadCount }: { isAdmin: boolean; unreadCount: number }) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Account navigation"
      className="no-scrollbar flex gap-1 overflow-x-auto lg:flex-col"
    >
      {items.map((item) => {
        const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-bean-950 text-cream-50"
                : "text-bean-600 hover:bg-cream-100 hover:text-bean-950",
            )}
          >
            <item.icon className="size-4" aria-hidden="true" />
            <span>{item.label}</span>
            {item.href === "/account/notifications" && unreadCount > 0 ? (
              <span
                className={cn(
                  "ml-auto flex min-w-5 items-center justify-center rounded-full px-1.5 text-[0.62rem] leading-5 font-bold",
                  active ? "bg-copper-500 text-cream-50" : "bg-copper-100 text-copper-700",
                )}
              >
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            ) : null}
          </Link>
        );
      })}

      {isAdmin ? (
        <Link
          href="/admin"
          className="text-bean-600 hover:bg-cream-100 hover:text-bean-950 lg:border-bean-900/10 flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors lg:mt-2 lg:border-t lg:pt-4"
        >
          <LayoutDashboard className="size-4" aria-hidden="true" />
          Admin panel
        </Link>
      ) : null}
    </nav>
  );
}
