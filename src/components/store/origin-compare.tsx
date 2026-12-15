"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Minus, Plus, Scale } from "lucide-react";

import { buttonStyles } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type CompareOrigin = {
  slug: string;
  country: string;
  region: string | null;
  summary: string;
  acidity: number;
  body: number;
  accent: string;
  flavorNotes: { name: string; color: string }[];
  products: { name: string; slug: string; roastLevel: string }[];
};

function bestFor(origin: CompareOrigin): string {
  if (origin.acidity >= 4 && origin.body <= 3) return "Filter, pour-over, black coffee";
  if (origin.body >= 4 && origin.acidity <= 3) return "Espresso, milk drinks, cold brew";
  if (origin.body >= 4) return "Espresso and milk, or a rich filter";
  return "A flexible all-rounder";
}

export function OriginCompare({
  origins,
  initialSlugs,
}: {
  origins: CompareOrigin[];
  initialSlugs: string[];
}) {
  const validInitial = initialSlugs.filter((slug) =>
    origins.some((origin) => origin.slug === slug),
  );
  const [selected, setSelected] = useState<string[]>(
    validInitial.length >= 1
      ? validInitial.slice(0, 4)
      : origins.slice(0, 2).map((origin) => origin.slug),
  );

  const selectedOrigins = useMemo(
    () => origins.filter((origin) => selected.includes(origin.slug)),
    [origins, selected],
  );

  function toggle(slug: string) {
    setSelected((current) => {
      if (current.includes(slug)) return current.filter((value) => value !== slug);
      if (current.length >= 4) return current;
      return [...current, slug];
    });
  }

  return (
    <div>
      <div className="border-bean-900/8 shadow-card rounded-3xl border bg-white/55 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Scale className="text-copper-600 size-4" aria-hidden="true" />
            Choose 2–4 origins
          </h2>
          <div className="text-bean-400 flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => setSelected(origins.slice(0, 2).map((origin) => origin.slug))}
              className="hover:bg-cream-100 hover:text-bean-800 rounded-full px-3 py-1.5 font-medium transition-colors"
            >
              Reset
            </button>
            <span>{selected.length}/4 selected</span>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {origins.map((origin) => {
            const active = selected.includes(origin.slug);
            const disabled = !active && selected.length >= 4;
            return (
              <button
                key={origin.slug}
                type="button"
                onClick={() => toggle(origin.slug)}
                disabled={disabled}
                aria-pressed={active}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors",
                  active
                    ? "border-bean-950 bg-bean-950 text-cream-50"
                    : "border-bean-900/15 bg-cream-50 text-bean-600 hover:border-bean-900/30",
                  disabled && "cursor-not-allowed opacity-40",
                )}
              >
                <span
                  className="size-2 rounded-full"
                  style={{ backgroundColor: origin.accent }}
                  aria-hidden="true"
                />
                {origin.country}
                {active ? (
                  <Check className="size-3.5" aria-hidden="true" />
                ) : (
                  <Plus className="text-bean-300 size-3.5" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {selectedOrigins.length < 2 ? (
        <div className="border-bean-900/15 bg-cream-50/60 mt-6 rounded-3xl border border-dashed px-6 py-12 text-center">
          <p className="font-display text-bean-950 text-xl">Pick at least two origins</p>
          <p className="text-bean-500 mx-auto mt-2 max-w-md text-sm">
            Comparison works best side by side. Select another origin above to see how acidity,
            body, and flavor differ.
          </p>
        </div>
      ) : (
        <div className="border-bean-900/8 shadow-card mt-6 overflow-x-auto rounded-3xl border bg-white/55">
          <table className="w-full min-w-[43rem] border-collapse text-left">
            <caption className="sr-only">
              Side-by-side comparison of selected coffee origins
            </caption>
            <thead>
              <tr>
                <th scope="col" className="border-bean-900/10 w-40 border-b px-5 py-5 align-bottom">
                  <span className="text-bean-400 text-[0.62rem] font-semibold tracking-[0.18em] uppercase">
                    Compare
                  </span>
                </th>
                {selectedOrigins.map((origin) => (
                  <th
                    key={origin.slug}
                    scope="col"
                    className="border-bean-900/10 border-b border-l px-5 py-5 align-bottom"
                  >
                    <span
                      className="block size-2.5 rounded-full"
                      style={{ backgroundColor: origin.accent }}
                    />
                    <span className="font-display text-bean-950 mt-2 block text-2xl font-medium">
                      {origin.country}
                    </span>
                    <span className="text-bean-400 mt-0.5 block text-xs font-normal">
                      {origin.region ?? "Single origin"}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-sm">
              <Row label="In one line">
                {selectedOrigins.map((origin) => (
                  <Cell key={origin.slug}>{origin.summary}</Cell>
                ))}
              </Row>
              <Row label="Acidity">
                {selectedOrigins.map((origin) => (
                  <Cell key={origin.slug}>
                    <Meter value={origin.acidity} color={origin.accent} />
                  </Cell>
                ))}
              </Row>
              <Row label="Body">
                {selectedOrigins.map((origin) => (
                  <Cell key={origin.slug}>
                    <Meter value={origin.body} color={origin.accent} />
                  </Cell>
                ))}
              </Row>
              <Row label="Flavor notes">
                {selectedOrigins.map((origin) => (
                  <Cell key={origin.slug}>
                    <ul className="flex flex-wrap gap-1.5">
                      {origin.flavorNotes.map((note) => (
                        <li
                          key={note.name}
                          className="text-bean-600 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[0.68rem] font-medium"
                          style={{ backgroundColor: `${note.color}14` }}
                        >
                          <span
                            className="size-1 rounded-full"
                            style={{ backgroundColor: note.color }}
                            aria-hidden="true"
                          />
                          {note.name}
                        </li>
                      ))}
                    </ul>
                  </Cell>
                ))}
              </Row>
              <Row label="Best for">
                {selectedOrigins.map((origin) => (
                  <Cell key={origin.slug}>
                    <span className="text-bean-600 text-xs leading-relaxed">{bestFor(origin)}</span>
                  </Cell>
                ))}
              </Row>
              <Row label="On the shelf">
                {selectedOrigins.map((origin) => (
                  <Cell key={origin.slug}>
                    {origin.products.length > 0 ? (
                      <ul className="space-y-1.5">
                        {origin.products.slice(0, 3).map((product) => (
                          <li key={product.slug}>
                            <Link
                              href={`/products/${product.slug}`}
                              className="text-bean-600 hover:text-copper-700 text-xs font-medium hover:underline"
                            >
                              {product.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <Minus className="text-bean-300 size-4" aria-label="No coffees in stock" />
                    )}
                  </Cell>
                ))}
              </Row>
              <Row label="" last>
                {selectedOrigins.map((origin) => (
                  <Cell key={origin.slug}>
                    <Link
                      href={`/coffee-hub/origins/${origin.slug}`}
                      className="text-copper-700 inline-flex items-center gap-1 text-xs font-semibold hover:underline"
                    >
                      Explore {origin.country}
                      <ArrowRight className="size-3" aria-hidden="true" />
                    </Link>
                  </Cell>
                ))}
              </Row>
            </tbody>
          </table>
        </div>
      )}

      <div className="bg-bean-950 text-cream-100 mt-8 flex flex-wrap items-center justify-between gap-4 rounded-3xl px-6 py-5">
        <p className="text-cream-200/75 max-w-md text-sm leading-relaxed">
          Still torn? The Brew Wizard turns your equipment and taste into one concrete bag.
        </p>
        <Link href="/wizard" className={buttonStyles({ variant: "copper", size: "sm" })}>
          Take the wizard
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

function Row({
  label,
  children,
  last = false,
}: {
  label: string;
  children: React.ReactNode;
  last?: boolean;
}) {
  return (
    <tr>
      <th
        scope="row"
        className={cn(
          "bg-cream-100/50 text-bean-400 px-5 py-4 text-left align-top text-[0.65rem] font-semibold tracking-wider uppercase",
          !last && "border-bean-900/10 border-b",
        )}
      >
        {label}
      </th>
      {children}
    </tr>
  );
}

function Cell({ children }: { children: React.ReactNode }) {
  return <td className="border-bean-900/10 border-b border-l px-5 py-4 align-top">{children}</td>;
}

function Meter({ value, color }: { value: number; color: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex gap-1" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((step) => (
          <span
            key={step}
            className="h-1.5 w-4 rounded-full"
            style={{ backgroundColor: step <= value ? color : "#e9dfcd" }}
          />
        ))}
      </div>
      <span className="text-bean-500 text-xs font-medium">{value}/5</span>
    </div>
  );
}
