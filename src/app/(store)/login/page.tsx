import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { SANDBOX_CARDS } from "@/lib/constants";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const next = typeof params.next === "string" ? params.next : undefined;
  const reset = params.reset === "1";

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Sign in to your coffee."
      description="Your saved profiles, grind settings, and order history are waiting exactly where you left them."
    >
      {reset ? (
        <div className="border-sage-200 bg-sage-50 text-sage-700 mb-5 flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>Your password has been updated. Sign in with your new password.</p>
        </div>
      ) : null}

      <LoginForm next={next} />

      {process.env.NODE_ENV !== "production" ? (
        <div className="border-bean-900/10 bg-cream-100/70 mt-8 rounded-2xl border p-4">
          <p className="text-bean-500 text-[0.68rem] font-bold tracking-[0.18em] uppercase">
            Demo access
          </p>
          <div className="text-bean-600 mt-3 grid gap-2 text-xs sm:grid-cols-2">
            <div className="bg-cream-50 rounded-xl px-3 py-2">
              <p className="text-bean-800 font-semibold">Customer</p>
              <p className="mt-1 font-mono text-[0.7rem] break-all">customer@coffeehub.test</p>
              <p className="font-mono text-[0.7rem]">Coffee123!</p>
            </div>
            <div className="bg-cream-50 rounded-xl px-3 py-2">
              <p className="text-bean-800 font-semibold">Admin</p>
              <p className="mt-1 font-mono text-[0.7rem] break-all">admin@coffeehub.test</p>
              <p className="font-mono text-[0.7rem]">Coffee123!</p>
            </div>
          </div>
        </div>
      ) : null}

      <p className="text-bean-400 mt-6 text-xs leading-relaxed">
        Payments are handled by a sandbox gateway. Use card{" "}
        <span className="text-bean-600 font-mono">{SANDBOX_CARDS.success}</span> to simulate a
        successful payment. No real card details are stored.{" "}
        <Link href="/about" className="hover:text-bean-600 underline underline-offset-2">
          Learn more
        </Link>
      </p>
    </AuthShell>
  );
}
