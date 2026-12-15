import type { Metadata } from "next";

import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = { title: "Create an account" };

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const next = typeof params.next === "string" ? params.next : undefined;

  return (
    <AuthShell
      eyebrow="Join the Hub"
      title="Save your taste. Repeat your best cup."
      description="Create an account to keep your coffee profiles, order history, and reviews together. It takes less than a minute."
    >
      <RegisterForm next={next} />
    </AuthShell>
  );
}
