import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Info, TriangleAlert } from "lucide-react";

import { cn } from "@/lib/utils";

export function AdminPageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-5">
      <div className="max-w-2xl">
        {eyebrow ? (
          <p className="text-copper-600 text-[0.62rem] font-bold tracking-[0.2em] uppercase">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="mt-1.5 text-3xl leading-[1.08] text-balance sm:text-4xl">{title}</h1>
        {description ? (
          <p className="text-bean-500 mt-2 text-sm leading-relaxed text-pretty">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function AdminStat({
  label,
  value,
  hint,
  icon,
  tone = "cream",
}: {
  label: string;
  value: string;
  hint?: string;
  icon: ReactNode;
  tone?: "cream" | "dark" | "copper" | "sage";
}) {
  const tones = {
    cream: "border-bean-900/8 bg-white/60 text-bean-950",
    dark: "border-bean-950 bg-bean-950 text-cream-50",
    copper: "border-copper-200 bg-copper-50 text-bean-950",
    sage: "border-sage-200 bg-sage-50 text-bean-950",
  } as const;

  const iconTones = {
    cream: "bg-cream-100 text-copper-600",
    dark: "bg-cream-50/10 text-copper-300",
    copper: "bg-copper-100 text-copper-700",
    sage: "bg-sage-100 text-sage-700",
  } as const;

  return (
    <div className={cn("shadow-card rounded-2xl border p-4 sm:p-5", tones[tone])}>
      <div className="flex items-center justify-between gap-3">
        <p
          className={cn(
            "text-[0.62rem] font-semibold tracking-wider uppercase",
            tone === "dark" ? "text-cream-300/60" : "text-bean-400",
          )}
        >
          {label}
        </p>
        <span
          className={cn("flex size-8 items-center justify-center rounded-full", iconTones[tone])}
        >
          {icon}
        </span>
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
      {hint ? (
        <p
          className={cn(
            "mt-0.5 text-[0.65rem]",
            tone === "dark" ? "text-cream-300/50" : "text-bean-400",
          )}
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function AdminPanel({
  title,
  description,
  action,
  children,
  className,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "border-bean-900/8 shadow-card overflow-hidden rounded-3xl border bg-white/60",
        className,
      )}
    >
      {title ? (
        <div className="border-bean-900/8 flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
          <div>
            <h2 className="text-bean-950 text-base font-semibold">{title}</h2>
            {description ? <p className="text-bean-400 text-xs">{description}</p> : null}
          </div>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function AdminBanner({
  tone = "info",
  children,
}: {
  tone?: "info" | "success" | "danger";
  children: ReactNode;
}) {
  const styles = {
    info: "border-copper-200 bg-copper-50 text-bean-700",
    success: "border-sage-200 bg-sage-50 text-sage-800",
    danger: "border-red-200 bg-red-50 text-red-800",
  } as const;

  const Icon = tone === "danger" ? TriangleAlert : Info;

  return (
    <div
      className={cn("flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm", styles[tone])}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export function AdminPagination({
  basePath,
  page,
  pages,
  params = {},
}: {
  basePath: string;
  page: number;
  pages: number;
  params?: Record<string, string>;
}) {
  if (pages <= 1) return null;

  const href = (target: number) => {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value && key !== "page") search.set(key, value);
    }
    if (target > 1) search.set("page", String(target));
    const query = search.toString();
    return query ? `${basePath}?${query}` : basePath;
  };

  const numbers = Array.from({ length: pages }, (_, index) => index + 1).filter(
    (number) => number === 1 || number === pages || Math.abs(number - page) <= 1,
  );

  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-3 px-5 py-4">
      <p className="text-bean-400 text-xs">
        Page <span className="text-bean-700 font-semibold">{page}</span> of {pages}
      </p>
      <div className="flex items-center gap-1">
        <Link
          href={href(Math.max(1, page - 1))}
          aria-disabled={page === 1}
          className={cn(
            "text-bean-500 hover:bg-cream-100 flex size-8 items-center justify-center rounded-full transition-colors",
            page === 1 && "pointer-events-none opacity-35",
          )}
          aria-label="Previous page"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </Link>
        {numbers.map((number, index) => {
          const previous = numbers[index - 1];
          const gap = previous !== undefined && number - previous > 1;
          return (
            <span key={number} className="flex items-center gap-1">
              {gap ? <span className="text-bean-300 px-1 text-xs">…</span> : null}
              <Link
                href={href(number)}
                aria-current={number === page ? "page" : undefined}
                className={cn(
                  "flex size-8 items-center justify-center rounded-full text-xs font-semibold transition-colors",
                  number === page
                    ? "bg-bean-950 text-cream-50"
                    : "text-bean-500 hover:bg-cream-100",
                )}
              >
                {number}
              </Link>
            </span>
          );
        })}
        <Link
          href={href(Math.min(pages, page + 1))}
          aria-disabled={page === pages}
          className={cn(
            "text-bean-500 hover:bg-cream-100 flex size-8 items-center justify-center rounded-full transition-colors",
            page === pages && "pointer-events-none opacity-35",
          )}
          aria-label="Next page"
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </nav>
  );
}
