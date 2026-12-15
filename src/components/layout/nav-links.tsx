"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { NAV_LINKS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function NavLinks({ className }: { className?: string }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Main navigation" className={cn("flex items-center gap-1", className)}>
      {NAV_LINKS.map((link) => {
        const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
              active ? "text-bean-950" : "text-bean-500 hover:bg-cream-100 hover:text-bean-900",
            )}
          >
            {link.label}
            {active ? (
              <span className="bg-copper-500 absolute inset-x-3.5 -bottom-0.5 h-0.5 rounded-full" />
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
