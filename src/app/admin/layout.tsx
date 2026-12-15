import "server-only";

import Link from "next/link";
import { ArrowLeft, ChevronRight, Store } from "lucide-react";

import { AdminNav } from "@/components/admin/admin-nav";
import { Logo } from "@/components/brand/logo";
import { signOutAction } from "@/actions/auth";
import { requireAdmin } from "@/lib/auth";
import { initials } from "@/lib/utils";

export const metadata = {
  title: {
    default: "Admin console",
    template: "%s · Admin · Coffee Hub",
  },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();

  return (
    <div className="bg-cream-100/40 min-h-screen lg:grid lg:grid-cols-[17rem_1fr]">
      <aside className="bg-bean-950 sticky top-0 hidden h-screen flex-col lg:flex">
        <div className="px-6 pt-6 pb-8">
          <Logo inverted />
          <p className="border-cream-50/10 bg-cream-50/5 text-copper-300 mt-3 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.58rem] font-bold tracking-[0.18em] uppercase">
            Admin console
          </p>
        </div>

        <div className="flex-1 overflow-y-auto pb-6">
          <AdminNav />
        </div>

        <div className="border-cream-50/10 border-t p-4">
          <div className="bg-cream-50/5 flex items-center gap-3 rounded-xl px-3 py-2.5">
            <span className="bg-copper-600 text-cream-50 flex size-8 shrink-0 items-center justify-center rounded-full text-[0.65rem] font-bold">
              {initials(admin.name)}
            </span>
            <div className="min-w-0">
              <p className="text-cream-50 truncate text-xs font-semibold">{admin.name}</p>
              <p className="text-cream-300/50 truncate text-[0.62rem]">{admin.email}</p>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Link
              href="/"
              className="border-cream-50/15 text-cream-200/75 hover:bg-cream-50/10 hover:text-cream-50 inline-flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-[0.65rem] font-medium transition-colors"
            >
              <Store className="size-3" aria-hidden="true" />
              Store
            </Link>
            <form action={signOutAction}>
              <button
                type="submit"
                className="border-cream-50/15 text-cream-200/75 hover:bg-cream-50/10 hover:text-cream-50 inline-flex w-full items-center justify-center rounded-lg border px-2 py-2 text-[0.65rem] font-medium transition-colors"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="border-bean-900/8 bg-cream-50/90 sticky top-0 z-30 border-b backdrop-blur-xl">
          <div className="flex h-14 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <Logo href="/admin" className="lg:hidden" />
              <nav
                aria-label="Breadcrumb"
                className="text-bean-400 hidden items-center gap-1.5 text-xs sm:flex"
              >
                <Link href="/admin" className="hover:text-bean-800 transition-colors">
                  Admin
                </Link>
                <ChevronRight className="size-3" aria-hidden="true" />
                <span className="text-bean-600 font-medium">Console</span>
              </nav>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/"
                className="text-bean-500 hover:bg-cream-100 hover:text-bean-950 hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors sm:inline-flex"
              >
                <ArrowLeft className="size-3.5" aria-hidden="true" />
                Back to store
              </Link>
              <span className="text-bean-400 hidden text-[0.65rem] font-semibold tracking-wider uppercase md:inline">
                {admin.name}
              </span>
              <span className="bg-bean-950 text-cream-50 flex size-8 items-center justify-center rounded-full text-[0.62rem] font-bold">
                {initials(admin.name)}
              </span>
            </div>
          </div>
          <div className="border-bean-900/8 border-t lg:hidden">
            <AdminNav variant="mobile" />
          </div>
        </header>

        <main
          id="main-content"
          className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10"
        >
          {children}
        </main>

        <footer className="border-bean-900/8 text-bean-400 border-t px-4 py-5 text-[0.65rem] sm:px-6 lg:px-8">
          Coffee Hub admin · Role-based access · Changes are audited by order events and report
          history.
        </footer>
      </div>
    </div>
  );
}

export const dynamic = "force-dynamic";

export const runtime = "nodejs";
