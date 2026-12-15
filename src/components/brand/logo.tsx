import Link from "next/link";

import { cn } from "@/lib/utils";

export function BeanMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={cn("size-9", className)} aria-hidden="true" fill="none">
      <circle cx="24" cy="24" r="23" className="fill-bean-950" />
      <ellipse
        cx="24"
        cy="24"
        rx="11.5"
        ry="15.5"
        transform="rotate(32 24 24)"
        className="fill-cream-100"
      />
      <path
        d="M17 12.5c6.5 5 8.5 18 3.5 25.5"
        className="stroke-bean-950"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="36.5" cy="12" r="2" className="fill-copper-500" />
    </svg>
  );
}

export function Logo({
  className,
  inverted = false,
  href = "/",
}: {
  className?: string;
  inverted?: boolean;
  href?: string;
}) {
  return (
    <Link
      href={href}
      className={cn("group inline-flex items-center gap-3", className)}
      aria-label="Coffee Hub — home"
    >
      <BeanMark className="size-9 transition-transform duration-300 group-hover:-rotate-6" />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display text-[1.35rem] font-semibold tracking-tight",
            inverted ? "text-cream-50" : "text-bean-950",
          )}
        >
          Coffee Hub
        </span>
        <span
          className={cn(
            "mt-1 text-[0.58rem] font-semibold tracking-[0.28em] uppercase",
            inverted ? "text-cream-300" : "text-bean-400",
          )}
        >
          Specialty Roastery
        </span>
      </span>
    </Link>
  );
}
