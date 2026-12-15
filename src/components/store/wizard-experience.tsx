"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Coffee,
  CupSoda,
  Droplets,
  Flame,
  RotateCcw,
  ShoppingBag,
  Snowflake,
  Sparkles,
  Timer,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";

import { addToCartAction } from "@/actions/cart";
import { ProductBag } from "@/components/store/product-bag";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import {
  DRINK_STYLE_LABELS,
  FLAVOR_PREF_LABELS,
  GRIND_META,
  ROAST_META,
  type DrinkStyle,
  type FlavorPref,
  type GrindSize,
  type RoastLevel,
} from "@/lib/constants";
import { initialActionResult } from "@/lib/forms";
import { formatMoney } from "@/lib/format";
import { findWizardRule } from "@/lib/wizard";
import { cn } from "@/lib/utils";

type BrewMethodView = {
  id: number;
  slug: string;
  name: string;
  description: string;
  waterTempC: number;
  ratio: string;
  extractionTime: string;
};

type WizardProduct = {
  id: number;
  slug: string;
  name: string;
  description: string;
  pricePer250gCents: number;
  roastLevel: RoastLevel;
  isFeatured: boolean;
  origin: { country: string; region: string | null; accent: string; slug: string };
  flavorNotes: { name: string; color: string }[];
  rating: { average: number; count: number };
};

type WizardRuleView = {
  id: number;
  brewMethodId: number;
  drinkStyle: DrinkStyle;
  flavorPref: FlavorPref;
  origin: {
    country: string;
    slug: string;
    summary: string;
    acidity: number;
    body: number;
    accent: string;
  };
  product: WizardProduct | null;
  roastLevel: RoastLevel;
  grindSize: GrindSize;
  rationale: string;
};

type Answers = {
  brewMethodId?: number;
  drinkStyle?: DrinkStyle;
  flavorPref?: FlavorPref;
};

const brewIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  espresso: Coffee,
  v60: Droplets,
  "moka-pot": Flame,
  "turkish-cezve": Timer,
  "french-press": CupSoda,
  "cold-brew": Snowflake,
};

const TOTAL_STEPS = 3;

