import type { Metadata } from "next";
import { KeyRound, ShieldCheck, UserRound } from "lucide-react";

import { PasswordSettingsForm } from "@/components/account/password-settings-form";
import { ProfileSettingsForm } from "@/components/account/profile-settings-form";
import { requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Account settings" };

export default async function AccountSettingsPage() {
  const user = await requireUser("/account/settings");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl">Settings</h2>
        <p className="text-bean-500 mt-1 text-sm">
          Keep your details current so deliveries and order updates land in the right place.
        </p>
      </div>

      <div className="border-bean-900/8 bg-cream-100/60 text-bean-600 rounded-2xl border px-5 py-4 text-sm">
        <span className="text-bean-800 font-semibold">{user.email}</span>
        <span className="text-bean-300 mx-2">·</span>
        Member since {formatDate(user.createdAt)}
        <span className="text-bean-300 mx-2">·</span>
        {user.role === "ADMIN" ? "Administrator" : "Customer"}
      </div>

      <section className="border-bean-900/8 shadow-card rounded-3xl border bg-white/55 p-6">
        <div className="flex items-center gap-2.5">
          <span className="bg-cream-100 text-copper-600 flex size-9 items-center justify-center rounded-full">
            <UserRound className="size-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-lg">Profile</h3>
            <p className="text-bean-400 text-xs">Name, phone, and default delivery address.</p>
          </div>
        </div>
        <div className="mt-5 max-w-xl">
          <ProfileSettingsForm
            defaultName={user.name}
            defaultPhone={user.phone ?? ""}
            defaultAddress={user.address ?? ""}
          />
        </div>
      </section>

      <section className="border-bean-900/8 shadow-card rounded-3xl border bg-white/55 p-6">
        <div className="flex items-center gap-2.5">
          <span className="bg-cream-100 text-copper-600 flex size-9 items-center justify-center rounded-full">
            <KeyRound className="size-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-lg">Password</h3>
            <p className="text-bean-400 text-xs">
              Changing your password signs out any other reset links.
            </p>
          </div>
        </div>
        <div className="mt-5 max-w-xl">
          <PasswordSettingsForm />
        </div>
      </section>

      <div className="border-bean-900/8 bg-cream-100/60 text-bean-500 flex items-start gap-3 rounded-2xl border px-5 py-4 text-xs leading-relaxed">
        <ShieldCheck className="text-sage-600 mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <p>
          Passwords are stored as salted bcrypt hashes. Coffee Hub never stores card numbers; the
          payment gateway returns only a reference and the card&apos;s last four digits.
        </p>
      </div>
    </div>
  );
}
