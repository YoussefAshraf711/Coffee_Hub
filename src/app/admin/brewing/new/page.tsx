import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { createBrewMethodAction } from "@/actions/admin-catalog";
import { BrewMethodForm } from "@/components/admin/brew-method-form";

export const metadata: Metadata = { title: "New brewing method" };

export default function NewBrewMethodPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/admin/brewing"
        className="text-bean-500 hover:text-bean-900 inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Brewing methods
      </Link>
      <div>
        <p className="text-copper-600 text-[0.62rem] font-bold tracking-[0.2em] uppercase">
          Coffee Hub
        </p>
        <h1 className="mt-1.5 text-3xl">New brewing method</h1>
        <p className="text-bean-500 mt-2 max-w-xl text-sm leading-relaxed">
          These are baselines, not rules. Use a temperature range midpoint and the ratio format the
          storefront displays, such as 1:16.
        </p>
      </div>
      <div className="border-bean-900/8 shadow-card rounded-3xl border bg-white/60 p-5 sm:p-7">
        <BrewMethodForm action={createBrewMethodAction} submitLabel="Create method" />
      </div>
    </div>
  );
}
