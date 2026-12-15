import { z } from "zod";

export type ActionResult = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Record<string, string[]>;
  meta?: Record<string, string>;
};

export const initialActionResult: ActionResult = { status: "idle" };

export function errorResult(message: string, errors?: Record<string, string[]>): ActionResult {
  return { status: "error", message, errors };
}

export function successResult(message?: string): ActionResult {
  return { status: "success", message };
}

export function fieldErrors(error: z.ZodError): Record<string, string[]> {
  const flattened = z.flattenError(error);
  const errors: Record<string, string[]> = {};

  const entries = Object.entries(flattened.fieldErrors) as Array<[string, string[] | undefined]>;
  for (const [key, messages] of entries) {
    if (Array.isArray(messages) && messages.length > 0) errors[key] = messages;
  }
  for (const message of flattened.formErrors) {
    errors._form = [...(errors._form ?? []), message];
  }

  return errors;
}

export function firstError(errors: Record<string, string[]> | undefined): string | undefined {
  if (!errors) return undefined;
  for (const messages of Object.values(errors)) {
    if (messages[0]) return messages[0];
  }
  return undefined;
}

export function parseForm<T>(
  schema: z.ZodType<T>,
  formData: FormData,
): { success: true; data: T } | { success: false; state: ActionResult } {
  const raw = Object.fromEntries(formData.entries());
  const parsed = schema.safeParse(raw);

  if (!parsed.success) {
    const errors = fieldErrors(parsed.error);
    return {
      success: false,
      state: errorResult(firstError(errors) ?? "Please check the form and try again.", errors),
    };
  }

  return { success: true, data: parsed.data };
}

export function checkbox(formData: FormData, name: string): boolean {
  return formData.get(name) === "on" || formData.get(name) === "true";
}

export function optionalString(formData: FormData, name: string): string | null {
  const value = formData.get(name);
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}
