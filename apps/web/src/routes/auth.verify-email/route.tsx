"use client";

import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";

import { CheckCircle, XCircle } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { captureEvent } from "@/lib/posthog";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/sonner";
import { AuthCard, AuthCardOverlay } from "@/routes/auth/_components/auth-card";

type EmailChangeRequestType =
  | "change-email-confirmation"
  | "change-email-verification"
  | null;

function peekVerificationRequestType(token: string | null): EmailChangeRequestType {
  if (!token) return null;
  try {
    const payload = token.split(".")[1];
    if (!payload) return null;
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const json = JSON.parse(atob(normalized)) as { requestType?: string };
    if (
      json.requestType === "change-email-confirmation" ||
      json.requestType === "change-email-verification"
    ) {
      return json.requestType;
    }
    return null;
  } catch {
    return null;
  }
}

function resolvePostVerifyRedirect(searchParams: URLSearchParams): string {
  const redirectPath =
    searchParams.get("redirect") ??
    (typeof sessionStorage !== "undefined"
      ? sessionStorage.getItem("pendingInviteRedirect")
      : null);
  const inviteCode =
    searchParams.get("code") ??
    (typeof sessionStorage !== "undefined"
      ? sessionStorage.getItem("pendingInviteCode")
      : null);

  if (redirectPath === "/accept-invite" && inviteCode) {
    return `/accept-invite?code=${encodeURIComponent(inviteCode)}`;
  }

  const emailChangeReturnTo =
    typeof sessionStorage !== "undefined"
      ? sessionStorage.getItem("pendingEmailChangeReturnTo")
      : null;
  if (emailChangeReturnTo) {
    return emailChangeReturnTo;
  }

  return "/";
}

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState<"pending" | "success" | "error">(
    "pending",
  );
  const [errorMessage, setErrorMessage] = useState("");

  const token = searchParams.get("token");
  const requestType = useMemo(() => peekVerificationRequestType(token), [token]);

  useEffect(() => {
    if (!token) {
      setVerificationStatus("error");
      setErrorMessage("No verification token provided");
      return;
    }

    const verifyEmail = async () => {
      setIsVerifying(true);
      try {
        const result = await authClient.verifyEmail({
          query: { token: token },
        });

        if (result.error) {
          setVerificationStatus("error");
          setErrorMessage(result.error.message || "Failed to verify email");
          toast.error("Verification failed", {
            description: result.error.message || "Failed to verify email",
          });
          return;
        }

        if (requestType === "change-email-confirmation") {
          captureEvent("email_change_confirmed");
          setVerificationStatus("success");
          toast.success("Change approved", {
            description: "Check your new email inbox for a verification link to finish the update.",
          });
          return;
        }

        if (requestType === "change-email-verification") {
          captureEvent("email_change_completed");
          setVerificationStatus("success");
          toast.success("Email updated successfully!");

          setTimeout(() => {
            const returnTo = resolvePostVerifyRedirect(new URLSearchParams(window.location.search));
            sessionStorage.removeItem("pendingEmailChangeReturnTo");
            window.location.href = returnTo;
          }, 2000);
          return;
        }

        captureEvent("email_verified");
        setVerificationStatus("success");
        toast.success("Email verified successfully!");

        setTimeout(() => {
          const params = new URLSearchParams(window.location.search);
          const redirectPath =
            params.get("redirect") ?? sessionStorage.getItem("pendingInviteRedirect");
          const inviteCode = params.get("code") ?? sessionStorage.getItem("pendingInviteCode");

          if (redirectPath === "/accept-invite" && inviteCode) {
            sessionStorage.removeItem("pendingInviteRedirect");
            sessionStorage.removeItem("pendingInviteCode");
            window.location.href = `/accept-invite?code=${encodeURIComponent(inviteCode)}`;
            return;
          }

          window.location.href = "/";
        }, 2000);
      } catch (error: unknown) {
        setVerificationStatus("error");

        let msg = "Email verification failed. Please try again.";
        if (error && typeof error === "object") {
          const e = error as Record<string, unknown>;
          if (typeof e.message === "string") msg = e.message;
        }

        setErrorMessage(msg);
        toast.error("Verification failed", {
          description: msg,
        });
      } finally {
        setIsVerifying(false);
      }
    };

    void verifyEmail();
  }, [token, requestType]);

  const successTitle =
    requestType === "change-email-confirmation"
      ? "Change approved"
      : requestType === "change-email-verification"
        ? "Email updated!"
        : "Email verified!";

  const successDescription =
    requestType === "change-email-confirmation"
      ? "We've sent a verification link to your new email address. Open that inbox and verify to finish changing your account email."
      : requestType === "change-email-verification"
        ? "Your account email has been updated. You will be redirected shortly."
        : searchParams.get("redirect") === "/accept-invite"
          ? "Your email has been successfully verified. You will be redirected back to accept the organization invitation."
          : "Your email has been successfully verified. You will be redirected shortly.";

  const renderContent = () => {
    if (verificationStatus === "success") {
      const continueHref =
        requestType === "change-email-confirmation"
          ? "/auth/login"
          : resolvePostVerifyRedirect(searchParams);

      return (
        <div className="space-y-6 text-center motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-95 motion-safe:duration-300">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <CheckCircle aria-hidden className="size-7" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">{successTitle}</h1>
            <p className="text-sm text-muted-foreground">{successDescription}</p>
          </div>
          <Button className="h-12 w-full text-base" asChild>
            <Link to={continueHref}>
              {requestType === "change-email-confirmation"
                ? "Back to sign in"
                : requestType === "change-email-verification"
                  ? "Continue to account"
                  : searchParams.get("redirect") === "/accept-invite" ||
                      (typeof sessionStorage !== "undefined" &&
                        sessionStorage.getItem("pendingInviteRedirect") === "/accept-invite")
                    ? "Continue to organization invitation"
                    : "Continue to your nPanel dashboard"}
            </Link>
          </Button>
        </div>
      );
    }

    if (verificationStatus === "error") {
      return (
        <div className="space-y-6 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <XCircle aria-hidden className="size-7" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">Verification failed</h1>
            <p className="text-sm text-muted-foreground">{errorMessage}</p>
          </div>
          <div className="space-y-3">
            <Button className="h-12 w-full text-base" asChild>
              <Link to="/auth/login">Back to sign in</Link>
            </Button>
            <Button className="h-12 w-full text-base" variant="outline" asChild>
              <Link to="/auth/register">Create an account again</Link>
            </Button>
          </div>
        </div>
      );
    }

    return <div aria-hidden className="min-h-56" />;
  };

  return (
    <AuthCard busy={isVerifying || verificationStatus === "pending"}>
      {renderContent()}
      {verificationStatus === "pending" ? (
        <AuthCardOverlay
          title={requestType?.startsWith("change-email") ? "Processing your email change" : "Verifying your email"}
          description="One moment."
        />
      ) : null}
    </AuthCard>
  );
}
