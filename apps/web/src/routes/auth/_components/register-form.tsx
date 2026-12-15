"use client";

import { zodFormResolver } from "@/lib/zod-form-resolver";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useState, useEffect } from "react";
import { useSearchParams } from "react-router";

import { toast } from "@/components/ui/sonner";

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { TermsAcceptanceField } from "@/routes/auth/_components/terms-acceptance-field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { redirectToTarget } from "@/lib/auth-redirect";
import { captureEvent } from "@/lib/posthog";
import { TURNSTILE_SITE_KEY, Turnstile } from "@/components/turnstile";
import { passwordChoiceIsReady, passwordQualityMessage } from "@npanel/auth/password-policy";
import { EMAIL_FORMAT_MESSAGE, useEmailFormatCheck } from "@/routes/auth/_components/use-email-format";
import { AuthCardOverlay } from "@/routes/auth/_components/auth-card";
import { NewPasswordFields } from "@/routes/auth/_components/new-password-fields";

const FormSchema = z
  .object({
    name: z.string().min(2, { message: "Name must be at least 2 characters." }),
    email: z.string().email({ message: EMAIL_FORMAT_MESSAGE }),
    password: z.string(),
    confirmPassword: z.string(),
    acceptTerms: z.boolean(),
  })
  .superRefine((data, ctx) => {
    const message = passwordQualityMessage(data.password, { name: data.name, email: data.email });
    if (message) ctx.addIssue({ code: "custom", message, path: ["password"] });
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  })
  .refine((data) => data.acceptTerms === true, {
    message: "You must accept the Terms and Conditions to create an account.",
    path: ["acceptTerms"],
  });

type RegisterFormProps = {
  termsAccepted: boolean;
  onTermsAcceptedChange: (accepted: boolean) => void;
  onBusyChange?: (busy: boolean) => void;
  onEmailSentChange?: (sent: boolean) => void;
};

