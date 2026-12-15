import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { updateCoffeeProfileAction } from "@/actions/profiles";
import { CoffeeProfileForm } from "@/components/account/coffee-profile-form";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getCoffeeProfileOptions } from "@/lib/profiles";

export const metadata: Metadata = { title: "Edit coffee profile" };

export default async function EditCoffeeProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser("/account/profiles");
  const profileId = Number(id);

  if (!Number.isInteger(profileId) || profileId <= 0) notFound();

  const [profile, options] = await Promise.all([
    db.coffeeProfile.findFirst({ where: { id: profileId, userId: user.id } }),
    getCoffeeProfileOptions(),
  ]);

  if (!profile) notFound();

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
        <h2 className="text-3xl">Edit profile</h2>
        <p className="text-bean-500 mt-1 text-sm">{profile.name}</p>
      </div>

      <div className="border-bean-900/8 shadow-card rounded-3xl border bg-white/55 p-6">
        <CoffeeProfileForm
          action={updateCoffeeProfileAction}
          products={options.products}
          brewMethods={options.brewMethods}
          profileId={profile.id}
          defaults={{
            name: profile.name,
            productId: profile.productId,
            brewMethodId: profile.brewMethodId,
            roastLevel: profile.roastLevel,
            grindSize: profile.grindSize,
            weightGrams: profile.weightGrams,
            notes: profile.notes,
          }}
          submitLabel="Save changes"
        />
      </div>
    </div>
  );
}
