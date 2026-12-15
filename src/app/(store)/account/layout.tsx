import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { AccountNav } from "@/components/account/account-nav";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { initials } from "@/lib/utils";

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("/account");
  const unreadCount = await db.notification.count({
    where: { userId: user.id, readAt: null },
  });

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Your corner of the roastery</p>
          <h1 className="mt-2 text-4xl text-balance sm:text-5xl">My account</h1>
        </div>
        <Link
          href="/products"
          className="text-copper-700 inline-flex items-center gap-1 text-sm font-medium hover:underline"
        >
          Shop coffee
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[16rem_1fr] lg:items-start">
        <aside className="lg:sticky lg:top-32">
          <div className="border-bean-900/8 mb-3 hidden items-center gap-3 rounded-2xl border bg-white/50 p-4 lg:flex">
            <span className="bg-bean-950 text-cream-50 flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold">
              {initials(user.name)}
            </span>
            <div className="min-w-0">
              <p className="text-bean-950 truncate text-sm font-semibold">{user.name}</p>
              <p className="text-bean-400 truncate text-xs">{user.email}</p>
            </div>
          </div>
          <AccountNav isAdmin={user.role === "ADMIN"} unreadCount={unreadCount} />
        </aside>

        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}
