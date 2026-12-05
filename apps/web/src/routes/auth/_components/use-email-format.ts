import { useEffect } from "react";
import { type FieldValues, type Path, type UseFormReturn } from "react-hook-form";
import { z } from "zod";

export const EMAIL_FORMAT_MESSAGE = "Enter a valid email address.";

export function isValidEmail(value: string): boolean {
  return z.string().email().safeParse(value).success;
}

/** Shows the email error after the field is left, then updates it on every change. */
export function useEmailFormatCheck<T extends FieldValues & { email: string }>(form: UseFormReturn<T>) {
  const email = String(form.watch("email" as Path<T>) ?? "");
  const touched = form.getFieldState("email" as Path<T>, form.formState).isTouched;
  const submitted = form.formState.isSubmitted;

  useEffect(() => {
    if (!touched && !submitted) return;
    const message = isValidEmail(email) ? null : EMAIL_FORMAT_MESSAGE;
    const current = form.getFieldState("email" as Path<T>).error?.message ?? null;
    if (current === message) return;
    if (message) form.setError("email" as Path<T>, { type: "validate", message });
    else form.clearErrors("email" as Path<T>);
  }, [email, touched, submitted, form]);
}
