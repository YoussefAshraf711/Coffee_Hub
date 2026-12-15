import { Coffee, CupSoda, Droplets, Flame, Snowflake, Timer } from "lucide-react";

import { cn } from "@/lib/utils";

type BrewMethod = {
  slug: string;
  name: string;
  description: string;
  waterTempC: number;
  ratio: string;
  extractionTime: string;
};

const icons: Record<string, React.ComponentType<{ className?: string }>> = {
  espresso: Coffee,
  v60: Droplets,
  "moka-pot": Flame,
  "turkish-cezve": Timer,
  "french-press": CupSoda,
  "cold-brew": Snowflake,
};

export function brewIcon(slug: string) {
  return icons[slug] ?? Coffee;
}

function BrewIcon({ slug, className }: { slug: string; className?: string }) {
  switch (slug) {
    case "espresso":
      return <Coffee className={className} aria-hidden="true" />;
    case "v60":
      return <Droplets className={className} aria-hidden="true" />;
    case "moka-pot":
      return <Flame className={className} aria-hidden="true" />;
    case "turkish-cezve":
      return <Timer className={className} aria-hidden="true" />;
    case "french-press":
      return <CupSoda className={className} aria-hidden="true" />;
    case "cold-brew":
      return <Snowflake className={className} aria-hidden="true" />;
    default:
      return <Coffee className={className} aria-hidden="true" />;
  }
}

export function BrewMethodCard({ method, className }: { method: BrewMethod; className?: string }) {
  return (
    <div
      className={cn(
        "border-bean-900/8 shadow-card flex snap-start flex-col rounded-3xl border bg-white/50 p-5",
        className,
      )}
    >
      <span className="bg-cream-100 text-copper-600 flex size-10 items-center justify-center rounded-full">
        <BrewIcon slug={method.slug} className="size-5" />
      </span>
      <h3 className="mt-4 text-lg">{method.name}</h3>
      <p className="text-bean-500 mt-1.5 line-clamp-3 text-sm leading-relaxed">
        {method.description}
      </p>
      <dl className="border-bean-900/8 mt-4 grid grid-cols-3 gap-2 border-t pt-3 text-[0.68rem]">
        <div>
          <dt className="text-bean-400 tracking-wide uppercase">Water</dt>
          <dd className="text-bean-700 mt-0.5 font-semibold">{method.waterTempC}°C</dd>
        </div>
        <div>
          <dt className="text-bean-400 tracking-wide uppercase">Ratio</dt>
          <dd className="text-bean-700 mt-0.5 font-semibold">{method.ratio}</dd>
        </div>
        <div>
          <dt className="text-bean-400 tracking-wide uppercase">Time</dt>
          <dd className="text-bean-700 mt-0.5 font-semibold">{method.extractionTime}</dd>
        </div>
      </dl>
    </div>
  );
}
