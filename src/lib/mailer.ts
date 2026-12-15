import "server-only";

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";

import { env } from "@/lib/env";
import { SITE } from "@/lib/constants";

type Mail = {
  to: string;
  subject: string;
  text: string;
};

/**
 * Development mail transport.
 *
 * Production deployments should replace this adapter with a real provider
 * (SMTP, Resend, SES...). The application only depends on `sendMail`.
 * Password-reset links are always logged to the server console; when
 * MAIL_OUTBOX=true an .eml file is also written to .data/outbox for inspection.
 */
export async function sendMail({ to, subject, text }: Mail): Promise<void> {
  const body = [
    `From: ${SITE.name} <no-reply@coffeehub.example>`,
    `To: ${to}`,
    `Subject: ${subject}`,
    `Date: ${new Date().toUTCString()}`,
    "MIME-Version: 1.0",
    'Content-Type: text/plain; charset="utf-8"',
    "",
    text,
  ].join("\r\n");

  console.info(`\n[mail] To: ${to}\n[mail] Subject: ${subject}\n${text}\n`);

  if (env.MAIL_OUTBOX !== "true") return;

  try {
    const dir = path.join(process.cwd(), ".data", "outbox");
    await mkdir(dir, { recursive: true });
    const safeSubject = subject.replace(/[^a-z0-9]+/gi, "-").slice(0, 60);
    const filename = `${Date.now()}-${randomBytes(3).toString("hex")}-${safeSubject}.eml`;
    await writeFile(path.join(dir, filename), body, "utf8");
  } catch (error) {
    console.error("[mail] Failed to write outbox message", error);
  }
}

export function passwordResetMail(resetUrl: string): { subject: string; text: string } {
  return {
    subject: `Reset your ${SITE.name} password`,
    text: [
      `Someone requested a password reset for your ${SITE.name} account.`,
      "",
      `Open this link to choose a new password (valid for 30 minutes):`,
      resetUrl,
      "",
      "If you did not request this, you can safely ignore this email.",
    ].join("\n"),
  };
}