export function WizardExperience({
  brewMethods,
  rules,
  products,
}: {
  brewMethods: BrewMethodView[];
  rules: WizardRuleView[];
  products: WizardProduct[];
}) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});

  const selectedMethod = brewMethods.find((method) => method.id === answers.brewMethodId) ?? null;
  const selectedRule = useMemo(() => {
    if (
      answers.brewMethodId === undefined ||
      answers.drinkStyle === undefined ||
      answers.flavorPref === undefined
    ) {
      return null;
    }
    return findWizardRule(rules, {
      brewMethodId: answers.brewMethodId,
      drinkStyle: answers.drinkStyle,
      flavorPref: answers.flavorPref,
    });
  }, [answers, rules]);

  const fallbackProduct = useMemo(() => {
    if (selectedRule?.product) return selectedRule.product;
    if (selectedRule) {
      return products.find((product) => product.origin.slug === selectedRule.origin.slug) ?? null;
    }
    return null;
  }, [products, selectedRule]);

  function next() {
    setStep((current) => Math.min(current + 1, TOTAL_STEPS - 1));
  }

  function back() {
    setStep((current) => Math.max(current - 1, 0));
  }

  function retake() {
    setAnswers({});
    setStep(0);
  }

  if (step === TOTAL_STEPS) {
    return (
      <WizardResult
        answers={answers}
        rule={selectedRule}
        product={fallbackProduct}
        method={selectedMethod}
        onRetake={retake}
        onEdit={(target) => setStep(target)}
      />
    );
  }

  const canContinue =
    (step === 0 && answers.brewMethodId !== undefined) ||
    (step === 1 && answers.drinkStyle !== undefined) ||
    (step === 2 && answers.flavorPref !== undefined);

  return (
    <div className="grid gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:items-start">
      <div className="border-bean-900/8 shadow-card rounded-3xl border bg-white/60 p-6 sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <p className="text-copper-600 text-[0.65rem] font-bold tracking-[0.2em] uppercase">
            Question {step + 1} of {TOTAL_STEPS}
          </p>
          <div className="flex gap-1.5" aria-hidden="true">
            {Array.from({ length: TOTAL_STEPS }, (_, index) => (
              <span
                key={index}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  index === step
                    ? "bg-copper-600 w-8"
                    : index < step
                      ? "bg-sage-500 w-4"
                      : "bg-cream-300 w-4",
                )}
              />
            ))}
          </div>
        </div>

        {step === 0 ? (
          <div className="mt-4">
            <h2 className="text-2xl text-balance sm:text-3xl">
              Which brewing tool do you reach for?
            </h2>
            <p className="text-bean-500 mt-2 text-sm leading-relaxed">
              Pick the one you use most. The wizard matches the grind to the tool, not the other way
              around.
            </p>

            <div
              className="mt-6 grid gap-3 sm:grid-cols-2"
              role="radiogroup"
              aria-label="Brewing tool"
            >
              {brewMethods.map((method) => {
                const Icon = brewIcons[method.slug] ?? Coffee;
                const active = answers.brewMethodId === method.id;
                return (
                  <button
                    key={method.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() =>
                      setAnswers((current) => ({ ...current, brewMethodId: method.id }))
                    }
                    className={cn(
                      "flex items-start gap-3 rounded-2xl border p-4 text-left transition-all",
                      active
                        ? "border-copper-500 bg-copper-50 ring-copper-500/20 ring-2"
                        : "border-bean-900/10 bg-cream-50/60 hover:border-bean-900/25 hover:bg-cream-50",
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full",
                        active ? "bg-copper-600 text-cream-50" : "bg-cream-100 text-bean-500",
                      )}
                    >
                      <Icon className="size-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="text-bean-950 flex items-center gap-1.5 text-sm font-semibold">
                        {method.name}
                        {active ? (
                          <Check className="text-copper-600 size-3.5" aria-hidden="true" />
                        ) : null}
                      </span>
                      <span className="text-bean-400 mt-0.5 line-clamp-2 block text-[0.7rem] leading-relaxed">
                        {method.description}
                      </span>
                      <span className="text-bean-400 mt-1.5 block text-[0.62rem] font-medium">
                        {method.waterTempC}°C · {method.ratio} · {method.extractionTime}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {step === 1 ? (
          <div className="mt-4">
            <h2 className="text-2xl text-balance sm:text-3xl">How do you take it?</h2>
            <p className="text-bean-500 mt-2 text-sm leading-relaxed">
              Milk softens acidity and amplifies body. The recommendation changes accordingly.
            </p>

            <div
              className="mt-6 grid gap-3 sm:grid-cols-2"
              role="radiogroup"
              aria-label="Drink style"
            >
              {[
                {
                  value: "BLACK" as const,
                  title: "Black",
                  text: "Filter, pour-over, espresso, or long black. You want the origin up front.",
                  emoji: "☕",
                },
                {
                  value: "WITH_MILK" as const,
                  title: "With milk",
                  text: "Flat white, cappuccino, latte, or a splash at home. Body and sweetness matter.",
                  emoji: "🥛",
                },
              ].map((option) => {
                const active = answers.drinkStyle === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() =>
                      setAnswers((current) => ({ ...current, drinkStyle: option.value }))
                    }
                    className={cn(
                      "flex flex-col rounded-2xl border p-5 text-left transition-all",
                      active
                        ? "border-copper-500 bg-copper-50 ring-copper-500/20 ring-2"
                        : "border-bean-900/10 bg-cream-50/60 hover:border-bean-900/25 hover:bg-cream-50",
                    )}
                  >
                    <span className="text-3xl" aria-hidden="true">
                      {option.emoji}
                    </span>
                    <span className="text-bean-950 mt-3 flex items-center gap-1.5 text-lg font-semibold">
                      {option.title}
                      {active ? (
                        <Check className="text-copper-600 size-4" aria-hidden="true" />
                      ) : null}
                    </span>
                    <span className="text-bean-500 mt-1 text-xs leading-relaxed">
                      {option.text}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="mt-4">
            <h2 className="text-2xl text-balance sm:text-3xl">Which direction feels right?</h2>
            <p className="text-bean-500 mt-2 text-sm leading-relaxed">
              There is no wrong answer. This simply decides whether we lean bright or comforting.
            </p>

            <div
              className="mt-6 grid gap-3 sm:grid-cols-2"
              role="radiogroup"
              aria-label="Flavor preference"
            >
              {[
                {
                  value: "FRUITY_ACIDIC" as const,
                  title: "Fruity & acidic",
                  text: "Berries, citrus, stone fruit, jasmine, tea-like clarity.",
                  color: "#c2452d",
                  icon: Sparkles,
                },
                {
                  value: "CLASSIC" as const,
                  title: "Classic & comforting",
                  text: "Chocolate, caramel, nuts, brown sugar, a rounder finish.",
                  color: "#8b5e3c",
                  icon: Coffee,
                },
              ].map((option) => {
                const active = answers.flavorPref === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() =>
                      setAnswers((current) => ({ ...current, flavorPref: option.value }))
                    }
                    className={cn(
                      "flex flex-col rounded-2xl border p-5 text-left transition-all",
                      active
                        ? "border-copper-500 bg-copper-50 ring-copper-500/20 ring-2"
                        : "border-bean-900/10 bg-cream-50/60 hover:border-bean-900/25 hover:bg-cream-50",
                    )}
                  >
                    <span
                      className="text-cream-50 flex size-10 items-center justify-center rounded-full"
                      style={{ backgroundColor: option.color }}
                    >
                      <option.icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="text-bean-950 mt-3 flex items-center gap-1.5 text-lg font-semibold">
                      {option.title}
                      {active ? (
                        <Check className="text-copper-600 size-4" aria-hidden="true" />
                      ) : null}
                    </span>
                    <span className="text-bean-500 mt-1 text-xs leading-relaxed">
                      {option.text}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        <div className="border-bean-900/10 mt-7 flex items-center justify-between gap-3 border-t pt-5">
          <button
            type="button"
            onClick={back}
            disabled={step === 0}
            className={buttonStyles({ variant: "ghost", size: "sm", className: "gap-1.5" })}
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back
          </button>

          {step < TOTAL_STEPS - 1 ? (
            <button
              type="button"
              onClick={next}
              disabled={!canContinue}
              className={buttonStyles({ size: "md", className: "gap-2" })}
            >
              Continue
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStep(TOTAL_STEPS)}
              disabled={!canContinue}
              className={buttonStyles({ variant: "copper", size: "md", className: "gap-2" })}
            >
              <Wand2 className="size-4" aria-hidden="true" />
              Reveal my coffee
            </button>
          )}
        </div>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-32">
        <div className="border-bean-900/8 bg-cream-100/70 rounded-3xl border p-5">
          <h2 className="text-bean-900 text-sm font-semibold">Your answers</h2>
          <dl className="mt-3 space-y-2.5 text-sm">
            <AnswerRow label="Brewer" value={selectedMethod?.name} onClick={() => setStep(0)} />
            <AnswerRow
              label="Drink"
              value={answers.drinkStyle ? DRINK_STYLE_LABELS[answers.drinkStyle] : undefined}
              onClick={() => setStep(1)}
            />
            <AnswerRow
              label="Flavor"
              value={answers.flavorPref ? FLAVOR_PREF_LABELS[answers.flavorPref] : undefined}
              onClick={() => setStep(2)}
            />
          </dl>
        </div>

        <div className="bg-bean-950 text-cream-100 rounded-3xl p-5">
          <p className="text-copper-300 flex items-center gap-2 text-[0.62rem] font-bold tracking-[0.18em] uppercase">
            <Sparkles className="size-3.5" aria-hidden="true" />
            Rule-based, not magic
          </p>
          <p className="text-cream-200/70 mt-2 text-xs leading-relaxed">
            Your three answers map to one of 24 hand-written rules. Each rule fixes the origin,
            roast, and grind — so the result is explainable, fast, and consistent.
          </p>
        </div>
      </aside>
    </div>
  );
}

function AnswerRow({
  label,
  value,
  onClick,
}: {
  label: string;
  value?: string;
  onClick: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-bean-400">{label}</dt>
      <dd>
        <button
          type="button"
          onClick={onClick}
          className={cn(
            "rounded-full px-2 py-0.5 text-xs font-medium transition-colors",
            value
              ? "bg-cream-50 text-bean-800 hover:bg-cream-200"
              : "text-bean-300 hover:text-bean-500",
          )}
        >
          {value ?? "Not answered"}
        </button>
      </dd>
    </div>
  );
}

function WizardResult({
  answers,
  rule,
  product,
  method,
  onRetake,
  onEdit,
}: {
  answers: Answers;
  rule: WizardRuleView | null;
  product: WizardProduct | null;
  method: BrewMethodView | null;
  onRetake: () => void;
  onEdit: (step: number) => void;
}) {
  const [state, formAction] = useActionState(addToCartAction, initialActionResult);

  useEffect(() => {
    if (state.status === "success" && state.message) {
      toast.success(state.message);
    }
  }, [state]);

  if (!rule) {
    return (
      <div className="border-bean-900/15 bg-cream-50/60 rounded-3xl border border-dashed px-6 py-16 text-center">
        <Wand2 className="text-copper-500 mx-auto size-8" aria-hidden="true" />
        <h2 className="mt-4 text-2xl">We could not find that combination</h2>
        <p className="text-bean-500 mx-auto mt-2 max-w-md text-sm leading-relaxed">
          The rule set may have changed. Retake the wizard, or browse the full roast list.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={onRetake} className={buttonStyles()}>
            Retake the wizard
          </button>
          <Link href="/products" className={buttonStyles({ variant: "outline" })}>
            Shop all coffee
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div aria-live="polite">
      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-stretch">
        <section className="border-bean-900/8 bg-cream-100 shadow-card relative overflow-hidden rounded-[2rem] border p-6 sm:p-8">
          <div
            className="pointer-events-none absolute inset-0 opacity-45"
            style={{
              background: `radial-gradient(ellipse 80% 60% at 70% 0%, ${rule.origin.accent}, transparent 70%)`,
            }}
          />
          <div className="relative flex items-center justify-between gap-3">
            <Badge tone="dark">
              <Sparkles className="size-3" aria-hidden="true" />
              Your match
            </Badge>
            <span className="text-bean-500 text-[0.62rem] font-semibold tracking-[0.18em] uppercase">
              {rule.origin.country}
            </span>
          </div>

          {product ? (
            <ProductBag
              product={{
                id: product.id,
                name: product.name,
                roastLevel: rule.roastLevel,
                origin: {
                  country: rule.origin.country,
                  region: product.origin.region,
                  accent: rule.origin.accent,
                },
              }}
              className="relative mx-auto max-w-[16rem] py-4"
            />
          ) : null}

          <div className="bg-cream-50/90 relative rounded-2xl p-4 backdrop-blur">
            <p className="text-bean-400 text-[0.62rem] font-semibold tracking-[0.18em] uppercase">
              We recommend
            </p>
            <h2 className="mt-1 text-2xl">
              {product ? product.name : `${rule.origin.country} coffee`}
            </h2>
            <p className="text-bean-500 mt-1 text-xs">{rule.rationale}</p>

            <div className="mt-3 flex flex-wrap gap-1.5">
              <Badge tone="copper">{ROAST_META[rule.roastLevel].label} roast</Badge>
              <Badge tone="sage">{GRIND_META[rule.grindSize].label} grind</Badge>
              <Badge tone="outline">250g bag</Badge>
            </div>
          </div>
        </section>

        <section className="border-bean-900/8 shadow-card flex flex-col rounded-[2rem] border bg-white/60 p-6 sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl">The full recipe</h2>
            <span className="text-bean-400 text-[0.62rem] font-semibold tracking-[0.18em] uppercase">
              {method?.name ?? "Your brewer"}
            </span>
          </div>

          <dl className="bg-cream-100/70 mt-4 grid grid-cols-3 gap-2 rounded-2xl px-3 py-3 text-center">
            <div>
              <dt className="text-bean-400 text-[0.58rem] tracking-wider uppercase">Water</dt>
              <dd className="text-bean-800 mt-0.5 text-sm font-semibold">
                {method ? `${method.waterTempC}°C` : "—"}
              </dd>
            </div>
            <div className="border-bean-900/10 border-x">
              <dt className="text-bean-400 text-[0.58rem] tracking-wider uppercase">Ratio</dt>
              <dd className="text-bean-800 mt-0.5 text-sm font-semibold">{method?.ratio ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-bean-400 text-[0.58rem] tracking-wider uppercase">Time</dt>
              <dd className="text-bean-800 mt-0.5 text-sm font-semibold">
                {method?.extractionTime ?? "—"}
              </dd>
            </div>
          </dl>

          <div className="text-bean-500 mt-4 space-y-3 text-sm leading-relaxed">
            <p>
              <span className="text-bean-800 font-semibold">Why this origin: </span>
              {rule.origin.summary}
            </p>
            <p>
              <span className="text-bean-800 font-semibold">Why this roast: </span>
              {ROAST_META[rule.roastLevel].description}
            </p>
          </div>

          {product ? (
            <div className="mt-auto pt-6">
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-bean-500 text-sm">Recommended bag</p>
                <p className="text-bean-950 text-xl font-semibold">
                  {formatMoney(Math.round((product.pricePer250gCents * 250) / 250))}
                </p>
              </div>

              <form action={formAction} className="mt-3 space-y-2">
                <input type="hidden" name="productId" value={product.id} />
                <input type="hidden" name="grindSize" value={rule.grindSize} />
                <input type="hidden" name="roastLevel" value={rule.roastLevel} />
                <input type="hidden" name="weightGrams" value={250} />
                <input type="hidden" name="quantity" value={1} />
                <SubmitButton size="lg" pendingText="Adding…" className="w-full">
                  <ShoppingBag className="size-4" aria-hidden="true" />
                  Add recommended bag
                </SubmitButton>
              </form>

              {state.status === "success" ? (
                <Link
                  href="/cart"
                  className="text-sage-700 mt-2 flex items-center justify-center gap-1.5 text-sm font-semibold hover:underline"
                >
                  View your bag
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              ) : null}
              {state.status === "error" ? (
                <p className="mt-2 text-center text-xs text-red-700" role="alert">
                  {state.message}
                </p>
              ) : null}

              <p className="text-bean-400 mt-2 text-center text-[0.65rem]">
                Pre-set to your recommendation.{" "}
                <Link href={`/products/${product.slug}`} className="underline underline-offset-2">
                  Customize on the product page
                </Link>
                .
              </p>
            </div>
          ) : (
            <Link href="/products" className={buttonStyles({ className: "mt-auto" })}>
              Browse coffees from {rule.origin.country}
            </Link>
          )}
        </section>
      </div>

      <div className="border-bean-900/8 bg-cream-100/60 mt-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl border p-5">
        <div className="text-bean-500 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-bean-800 font-semibold">Your answers:</span>
          <button
            type="button"
            onClick={() => onEdit(0)}
            className="bg-cream-50 text-bean-700 hover:bg-cream-200 rounded-full px-2.5 py-1 font-medium"
          >
            {method?.name ?? "Brewer"}
          </button>
          <button
            type="button"
            onClick={() => onEdit(1)}
            className="bg-cream-50 text-bean-700 hover:bg-cream-200 rounded-full px-2.5 py-1 font-medium"
          >
            {answers.drinkStyle ? DRINK_STYLE_LABELS[answers.drinkStyle] : "Drink"}
          </button>
          <button
            type="button"
            onClick={() => onEdit(2)}
            className="bg-cream-50 text-bean-700 hover:bg-cream-200 rounded-full px-2.5 py-1 font-medium"
          >
            {answers.flavorPref ? FLAVOR_PREF_LABELS[answers.flavorPref] : "Flavor"}
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onRetake}
            className={buttonStyles({ variant: "ghost", size: "sm", className: "gap-1.5" })}
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Retake
          </button>
          <Link
            href={`/coffee-hub/origins/${rule.origin.slug}`}
            className={buttonStyles({ variant: "outline", size: "sm" })}
          >
            Explore {rule.origin.country}
          </Link>
        </div>
      </div>
    </div>
  );
}
