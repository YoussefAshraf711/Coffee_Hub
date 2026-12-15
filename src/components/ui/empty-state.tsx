import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "border-bean-900/15 bg-cream-50/60 flex flex-col items-center justify-center rounded-3xl border border-dashed px-6 py-16 text-center",
        className,
      )}
    >
      {icon ? (
        <div className="bg-cream-100 text-copper-600 mb-4 flex size-12 items-center justify-center rounded-full">
          {icon}
        </div>
      ) : null}
      <h3 className="text-xl text-balance">{title}</h3>
      {description ? (
        <p className="text-bean-500 mt-2 max-w-md text-sm leading-relaxed text-pretty">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
