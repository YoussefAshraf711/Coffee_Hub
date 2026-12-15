import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Lightbulb } from "lucide-react";

import { createCoffeeProfileAction } from "@/actions/profiles";
import { CoffeeProfileForm } from "@/components/account/coffee-profile-form";
import { requireUser } from "@/lib/auth";
import { getCoffeeProfileOptions } from "@/lib/profiles";

export const metadata: Metadata = { title: "New coffee profile" };

export default async function NewCoffeeProfilePage() {
  await requireUser("/account/profiles/new");
  const options = await getCoffeeProfileOptions();

  return (
    <div className="space-y-6">
      <Link
        href="/account/profiles"
        className="text-bean-500 hover:text-bean-900 inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Coffee profiles
      </Link>

      <div>
        <h2 className="text-3xl">New coffee profile</h2>
        <p className="text-bean-500 mt-1 max-w-xl text-sm">
          Record the setup behind a cup you loved. We will keep the brewing tips attached so you can
          repeat it exactly.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_18rem] lg:items-start">
        <div className="border-bean-900/8 shadow-card rounded-3xl border bg-white/55 p-6">
          <CoffeeProfileForm
            action={createCoffeeProfileAction}
            products={options.products}
            brewMethods={options.brewMethods}
            submitLabel="Save profile"
          />
        </div>

        <aside className="border-bean-900/8 bg-cream-100/70 text-bean-500 rounded-3xl border p-5 text-sm leading-relaxed">
          <p className="text-bean-500 flex items-center gap-2 text-xs font-bold tracking-[0.18em] uppercase">
            <Lightbulb className="text-copper-600 size-3.5" aria-hidden="true" />A good profile
          </p>
          <ul className="mt-3 space-y-2.5 text-xs">
            <li>Name it for the moment: “Sunday V60”, “Office espresso”.</li>
            <li>Match the grind to your tool — medium for pour-over, fine for espresso.</li>
            <li>Add the recipe in notes so future-you can repeat it.</li>
            <li>Reorder adds the exact bag, roast, and grind to your cart.</li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
