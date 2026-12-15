"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Coffee,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShoppingBag,
  UserRound,
  X,
} from "lucide-react";

import { signOutAction } from "@/actions/auth";
import { buttonStyles } from "@/components/ui/button";
import { NAV_LINKS } from "@/lib/constants";
import { cn } from "@/lib/utils";

type MobileUser = {
  name: string;
  role: "CUSTOMER" | "ADMIN";
};

export function MobileNav({ user, cartCount }: { user: MobileUser | null; cartCount: number }) {
  const [openPath, setOpenPath] = useState<string | null>(null);
  const pathname = usePathname();
  const open = openPath === pathname;

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenPath(null);
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpenPath(pathname)}
        className="text-bean-700 hover:bg-cream-100 flex size-10 items-center justify-center rounded-full transition-colors lg:hidden"
        aria-label="Open menu"
        aria-expanded={open}
      >
        <Menu className="size-5" aria-hidden="true" />
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="bg-bean-950/40 absolute inset-0 cursor-default backdrop-blur-sm"
            onClick={() => setOpenPath(null)}
            aria-label="Close menu"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="bg-cream-50 shadow-lift absolute inset-y-0 right-0 flex w-[min(90vw,22rem)] flex-col"
          >
            <div className="border-bean-900/10 flex items-center justify-between border-b px-5 py-4">
              <span className="font-display text-lg font-semibold">Menu</span>
              <button
                type="button"
                onClick={() => setOpenPath(null)}
                className="text-bean-600 hover:bg-cream-100 flex size-9 items-center justify-center rounded-full"
                aria-label="Close menu"
              >
                <X className="size-5" />
              </button>
            </div>

            <nav aria-label="Mobile navigation" className="flex flex-col gap-0.5 px-3 py-4">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "rounded-xl px-3 py-2.5 text-[0.95rem] font-medium",
                    pathname.startsWith(link.href)
                      ? "bg-cream-100 text-bean-950"
                      : "text-bean-600 hover:bg-cream-100 hover:text-bean-950",
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="bg-bean-900/10 mx-4 h-px" />

            <div className="flex flex-col gap-0.5 px-3 py-4">
              <Link
                href="/cart"
                className="text-bean-700 hover:bg-cream-100 flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium"
              >
                <span className="flex items-center gap-2.5">
                  <ShoppingBag className="text-bean-400 size-4" aria-hidden="true" /> Your bag
                </span>
                <span className="text-bean-400 text-xs">{cartCount} items</span>
              </Link>

              {user ? (
                <>
                  <p className="text-bean-400 px-3 pt-3 pb-1 text-xs font-semibold tracking-wider uppercase">
                    {user.name}
                  </p>
                  <MobileLink href="/account" icon={<UserRound className="size-4" />}>
                    Account overview
                  </MobileLink>
                  <MobileLink href="/account/orders" icon={<Package className="size-4" />}>
                    Orders
                  </MobileLink>
                  <MobileLink href="/account/profiles" icon={<Coffee className="size-4" />}>
                    Coffee profiles
                  </MobileLink>
                  {user.role === "ADMIN" ? (
                    <MobileLink href="/admin" icon={<LayoutDashboard className="size-4" />}>
                      Admin dashboard
                    </MobileLink>
                  ) : null}
                  <form action={signOutAction} className="mt-1 px-1">
                    <button
                      type="submit"
                      className="text-bean-600 hover:bg-cream-100 flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm"
                    >
                      <LogOut className="size-4" aria-hidden="true" /> Sign out
                    </button>
                  </form>
                </>
              ) : (
                <div className="mt-3 grid gap-2 px-2">
                  <Link href="/login" className={buttonStyles({ variant: "outline" })}>
                    Sign in
                  </Link>
                  <Link href="/register" className={buttonStyles({ variant: "copper" })}>
                    Create account
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

function MobileLink({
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
      className="text-bean-600 hover:bg-cream-100 hover:text-bean-950 flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm"
    >
      <span className="text-bean-400" aria-hidden="true">
        {icon}
      </span>
      {children}
    </Link>
  );
}
