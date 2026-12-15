"use client";

import Link from "next/link";
import { ChevronDown, Coffee, LayoutDashboard, LogOut, Package, UserRound } from "lucide-react";

import { signOutAction } from "@/actions/auth";
import { cn } from "@/lib/utils";

type MenuUser = {
  name: string;
  role: "CUSTOMER" | "ADMIN";
};

export function AccountMenu({ user }: { user: MenuUser }) {
  return (
    <details className="group relative">
      <summary
        className={cn(
          "text-bean-700 hover:bg-cream-100 hover:text-bean-950 flex h-10 cursor-pointer list-none items-center gap-2 rounded-full px-2.5 text-sm font-medium transition-colors",
          "[&::-webkit-details-marker]:hidden",
        )}
        aria-label="Account menu"
      >
        <span className="bg-bean-950 text-cream-50 flex size-8 items-center justify-center rounded-full text-xs font-semibold">
          {user.name
            .split(/\s+/)
            .slice(0, 2)
            .map((part) => part[0]?.toUpperCase())
            .join("")}
        </span>
        <span className="hidden max-w-24 truncate lg:inline">{user.name.split(" ")[0]}</span>
        <ChevronDown
          className="text-bean-400 size-3.5 transition-transform group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>

      <div className="border-bean-900/10 bg-cream-50 shadow-lift absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-2xl border p-1.5">
        <div className="px-3 py-2">
          <p className="text-bean-950 truncate text-sm font-semibold">{user.name}</p>
          <p className="text-bean-400 text-xs">
            {user.role === "ADMIN" ? "Administrator" : "Customer"}
          </p>
        </div>
        <div className="bg-bean-900/10 my-1 h-px" />
        <MenuLink href="/account" icon={<UserRound className="size-4" />}>
          Account overview
        </MenuLink>
        <MenuLink href="/account/orders" icon={<Package className="size-4" />}>
          Orders
        </MenuLink>
        <MenuLink href="/account/profiles" icon={<Coffee className="size-4" />}>
          Coffee profiles
        </MenuLink>
        {user.role === "ADMIN" ? (
          <MenuLink href="/admin" icon={<LayoutDashboard className="size-4" />}>
            Admin dashboard
          </MenuLink>
        ) : null}
        <div className="bg-bean-900/10 my-1 h-px" />
        <form action={signOutAction}>
          <button
            type="submit"
            className="text-bean-600 hover:bg-cream-100 hover:text-bean-950 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm transition-colors"
          >
            <LogOut className="size-4" aria-hidden="true" />
            Sign out
          </button>
        </form>
      </div>
    </details>
  );
}

function MenuLink({
  href,
  icon,
  children,
}: {
  href: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="text-bean-600 hover:bg-cream-100 hover:text-bean-950 flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors"
    >
      <span className="text-bean-400" aria-hidden="true">
        {icon}
      </span>
      {children}
    </Link>
  );
}
