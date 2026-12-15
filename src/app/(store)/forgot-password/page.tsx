import type { Metadata } from "next";

import { AuthShell } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata: Metadata = { title: "Reset your password" };

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      eyebrow="Password help"
      title="Forgot your password?"
      description="It happens. We will email you a secure link so you can choose a new one."
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
