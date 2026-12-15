import { Check } from "lucide-react";

import { Logo } from "@/components/brand/logo";

export function AuthShell({
  children,
  eyebrow,
  title,
  description,
}: {
  children: React.ReactNode;
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <section className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[0.88fr_1.12fr] lg:px-8 lg:py-16">
      <aside className="bg-bean-950 text-cream-100 relative hidden overflow-hidden rounded-[2rem] p-10 lg:flex lg:flex-col lg:justify-between">
        <div
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            background:
              "radial-gradient(ellipse 70% 50% at 90% 0%, rgb(189 87 41 / 0.32), transparent 70%), radial-gradient(ellipse 60% 50% at 0% 100%, rgb(193 154 63 / 0.14), transparent 70%)",
          }}
        />
        <div className="relative">
          <Logo inverted />
          <h2 className="text-cream-50 mt-16 max-w-sm text-4xl leading-[1.05] text-balance">
            Good coffee starts with a good question.
          </h2>
          <p className="text-cream-200/75 mt-4 max-w-sm text-sm leading-relaxed text-pretty">
            Your account keeps your grind, your saved blends, and your order history in one place —
            so the next bag is easier than the last.
          </p>
        </div>

        <ul className="text-cream-200/85 relative mt-16 space-y-4 text-sm">
          {[
            "Save custom coffee profiles and reorder in one click",
            "Track every order from roast to doorstep",
            "Keep your reviews and tasting notes together",
          ].map((item) => (
            <li key={item} className="flex items-start gap-3">
              <span className="bg-copper-500/20 text-copper-300 mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full">
                <Check className="size-3" aria-hidden="true" />
              </span>
              {item}
            </li>
          ))}
        </ul>

        <p className="border-cream-50/10 text-cream-300/60 relative mt-16 border-t pt-6 text-xs leading-relaxed">
          “The wizard recommended a Kenyan coffee I would never have picked up myself. It is now the
          only bag in my cupboard.”
          <span className="text-cream-200 mt-2 block font-semibold">Maya C. · Portland</span>
        </p>
      </aside>

      <div className="mx-auto flex w-full max-w-md flex-col justify-center">
        <div className="mb-7 lg:hidden">
          <Logo />
        </div>
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-3 text-3xl text-balance sm:text-4xl">{title}</h1>
        <p className="text-bean-500 mt-3 text-sm leading-relaxed text-pretty">{description}</p>
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}
