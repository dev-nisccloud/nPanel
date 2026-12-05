"use client";

import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { zodFormResolver } from "@/lib/zod-form-resolver";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { authClient } from "@/lib/auth-client";
import { captureEvent } from "@/lib/posthog";
import { Button } from "@/components/ui/button";
import { passwordChoiceIsReady, passwordQualityMessage } from "@npanel/auth/password-policy";
import { AuthCard, AuthCardOverlay } from "@/routes/auth/_components/auth-card";
import { NewPasswordFields } from "@/routes/auth/_components/new-password-fields";
import { Form } from "@/components/ui/form";
import { toast } from "@/components/ui/sonner";

const FormSchema = z
  .object({
    password: z.string().superRefine((value, ctx) => {
      const message = passwordQualityMessage(value);
      if (message) ctx.addIssue({ code: "custom", message });
    }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [isResetting, setIsResetting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const token = searchParams.get("token");
  const isWelcome = searchParams.get("welcome") === "1";

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodFormResolver(FormSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });
  const passwordReady = passwordChoiceIsReady(form.watch("password"), form.watch("confirmPassword"));

  useEffect(() => {
    if (!token) {
      toast.error("No reset token provided");
      void navigate("/auth/login", { replace: true });
    }
  }, [token, navigate]);

  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    if (!token) return;

    setIsResetting(true);
    try {
      const result = await authClient.resetPassword({
        newPassword: data.password,
        token: token,
      });

      if (result.error) {
        toast.error(result.error.message || "Failed to reset password");
        return;
      }

      captureEvent("password_reset_completed");
      setIsSuccess(true);
      toast.success(isWelcome ? "Password set. You can sign in now." : "Password reset successfully!");

      setTimeout(() => {
        void navigate("/auth/login", { replace: true });
      }, 2000);
    } catch (error: unknown) {
      let errorMessage = "Password reset failed. Please try again.";
      if (error && typeof error === "object" && "message" in error && typeof error.message === "string") {
        errorMessage = error.message;
      }

      toast.error("Reset failed", {
        description: errorMessage,
      });
    } finally {
      setIsResetting(false);
    }
  };

  if (isSuccess) {
    return (
      <AuthCard>
        <div className="space-y-6 text-center motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-95 motion-safe:duration-300">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <svg aria-hidden className="size-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              {isWelcome ? "Password set" : "Password updated"}
            </h1>
            <p className="text-sm text-muted-foreground">
              {isWelcome
                ? "Your email is confirmed and your password is set. Taking you to sign in."
                : "Your password has been reset. Taking you to sign in."}
            </p>
          </div>
          <Button className="h-12 w-full text-base" asChild>
            <Link to="/auth/login">Sign in</Link>
          </Button>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard busy={isResetting}>
      <div className="flex w-full flex-col gap-6">
        <div className="space-y-2 text-left">
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">
            {isWelcome ? "Set your password" : "New password"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isWelcome ? "Choose a password for your Nisc Cloud account." : "Choose a new password for your account."}
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <fieldset disabled={isResetting} className="min-w-0 space-y-3">
              <NewPasswordFields
                control={form.control}
                setValue={form.setValue}
                passwordLabel="New password"
                passwordPlaceholder="New password"
              />
              <Button className="h-12 w-full text-base" type="submit" disabled={isResetting || !passwordReady}>
                {isWelcome ? "Set password" : "Reset password"}
              </Button>
            </fieldset>
          </form>
        </Form>

        <p className="text-center text-sm text-muted-foreground">
          <Link className="font-medium text-primary underline underline-offset-4" to="/auth/login">
            Back to sign in
          </Link>
        </p>
      </div>
      {isResetting ? (
        <AuthCardOverlay title="Saving your new password" description="One moment." />
      ) : null}
    </AuthCard>
  );
}
