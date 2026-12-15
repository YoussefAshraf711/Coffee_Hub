"use server";

import { createHash, randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";

import { mergeGuestCartOnLogin } from "@/lib/cart";
import { db } from "@/lib/db";
import { env } from "@/lib/env";
import { errorResult, parseForm, successResult, type ActionResult } from "@/lib/forms";
import { rateLimit, resetRateLimit } from "@/lib/rate-limit";
import { passwordResetMail, sendMail } from "@/lib/mailer";
import { createSession, destroySession } from "@/lib/session";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from "@/lib/validation";
import { safeRedirectPath } from "@/lib/utils";

const DUMMY_HASH = "$2b$12$N3d2rOuuuLq69PrnD3aKk.eZBvD4LsuzoKsg0ueHjr1lkEtsQG3pq";

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function loginAction(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = parseForm(loginSchema, formData);
  if (!parsed.success) return parsed.state;

  const { email, password, next } = parsed.data;
  const allowed = rateLimit(`login:${email}`, 8, 10 * 60 * 1000);
  if (!allowed) {
    return errorResult("Too many sign-in attempts. Please wait a few minutes and try again.");
  }

  let userId: number;
  let userName: string;
  let userRole: "CUSTOMER" | "ADMIN";
  let destination: string;

  try {
    const user = await db.user.findUnique({
      where: { email },
      select: { id: true, name: true, role: true, passwordHash: true, status: true },
    });

    // Always compare against a hash to keep the response time similar whether
    // or not the email exists.
    const passwordMatches = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);

    if (!user || !passwordMatches) {
      return errorResult("The email or password is incorrect.");
    }

    if (user.status === "SUSPENDED") {
      return errorResult(
        "This account has been suspended. Please contact hello@coffeehub.example for help.",
      );
    }

    userId = user.id;
    userName = user.name;
    userRole = user.role;
    destination = safeRedirectPath(next, user.role === "ADMIN" ? "/admin" : "/account");
    resetRateLimit(`login:${email}`);
  } catch (error) {
    console.error("[auth] Login failed", error);
    return errorResult("We could not sign you in right now. Please try again.");
  }

  await createSession({ userId, role: userRole, name: userName });
  await mergeGuestCartOnLogin(userId);
  redirect(destination);
}

export async function registerAction(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = parseForm(registerSchema, formData);
  if (!parsed.success) return parsed.state;

  const { name, email, password, phone } = parsed.data;

  const existing = await db.user.findUnique({ where: { email }, select: { id: true } });
  if (existing) {
    return errorResult("An account with this email already exists.", {
      email: ["An account with this email already exists."],
    });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await db.user.create({
      data: { name, email, passwordHash, phone },
      select: { id: true, name: true },
    });

    await db.notification.create({
      data: {
        userId: user.id,
        type: "ACCOUNT",
        title: "Welcome to Coffee Hub",
        message:
          "Your account is ready. Start with the Brew Wizard, or explore the Coffee Hub to learn what you like.",
      },
    });

    await createSession({ userId: user.id, role: "CUSTOMER", name: user.name });
    await mergeGuestCartOnLogin(user.id);
  } catch (error) {
    console.error("[auth] Registration failed", error);
    return errorResult("We could not create your account right now. Please try again.");
  }

  redirect("/account?welcome=1");
}

export async function forgotPasswordAction(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = parseForm(forgotPasswordSchema, formData);
  if (!parsed.success) return parsed.state;

  const { email } = parsed.data;

  if (!rateLimit(`forgot:${email}`, 4, 15 * 60 * 1000)) {
    return errorResult("Too many reset requests. Please wait a few minutes and try again.");
  }

  try {
    const user = await db.user.findUnique({
      where: { email },
      select: { id: true, status: true },
    });

    // Do not reveal whether the account exists.
    if (user && user.status === "ACTIVE") {
      const token = randomBytes(32).toString("base64url");
      const tokenHash = hashToken(token);
      const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

      await db.$transaction([
        db.passwordResetToken.deleteMany({ where: { userId: user.id, usedAt: null } }),
        db.passwordResetToken.create({
          data: { userId: user.id, tokenHash, expiresAt },
        }),
      ]);

      const resetUrl = `${env.APP_URL}/reset-password?token=${encodeURIComponent(token)}`;
      const mail = passwordResetMail(resetUrl);
      await sendMail({ to: email, ...mail });

      if (env.NODE_ENV !== "production") {
        return {
          ...successResult("If that email is registered, a reset link is on its way."),
          meta: { resetUrl },
        };
      }
    }
  } catch (error) {
    console.error("[auth] Password reset request failed", error);
  }

  return successResult("If that email is registered, a reset link is on its way.");
}

export async function resetPasswordAction(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = parseForm(resetPasswordSchema, formData);
  if (!parsed.success) return parsed.state;

  const { token, password } = parsed.data;
  const tokenHash = hashToken(token);

  try {
    const record = await db.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { user: { select: { id: true, status: true } } },
    });

    if (
      !record ||
      record.usedAt ||
      record.expiresAt.getTime() < Date.now() ||
      record.user.status !== "ACTIVE"
    ) {
      return errorResult(
        "This reset link is invalid or has expired. Request a new link and try again.",
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await db.$transaction([
      db.user.update({ where: { id: record.userId }, data: { passwordHash } }),
      db.passwordResetToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      }),
      db.passwordResetToken.deleteMany({
        where: { userId: record.userId, usedAt: null, id: { not: record.id } },
      }),
    ]);

    return successResult("Your password has been updated. You can now sign in.");
  } catch (error) {
    console.error("[auth] Password reset failed", error);
    return errorResult("We could not reset your password right now. Please try again.");
  }
}

export async function signOutAction(): Promise<void> {
  await destroySession();
  redirect("/");
}