export function RegisterForm({
  termsAccepted,
  onTermsAcceptedChange,
  onBusyChange,
  onEmailSentChange,
}: RegisterFormProps) {
  const [searchParams] = useSearchParams();
  const returnUrl = searchParams.get("returnUrl");
  const redirectPath = searchParams.get("redirect");
  const inviteCode = searchParams.get("code");
  
  const { data: session, isPending } = authClient.useSession();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEmailSent, setIsEmailSent] = useState(false);
  const [redirectFailed, setRedirectFailed] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaResetKey, setCaptchaResetKey] = useState(0);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodFormResolver(FormSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      acceptTerms: false,
    },
  });

  useEmailFormatCheck(form);
  const acceptTermsValue = form.watch("acceptTerms");
  const passwordValue = form.watch("password");
  const confirmPasswordValue = form.watch("confirmPassword");
  const nameValue = form.watch("name");
  const emailValue = form.watch("email");
  const passwordOwner = { name: nameValue, email: emailValue };
  const passwordReady = passwordChoiceIsReady(passwordValue, confirmPasswordValue, passwordOwner);
  useEffect(() => {
    onTermsAcceptedChange(acceptTermsValue === true);
  }, [acceptTermsValue, onTermsAcceptedChange]);

  // Reset state on mount to ensure clean state when component remounts
  useEffect(() => {
    setIsSubmitting(false);
    setIsEmailSent(false);
    setRedirectFailed(false);
  }, []);

  // Redirect if user is already authenticated
  useEffect(() => {
    if (!isPending && session) {
      redirectToTarget(0).then((didRedirect) => {
        if (!didRedirect) setRedirectFailed(true);
      }).catch(() => {
        setRedirectFailed(true);
      });
    }
  }, [session, isPending]);

  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    if (TURNSTILE_SITE_KEY && !captchaToken) {
      toast.error("Please complete the security check.");
      return;
    }
    try {
      setIsSubmitting(true);
      
      // Wrap the auth call in its own try-catch to ensure errors are caught
      let result;
      try {
        result = await authClient.signUp.email({
          email: data.email,
          password: data.password,
          name: data.name,
          acceptedTermsAndConditions: true,
          fetchOptions: captchaToken ? { headers: { "x-captcha-response": captchaToken } } : undefined,
        } as Parameters<typeof authClient.signUp.email>[0]);
        setCaptchaResetKey((value) => value + 1);
      } catch (authError: unknown) {
        // Handle auth client errors
        console.error("Auth client error:", authError);
        
        let errorMessage = "Please check your information and try again.";
        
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
        
        toast.error("Registration failed", {
          description: errorMessage,
        });
        setIsSubmitting(false);
        return;
      }
      
      if (result?.data) {
        captureEvent("user_signed_up", {
          method: "email",
          has_referred: Boolean(inviteCode),
        });
        captureEvent("email_verification_sent");
        setIsEmailSent(true);
        toast.success("Please check your email to verify your account");
        // Don't reset isSubmitting on success - keep state consistent
        return;
      } else if (result?.error) {
        // Handle error response from auth
        const errorMessage = result.error.message || "Unable to create account. Please try again.";
        toast.error("Registration failed", {
          description: errorMessage,
        });
        setIsSubmitting(false);
      } else {
        toast.error("Registration failed", {
          description: "Unable to create account. Please try again.",
        });
        setIsSubmitting(false);
      }
    } catch (error: unknown) {
      console.error("Unexpected registration error:", error);
      
      let errorMessage = "An unexpected error occurred. Please try again.";
      
      if (error && typeof error === "object" && "message" in error && typeof error.message === "string") {
        errorMessage = error.message;
      }
      
      toast.error("Registration failed", {
        description: errorMessage,
      });
      setIsSubmitting(false);
    }
  };

  // Redirecting an already signed-in user; if the redirect fails, show the form.
  const isRedirectingSession = !isPending && Boolean(session) && !redirectFailed;
  const isBusy = !isEmailSent && (isSubmitting || isRedirectingSession);

  useEffect(() => {
    onBusyChange?.(isBusy);
  }, [isBusy, onBusyChange]);

  useEffect(() => {
    onEmailSentChange?.(isEmailSent);
  }, [isEmailSent, onEmailSentChange]);

  if (isEmailSent) {
    const successMessage = redirectPath && inviteCode
      ? "We've sent a verification link to your email address. After verifying, you'll be redirected back to accept the organization invitation."
      : "We've sent a verification link to your email address. Please click the link to verify your account and get started.";
    
    return (
      <div className="space-y-4 py-2 text-center motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-95 motion-safe:duration-300">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
          <svg aria-hidden className="size-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Check your email</h1>
        <p className="text-sm text-muted-foreground">{successMessage}</p>
      </div>
    );
  }

  const overlay = isRedirectingSession
    ? { title: "You're already signed in", description: "Opening your nPanel dashboard." }
    : isSubmitting
      ? { title: "Creating your account", description: "Setting up your nPanel account." }
      : null;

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
              // Handle validation errors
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
        <fieldset disabled={isBusy} className="min-w-0 space-y-1.5">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="sr-only">Full name</FormLabel>
              <FormControl>
                <Input id="name" type="text" placeholder="Full name" autoComplete="name" className="h-11" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="sr-only">Email address</FormLabel>
              <FormControl>
                <Input id="email" type="email" placeholder="Email address" autoComplete="email" className="h-11" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <NewPasswordFields control={form.control} setValue={form.setValue} owner={passwordOwner} />
        <FormField
          control={form.control}
          name="acceptTerms"
          render={({ field }) => (
            <TermsAcceptanceField field={field} id="register-accept-terms" />
          )}
        />
        <Turnstile onToken={setCaptchaToken} resetKey={captchaResetKey} />
        <Button
          className="h-11 w-full text-base"
          type="submit"
          disabled={isSubmitting || !termsAccepted || !passwordReady || (Boolean(TURNSTILE_SITE_KEY) && !captchaToken)}
        >
          Create account
        </Button>
        </fieldset>
      </form>
    </Form>
    {overlay ? <AuthCardOverlay title={overlay.title} description={overlay.description} /> : null}
    </>
  );
}
