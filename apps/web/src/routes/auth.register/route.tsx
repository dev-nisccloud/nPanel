"use client";

import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";

import { toast } from "@/components/ui/sonner";
import { persistPendingAuthRedirect } from "@/lib/auth-redirect";

import { AuthCard } from "@/routes/auth/_components/auth-card";
import { RegisterForm } from "@/routes/auth/_components/register-form";
import { GoogleButton } from "@/routes/auth/_components/social-auth/google-button";

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [isEmailSent, setIsEmailSent] = useState(false);
  const authSearch = searchParams.toString();
  const loginHref = authSearch ? `/auth/login?${authSearch}` : "/auth/login";

  useEffect(() => {
    const error = searchParams.get("error");
    const message = searchParams.get("message");

    if (error && message) {
      toast.error(decodeURIComponent(message));
    } else if (error === "oauth_failed") {
      toast.error("Google sign-up failed", {
        description: "Please try again or use email registration.",
      });
    }
  }, [searchParams]);

  useEffect(() => {
    const redirectPath = searchParams.get("redirect");
    const inviteCode = searchParams.get("code");

    if (redirectPath) {
      persistPendingAuthRedirect(redirectPath);
    }

    if (redirectPath && inviteCode) {
      sessionStorage.setItem("pendingInviteRedirect", redirectPath);
      sessionStorage.setItem("pendingInviteCode", inviteCode);
    }
  }, [searchParams]);

  return (
    <AuthCard busy={isBusy} className="p-4 sm:p-5">
      <div className="flex w-full flex-col gap-3">
        {!isEmailSent ? (
          <div className="space-y-1 text-left">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">Create account</h1>
            <p className="text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link className="font-medium text-primary underline underline-offset-4" to={loginHref}>
                Sign in
              </Link>
            </p>
          </div>
        ) : null}
        <RegisterForm
          termsAccepted={termsAccepted}
          onTermsAcceptedChange={setTermsAccepted}
          onBusyChange={setIsBusy}
          onEmailSentChange={setIsEmailSent}
        />
        {!isEmailSent ? (
          <div className="space-y-2">
            <div className="relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t after:border-border">
              <span className="relative z-10 bg-card px-2 text-muted-foreground">or sign up with</span>
            </div>
            <GoogleButton
              variant="outline"
              className="h-11 w-full"
              mode="signup"
              termsAccepted={termsAccepted}
              disabled={!termsAccepted || isBusy}
            />
          </div>
        ) : null}
      </div>
    </AuthCard>
  );
}
