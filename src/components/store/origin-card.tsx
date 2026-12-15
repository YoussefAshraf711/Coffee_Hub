import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { cn } from "@/lib/utils";

type OriginCardData = {
  slug: string;
  country: string;
  region: string | null;
  summary: string;
  accent: string;
  acidity: number;
  body: number;
  _count: { products: number };
};

export function OriginCard({
  origin,
  className,
  compact = false,
}: {
  origin: OriginCardData;
  className?: string;
  compact?: boolean;
}) {
  return (
    <Link
      href={`/coffee-hub/origins/${origin.slug}`}
      className={cn(
        "group border-bean-900/8 shadow-card hover:shadow-lift relative flex flex-col overflow-hidden rounded-3xl border bg-white/50 p-6 transition-all duration-300 hover:-translate-y-1",
        className,
      )}
    >
      <div
        className="absolute -top-20 -right-16 size-48 rounded-full opacity-[0.14] blur-2xl transition-opacity group-hover:opacity-25"
        style={{ backgroundColor: origin.accent }}
      />

      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-bean-400 text-[0.68rem] font-semibold tracking-[0.2em] uppercase">
            {origin.region ?? "Single origin"}
          </p>
          <h3 className="mt-1 text-2xl">{origin.country}</h3>
        </div>
        <span
          className="text-cream-50 flex size-10 shrink-0 items-center justify-center rounded-full shadow-sm"
          style={{ backgroundColor: origin.accent }}
        >
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </span>
      </div>

      <p
        className={cn(
          "text-bean-500 mt-3 text-sm leading-relaxed text-pretty",
          compact && "line-clamp-2",
        )}
      >
        {origin.summary}
      </p>

      <div className="mt-auto grid grid-cols-2 gap-4 pt-6">
        <Meter label="Acidity" value={origin.acidity} color={origin.accent} />
        <Meter label="Body" value={origin.body} color={origin.accent} />
      </div>

      <div className="border-bean-900/8 text-bean-400 mt-4 flex items-center justify-between border-t pt-3 text-xs">
        <span>
          {origin._count.products} {origin._count.products === 1 ? "coffee" : "coffees"}
        </span>
        <span className="text-copper-600 group-hover:text-copper-700 font-medium transition-colors">
          Explore origin
        </span>
      </div>
    </Link>
  );
}

function Meter({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div>
      <div className="text-bean-400 flex items-center justify-between text-[0.68rem] font-medium tracking-wide uppercase">
        <span>{label}</span>
        <span className="text-bean-600">{value}/5</span>
      </div>
      <div className="mt-1.5 flex gap-1" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((step) => (
          <span
            key={step}
            className="h-1 flex-1 rounded-full"
            style={{ backgroundColor: step <= value ? color : "#e9dfcd" }}
          />
        ))}
      </div>
    </div>
  );
}
