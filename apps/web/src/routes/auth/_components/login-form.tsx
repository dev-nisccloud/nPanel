"use client";

import { zodFormResolver } from "@/lib/zod-form-resolver";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router";

import { toast } from "@/components/ui/sonner";

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { fetchRedirectTarget, goToRedirectTarget, getRequestedRedirectFromSearch, isMfaRedirectTarget, persistPendingAuthRedirect } from "@/lib/auth-redirect";
import type { MfaIntent } from "@/lib/mfa-auth";
import { captureEvent } from "@/lib/posthog";
import { AuthCardOverlay } from "@/routes/auth/_components/auth-card";
import { PasswordVisibilityToggle } from "@/routes/auth/_components/password-visibility-toggle";
import { MfaVerifyStep } from "@/routes/auth/_components/mfa-verify-step";
import { TURNSTILE_SITE_KEY, Turnstile } from "@/components/turnstile";
import { EMAIL_FORMAT_MESSAGE, useEmailFormatCheck } from "@/routes/auth/_components/use-email-format";

const FormSchema = z.object({
  email: z.string().email({ message: EMAIL_FORMAT_MESSAGE }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
});

type LoginAuthStep = "credentials" | "mfa";

type LoginFormProps = {
  onChromeVisibilityChange?: (visible: boolean) => void;
  onBusyChange?: (busy: boolean) => void;
};

export function LoginForm({ onChromeVisibilityChange, onBusyChange }: LoginFormProps) {
  const navigate = useNavigate();
  const { data: session, isPending } = authClient.useSession();
  const [step, setStep] = useState<LoginAuthStep>("credentials");
  const [mfaIntent, setMfaIntent] = useState<MfaIntent>("LOGIN");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [redirectFailed, setRedirectFailed] = useState(false);
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaResetKey, setCaptchaResetKey] = useState(0);

  const setAuthStep = useCallback((next: LoginAuthStep) => {
    setStep(next);
  }, []);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodFormResolver(FormSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });
  useEmailFormatCheck(form);

  useEffect(() => {
    setIsSubmitting(false);
    setRedirectFailed(false);
  }, []);

  const completeSignIn = useCallback(async () => {
    const target = await fetchRedirectTarget(50);
    const didRedirect = goToRedirectTarget(target, navigate);
    if (!didRedirect) {
      setRedirectFailed(true);
    }
  }, [navigate]);

  const beginMfaStep = useCallback(
    async (intent: MfaIntent) => {
      persistPendingAuthRedirect(getRequestedRedirectFromSearch(window.location.search));
      setMfaIntent(intent);
      setAuthStep("mfa");
    },
    [setAuthStep],
  );

  const resolvePostCredentials = useCallback(async () => {
    try {
      const target = await fetchRedirectTarget(50);
      if (isMfaRedirectTarget(target)) {
        await beginMfaStep("LOGIN");
        return;
      }
      const didRedirect = goToRedirectTarget(target, navigate);
      if (!didRedirect) {
        setRedirectFailed(true);
      }
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Could not continue sign-in.";
      toast.error("Sign-in error", { description: message });
    } finally {
      setIsSubmitting(false);
      setIsFinishing(false);
      setIsCheckingSession(false);
    }
  }, [beginMfaStep, navigate]);

  // Already signed in on arrival. A fresh sign-in resolves its own redirect in onSubmit.
  useEffect(() => {
    if (!isPending && session && step === "credentials" && !isSubmitting && !redirectFailed) {
      setIsCheckingSession(true);
      void resolvePostCredentials().finally(() => {
        setIsCheckingSession(false);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-run only when the session changes
  }, [session, isPending, step, resolvePostCredentials]);

  const isRedirecting = Boolean(session && !isPending && !redirectFailed && step === "credentials");
  const isBusy = step === "credentials" && (isSubmitting || isCheckingSession || isRedirecting);
  const overlay = !isBusy
    ? null
    : isSubmitting && !isFinishing
      ? { title: "Verifying your details", description: "Checking your email and password." }
      : isCheckingSession && !isFinishing
        ? { title: "Checking your session", description: "One moment." }
        : { title: "Signing you in", description: "Opening your nPanel dashboard." };

  useEffect(() => {
    onChromeVisibilityChange?.(step === "credentials");
  }, [onChromeVisibilityChange, step]);

  useEffect(() => {
    onBusyChange?.(isBusy);
  }, [onBusyChange, isBusy]);

  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    if (TURNSTILE_SITE_KEY && !captchaToken) {
      toast.error("Please complete the security check.");
      return;
    }
    try {
      setIsSubmitting(true);
      setUnverifiedEmail(null);

      let result;
      try {
        result = await authClient.signIn.email({
          email: data.email,
          password: data.password,
          fetchOptions: captchaToken ? { headers: { "x-captcha-response": captchaToken } } : undefined,
        });
      } catch (authError: unknown) {
        console.error("Auth client error:", authError);

        let errorMessage = "Please check your credentials and try again.";

        if (authError && typeof authError === "object") {
          const err = authError as Record<string, unknown>;
          if (err.message && typeof err.message === "string") {
            errorMessage = err.message;
          } else if (err.error && typeof err.error === "object") {
            const errObj = err.error as Record<string, unknown>;
            if (errObj.message && typeof errObj.message === "string") {
              errorMessage = errObj.message;
            }
          }
        }

        toast.error("Login failed", {
          description: errorMessage,
        });
        setIsSubmitting(false);
        return;
      }

      setCaptchaResetKey((value) => value + 1);

      if (result?.data) {
        captureEvent("user_logged_in", { method: "email" });
        setIsFinishing(true);
        await resolvePostCredentials();
        return;
      }

      if (result?.error?.code === "EMAIL_NOT_VERIFIED") {
        setUnverifiedEmail(data.email);
        setIsSubmitting(false);
        return;
      }

      if (result?.error) {
        const errorMessage = result.error.message || "Invalid credentials. Please try again.";
        toast.error("Login failed", {
          description: errorMessage,
        });
        setIsSubmitting(false);
      } else {
        toast.error("Login failed", {
          description: "Invalid credentials. Please try again.",
        });
        setIsSubmitting(false);
      }
    } catch (error: unknown) {
      console.error("Unexpected login error:", error);

      let errorMessage = "An unexpected error occurred. Please try again.";

      if (error && typeof error === "object" && "message" in error && typeof error.message === "string") {
        errorMessage = error.message;
      }

      toast.error("Login failed", {
        description: errorMessage,
      });
      setIsSubmitting(false);
    }
  };

  if (step === "mfa") {
    return (
      <MfaVerifyStep
        initialIntent={mfaIntent}
        onBack={() => {
          void authClient.signOut().finally(() => {
            setAuthStep("credentials");
          });
        }}
        onVerified={completeSignIn}
      />
    );
  }

  return (
    <>
    <Form {...form}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          form.handleSubmit(
            onSubmit,
            (errors) => {
              console.log("Form validation errors:", errors);
              const errorMessages = Object.values(errors)
                .map((error) => error?.message)
                .filter(Boolean);

              if (errorMessages.length > 0) {
                toast.error("Validation Error", {
                  description: errorMessages[0] as string,
                });
              }
            }
          )(e).catch((error) => {
            console.error("Form submission error:", error);
            toast.error("Submission Error", {
              description: error?.message || "An unexpected error occurred",
            });
          });
        }}
      >
        <fieldset disabled={isBusy} className="min-w-0 space-y-3">
        {unverifiedEmail ? (
          <div
            role="status"
            aria-live="polite"
            className="rounded-lg border border-primary/40 bg-primary/10 px-4 py-3 text-sm text-foreground"
          >
            <p className="font-semibold">Confirm your email to sign in</p>
            <p className="mt-1 text-muted-foreground">
              We&apos;ve sent a new link to <span className="font-medium text-foreground">{unverifiedEmail}</span>.
              Open it, then sign in here. The link expires in 1 hour. Check spam if you can&apos;t see it.
            </p>
          </div>
        ) : null}
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="sr-only">Email address</FormLabel>
              <FormControl>
                <Input id="email" type="email" placeholder="Email address" autoComplete="email" className="h-12" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="sr-only">Password</FormLabel>
              <FormControl>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Password"
                    autoComplete="current-password"
                    className="h-12 pr-12"
                    {...field}
                  />
                  <PasswordVisibilityToggle shown={showPassword} onToggle={() => setShowPassword((value) => !value)} />
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end">
          <Link
            to="/auth/forgot-password"
            className="relative text-sm text-foreground underline underline-offset-4 after:absolute after:-inset-x-2 after:-inset-y-3 after:content-['']"
          >
            Forgot your password?
          </Link>
        </div>
        <Turnstile onToken={setCaptchaToken} resetKey={captchaResetKey} />
        <Button className="h-12 w-full text-base" type="submit" disabled={Boolean(TURNSTILE_SITE_KEY) && !captchaToken}>
          Sign in
        </Button>
        </fieldset>
      </form>
    </Form>
    {overlay ? <AuthCardOverlay title={overlay.title} description={overlay.description} /> : null}
    </>
  );
}
