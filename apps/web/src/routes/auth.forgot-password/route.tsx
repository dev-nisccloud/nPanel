"use client";

import { useState } from "react";
import { Link } from "react-router";

import { toast } from "@/components/ui/sonner";
import { zodFormResolver } from "@/lib/zod-form-resolver";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { authClient } from "@/lib/auth-client";
import { captureEvent } from "@/lib/posthog";
import { Button } from "@/components/ui/button";
import { AuthCard, AuthCardOverlay } from "@/routes/auth/_components/auth-card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { TURNSTILE_SITE_KEY, Turnstile } from "@/components/turnstile";
import { EMAIL_FORMAT_MESSAGE, useEmailFormatCheck } from "@/routes/auth/_components/use-email-format";

const FormSchema = z.object({
  email: z.string().email({ message: EMAIL_FORMAT_MESSAGE }),
});

export default function ForgotPasswordPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEmailSent, setIsEmailSent] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaResetKey, setCaptchaResetKey] = useState(0);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodFormResolver(FormSchema),
    defaultValues: {
      email: "",
    },
  });
  useEmailFormatCheck(form);

  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    if (TURNSTILE_SITE_KEY && !captchaToken) {
      toast.error("Please complete the security check.");
      return;
    }
    setIsSubmitting(true);
    try {
      const result = await authClient.requestPasswordReset({
        email: data.email,
        redirectTo: `${window.location.origin}/auth/reset-password`,
        fetchOptions: captchaToken ? { headers: { "x-captcha-response": captchaToken } } : undefined,
      });
      setCaptchaResetKey((value) => value + 1);

      if (result.error) {
        toast.error(
          result.error.message ?? "We couldn't send a reset email. Please try again.",
        );
        return;
      }

      captureEvent("password_reset_requested");
      setIsEmailSent(true);
      toast.success("Check your email");
    } catch {
      toast.error("We couldn't send a reset email. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const backToLogin = (
    <p className="text-center text-sm text-muted-foreground">
      Remembered it?{" "}
      <Link className="font-medium text-primary underline underline-offset-4" to="/auth/login">
        Back to sign in
      </Link>
    </p>
  );

  if (isEmailSent) {
    return (
      <AuthCard>
        <div className="space-y-6 text-center motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-95 motion-safe:duration-300">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <svg aria-hidden className="size-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">Check your email</h1>
            <p className="text-sm text-muted-foreground">
              If an account exists for that email, we&apos;ve sent a password reset link. Check your inbox and spam folder. The link expires in 1 hour.
            </p>
          </div>
          {backToLogin}
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard busy={isSubmitting}>
      <div className="flex w-full flex-col gap-6">
        <div className="space-y-2 text-left">
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">Reset password</h1>
          <p className="text-sm text-muted-foreground">Enter your email and we&apos;ll send you a reset link.</p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <fieldset disabled={isSubmitting} className="min-w-0 space-y-3">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="sr-only">Email address</FormLabel>
                    <FormControl>
                      <Input
                        id="email"
                        type="email"
                        placeholder="Email address"
                        autoComplete="email"
                        className="h-12"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Turnstile onToken={setCaptchaToken} resetKey={captchaResetKey} />
              <Button className="h-12 w-full text-base" type="submit" disabled={Boolean(TURNSTILE_SITE_KEY) && !captchaToken}>
                Send reset link
              </Button>
            </fieldset>
          </form>
        </Form>

        {backToLogin}
      </div>
      {isSubmitting ? (
        <AuthCardOverlay title="Sending your reset link" description="One moment." />
      ) : null}
    </AuthCard>
  );
}
