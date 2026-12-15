"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";

import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { errorResult, parseForm, successResult, type ActionResult } from "@/lib/forms";
import { accountProfileSchema, changePasswordSchema } from "@/lib/validation";

export async function updateAccountProfileAction(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const user = await requireUser("/account/settings");
  const parsed = parseForm(accountProfileSchema, formData);
  if (!parsed.success) return parsed.state;

  try {
    await db.user.update({
      where: { id: user.id },
      data: {
        name: parsed.data.name,
        phone: parsed.data.phone ?? null,
        address: parsed.data.address ?? null,
      },
    });

    revalidatePath("/account", "layout");
    return successResult("Your profile has been updated.");
  } catch (error) {
    console.error("[account] Profile update failed", error);
    return errorResult("We could not save your profile. Please try again.");
  }
}

export async function changeAccountPasswordAction(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const user = await requireUser("/account/settings");
  const parsed = parseForm(changePasswordSchema, formData);
  if (!parsed.success) return parsed.state;

  try {
    const record = await db.user.findUnique({
      where: { id: user.id },
      select: { passwordHash: true },
    });

    if (!record) return errorResult("Your account could not be found.");

    const matches = await bcrypt.compare(parsed.data.currentPassword, record.passwordHash);
    if (!matches) {
      return errorResult("Your current password is incorrect.", {
        currentPassword: ["Your current password is incorrect."],
      });
    }

    const passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);

    await db.$transaction([
      db.user.update({ where: { id: user.id }, data: { passwordHash } }),
      db.passwordResetToken.updateMany({
        where: { userId: user.id, usedAt: null },
        data: { usedAt: new Date() },
      }),
      db.notification.create({
        data: {
          userId: user.id,
          type: "ACCOUNT",
          title: "Password changed",
          message:
            "Your Coffee Hub password was changed. If this was not you, contact us immediately.",
        },
      }),
    ]);

    return successResult("Your password has been changed.");
  } catch (error) {
    console.error("[account] Password change failed", error);
    return errorResult("We could not change your password. Please try again.");
  }
}

export async function deleteAccountAction(): Promise<void> {
  // Account deletion is intentionally out of scope for the course build, but
  // the action documents the decision at the service layer.
  throw new Error("Account deletion is not enabled in this build.");
}
