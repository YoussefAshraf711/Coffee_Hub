import type { Metadata } from "next";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  Coffee,
  Droplets,
  Pencil,
  Plus,
  RefreshCcw,
  Thermometer,
  Trash2,
  TriangleAlert,
} from "lucide-react";

import { reorderCoffeeProfileAction } from "@/actions/profiles";
import { DeleteProfileForm } from "@/components/account/delete-profile-form";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { requireUser } from "@/lib/auth";
import { GRIND_META, ROAST_META } from "@/lib/constants";
import { db } from "@/lib/db";
import { formatMoney } from "@/lib/format";

export const metadata: Metadata = { title: "Coffee profiles" };

export default async function CoffeeProfilesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser("/account/profiles");
  const query = await searchParams;

  const profiles = await db.coffeeProfile.findMany({
    where: { userId: user.id },
    include: {
      product: {
        select: {
          name: true,
          slug: true,
          pricePer250gCents: true,
          isAvailable: true,
          origin: { select: { country: true, accent: true } },
        },
      },
      brewMethod: true,
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl">Coffee profiles</h2>
          <p className="text-bean-500 mt-1 max-w-xl text-sm">
            Save the coffee, grind, and brewing tool that made a cup worth repeating. Reorder it in
            one click.
          </p>
        </div>
        <Link href="/account/profiles/new" className={buttonStyles({ size: "sm" })}>
          <Plus className="size-4" aria-hidden="true" />
          New profile
        </Link>
      </div>

      {query.saved === "1" ? (
        <Banner tone="success" icon={<CheckCircle2 className="size-4" />}>
          Coffee profile saved. It is ready for one-click reordering.
        </Banner>
      ) : null}
      {query.deleted === "1" ? (
        <Banner tone="neutral" icon={<Trash2 className="size-4" />}>
          Coffee profile deleted.
        </Banner>
      ) : null}
      {query.error === "unavailable" ? (
        <Banner tone="warning" icon={<TriangleAlert className="size-4" />}>
          That coffee is currently out of stock, so it could not be added to your bag.
        </Banner>
      ) : null}

      {profiles.length === 0 ? (
        <EmptyState
          icon={<Coffee className="size-6" aria-hidden="true" />}
          title="No saved profiles yet"
          description="A profile remembers your exact setup — coffee, roast, grind, brewing tool, and weight — so the next order takes a single click."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/account/profiles/new" className={buttonStyles()}>
                Create your first profile
              </Link>
              <Link href="/wizard" className={buttonStyles({ variant: "outline" })}>
                Ask the wizard
              </Link>
            </div>
          }
        />
      ) : (
        <ul className="grid gap-4 xl:grid-cols-2">
          {profiles.map((profile) => (
            <li
              key={profile.id}
              className="border-bean-900/8 shadow-card flex flex-col rounded-3xl border bg-white/55 p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg">{profile.name}</h3>
                    <Badge tone={profile.product.isAvailable ? "sage" : "danger"}>
                      {profile.product.isAvailable ? "In stock" : "Out of stock"}
                    </Badge>
                  </div>
                  <p className="text-bean-400 mt-1 text-xs">
                    <span
                      className="mr-1.5 inline-block size-1.5 rounded-full align-middle"
                      style={{ backgroundColor: profile.product.origin.accent }}
                    />
                    {profile.product.name} · {profile.product.origin.country}
                  </p>
                </div>
                <p className="text-bean-950 shrink-0 text-sm font-semibold">
                  {formatMoney(
                    Math.round((profile.product.pricePer250gCents * profile.weightGrams) / 250),
                  )}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                <Badge tone="outline">{ROAST_META[profile.roastLevel].label}</Badge>
                <Badge tone="outline">{GRIND_META[profile.grindSize].label}</Badge>
                <Badge tone="outline">{profile.weightGrams}g</Badge>
                <Badge tone="neutral">{profile.brewMethod.name}</Badge>
              </div>

              <dl className="bg-cream-100/70 mt-4 grid grid-cols-3 gap-2 rounded-2xl px-3 py-3 text-center">
                <div>
                  <dt className="text-bean-400 flex items-center justify-center gap-1 text-[0.6rem] tracking-wide uppercase">
                    <Thermometer className="size-3" aria-hidden="true" /> Water
                  </dt>
                  <dd className="text-bean-800 mt-0.5 text-xs font-semibold">
                    {profile.brewMethod.waterTempC}°C
                  </dd>
                </div>
                <div>
                  <dt className="text-bean-400 flex items-center justify-center gap-1 text-[0.6rem] tracking-wide uppercase">
                    <Droplets className="size-3" aria-hidden="true" /> Ratio
                  </dt>
                  <dd className="text-bean-800 mt-0.5 text-xs font-semibold">
                    {profile.brewMethod.ratio}
                  </dd>
                </div>
                <div>
                  <dt className="text-bean-400 flex items-center justify-center gap-1 text-[0.6rem] tracking-wide uppercase">
                    <Clock className="size-3" aria-hidden="true" /> Time
                  </dt>
                  <dd className="text-bean-800 mt-0.5 text-xs font-semibold">
                    {profile.brewMethod.extractionTime}
                  </dd>
                </div>
              </dl>

              {profile.notes ? (
                <p className="text-bean-500 mt-3 text-xs leading-relaxed text-pretty">
                  “{profile.notes}”
                </p>
              ) : null}

              <div className="border-bean-900/8 mt-auto flex flex-wrap items-center justify-between gap-2 border-t pt-4">
                <div className="flex items-center gap-1">
                  <Link
                    href={`/account/profiles/${profile.id}/edit`}
                    className="text-bean-500 hover:bg-cream-100 hover:text-bean-900 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors"
                  >
                    <Pencil className="size-3.5" aria-hidden="true" />
                    Edit
                  </Link>
                  <DeleteProfileForm profileId={profile.id} />
                </div>

                <form action={reorderCoffeeProfileAction}>
                  <input type="hidden" name="profileId" value={profile.id} />
                  <button
                    type="submit"
                    disabled={!profile.product.isAvailable}
                    className={buttonStyles({ size: "sm", className: "gap-1.5" })}
                  >
                    <RefreshCcw className="size-3.5" aria-hidden="true" />
                    Reorder
                  </button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Banner({
  tone,
  icon,
  children,
}: {
  tone: "success" | "neutral" | "warning";
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  const styles = {
    success: "border-sage-200 bg-sage-50 text-sage-800",
    neutral: "border-bean-900/10 bg-cream-100 text-bean-600",
    warning: "border-amber-200 bg-amber-50 text-amber-900",
  } as const;

  return (
    <div
      className={`flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm ${styles[tone]}`}
    >
      <span className="mt-0.5 shrink-0">{icon}</span>
      <p>{children}</p>
    </div>
  );
}
