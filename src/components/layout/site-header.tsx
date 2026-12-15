import Link from "next/link";
import { Search, ShoppingBag, UserRound } from "lucide-react";

import { AccountMenu } from "@/components/layout/account-menu";
import { MobileNav } from "@/components/layout/mobile-nav";
import { NavLinks } from "@/components/layout/nav-links";
import { Logo } from "@/components/brand/logo";
import { buttonStyles } from "@/components/ui/button";

type HeaderUser = {
  name: string;
  role: "CUSTOMER" | "ADMIN";
};

export function SiteHeader({ user, cartCount }: { user: HeaderUser | null; cartCount: number }) {
  return (
    <header className="sticky top-0 z-40">
      <div className="bg-bean-950 text-cream-100">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-2 text-[0.7rem] tracking-wide sm:px-6 lg:px-8">
          <p className="truncate">
            Free shipping on orders over $60 · Roasted in Portland, shipped fresh
          </p>
          <p className="text-cream-300 hidden shrink-0 sm:block">Small batches, big flavour</p>
        </div>
      </div>

      <div className="border-bean-900/10 bg-cream-50/90 border-b backdrop-blur-xl">
        <div className="mx-auto flex h-[4.5rem] w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <MobileNav user={user} cartCount={cartCount} />
            <Logo />
          </div>

          <NavLinks className="hidden lg:flex" />

          <div className="flex items-center gap-1 sm:gap-2">
            <Link
              href="/products"
              className="text-bean-600 hover:bg-cream-100 hover:text-bean-950 flex size-10 items-center justify-center rounded-full transition-colors"
              aria-label="Search the shop"
            >
              <Search className="size-[1.15rem]" aria-hidden="true" />
            </Link>

            {user ? (
              <AccountMenu user={user} />
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                <Link href="/login" className={buttonStyles({ variant: "ghost", size: "sm" })}>
                  Sign in
                </Link>
                <Link href="/register" className={buttonStyles({ variant: "primary", size: "sm" })}>
                  Join
                </Link>
              </div>
            )}

            {!user ? (
              <Link
                href="/login"
                className="text-bean-600 hover:bg-cream-100 flex size-10 items-center justify-center rounded-full transition-colors sm:hidden"
                aria-label="Sign in"
              >
                <UserRound className="size-[1.15rem]" aria-hidden="true" />
              </Link>
            ) : null}

            <Link
              href="/cart"
              className="text-bean-700 hover:bg-cream-100 hover:text-bean-950 relative flex size-10 items-center justify-center rounded-full transition-colors"
              aria-label={`Shopping bag, ${cartCount} ${cartCount === 1 ? "item" : "items"}`}
            >
              <ShoppingBag className="size-[1.15rem]" aria-hidden="true" />
              {cartCount > 0 ? (
                <span className="bg-copper-600 text-cream-50 absolute -top-0.5 -right-0.5 flex min-w-4.5 items-center justify-center rounded-full px-1 text-[0.62rem] leading-4 font-bold">
                  {cartCount > 9 ? "9+" : cartCount}
                </span>
              ) : null}
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
