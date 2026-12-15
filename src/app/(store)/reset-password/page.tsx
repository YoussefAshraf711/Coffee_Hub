import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle } from "lucide-react";

import { AuthShell } from "@/components/auth/auth-shell";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata: Metadata = { title: "Choose a new password" };

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const token = typeof params.token === "string" ? params.token : "";

  return (
    <AuthShell
      eyebrow="Password help"
      title="Choose a new password."
      description="Pick something you will remember. For security, the reset link works once and expires after 30 minutes."
    >
      {token ? (
        <ResetPasswordForm token={token} />
      ) : (
        <div className="rounded-3xl border border-red-200 bg-red-50 p-6">
          <AlertCircle className="size-8 text-red-700" aria-hidden="true" />
          <h2 className="mt-4 text-xl">This link is incomplete</h2>
          <p className="text-bean-600 mt-2 text-sm leading-relaxed">
            The reset token is missing from the URL. Request a fresh link and open it from the
            email.
          </p>
          <Link
            href="/forgot-password"
            className="bg-bean-950 text-cream-50 hover:bg-bean-800 mt-6 inline-flex rounded-full px-5 py-2.5 text-sm font-semibold"
          >
            Request a new link
          </Link>
        </div>
      )}
    </AuthShell>
  );
}
