import type { Metadata } from "next";
import Link from "next/link";
import { ShieldX } from "lucide-react";

import { buttonStyles } from "@/components/ui/button";

export const metadata: Metadata = { title: "Access denied" };

export default function ForbiddenPage() {
  return (
    <section className="mx-auto flex min-h-[60vh] w-full max-w-xl flex-col items-center justify-center px-4 py-20 text-center">
      <div className="bg-cream-100 text-copper-600 flex size-16 items-center justify-center rounded-full">
        <ShieldX className="size-8" aria-hidden="true" />
      </div>
      <p className="eyebrow mt-6">403 · Restricted area</p>
      <h1 className="mt-3 text-4xl text-balance">This page is for administrators.</h1>
      <p className="text-bean-500 mt-3 text-sm leading-relaxed text-pretty">
        You are signed in, but your account does not have permission to open the admin panel. If you
        believe this is a mistake, contact the store owner.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/account" className={buttonStyles()}>
          Go to my account
        </Link>
        <Link href="/" className={buttonStyles({ variant: "outline" })}>
          Back to the store
        </Link>
      </div>
    </section>
  );
}
