import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export type BadgeTone = "neutral" | "copper" | "sage" | "dark" | "outline" | "gold" | "danger";

const tones: Record<BadgeTone, string> = {
  neutral: "bg-cream-100 text-bean-700 ring-bean-900/10",
  copper: "bg-copper-50 text-copper-700 ring-copper-600/15",
  sage: "bg-sage-50 text-sage-700 ring-sage-600/20",
  dark: "bg-bean-950 text-cream-100 ring-bean-950",
  outline: "bg-transparent text-bean-600 ring-bean-900/15",
  gold: "bg-gold-100 text-yellow-900 ring-yellow-800/15",
  danger: "bg-red-50 text-red-800 ring-red-700/15",
};

export function Badge({
  tone = "neutral",
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.7rem] font-semibold tracking-wide uppercase ring-1 ring-inset",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
