"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { REGEXP_ONLY_DIGITS } from "input-otp";

import { Button } from "@/components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { toast } from "@/components/ui/sonner";
import { OtpExpiryCountdown } from "@/components/otp-expiry-countdown";
import { AuthCardOverlay, useAuthCard } from "@/routes/auth/_components/auth-card";
import {
  fetchMfaStatus,
  mfaIntentFromStatus,
  mfaVerificationRequired,
  sendMfaChallenge,
  verifyMfaCode,
  type MfaIntent,
} from "@/lib/mfa-auth";
import { captureEvent } from "@/lib/posthog";

type MfaVerifyStepProps = {
  /** When true, checks status and sends OTP on mount (standalone /auth/mfa page). */
  bootstrapOnMount?: boolean;
  /** When set, skips status fetch and sends OTP immediately (post-login handoff). */
  initialIntent?: MfaIntent;
  onBack?: () => void;
  onVerified: () => void | Promise<void>;
};

export function MfaVerifyStep({
  bootstrapOnMount = false,
  initialIntent,
  onBack,
  onVerified,
}: MfaVerifyStepProps) {
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(bootstrapOnMount);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSendingCode, setIsSendingCode] = useState(false);
  const [mfaMode, setMfaMode] = useState<MfaIntent>(initialIntent ?? "LOGIN");
  const [otpExpiresAt, setOtpExpiresAt] = useState<string | null>(null);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [isVerified, setIsVerified] = useState(false);
  const otpRef = useRef<HTMLInputElement>(null);
  const verifyingRef = useRef(false);
  const { shake } = useAuthCard();
  const hasBootstrappedRef = useRef(false);
  const hasSentInitialCodeRef = useRef(false);

  const sendCode = useCallback(
    async (intent: MfaIntent, options?: { silent?: boolean }) => {
      try {
        setIsSendingCode(true);
        const expiresAt = await sendMfaChallenge(intent);
        if (expiresAt) {
          setOtpExpiresAt(expiresAt);
        }

        if (!options?.silent) {
          toast.success(intent === "SETUP" ? "Setup code sent" : "Verification code sent", {
            description:
              intent === "SETUP"
                ? "Confirm this code to activate two-factor authentication."
                : "Check your email inbox for your 6-digit code.",
          });
        }
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : "Failed to send verification code";
        toast.error("Could not send code", { description: message });
        throw error;
      } finally {
        setIsSendingCode(false);
      }
    },
    [],
  );

  useEffect(() => {
    if (initialIntent && !hasSentInitialCodeRef.current) {
      hasSentInitialCodeRef.current = true;
      setMfaMode(initialIntent);
      void sendCode(initialIntent, { silent: true }).catch(() => undefined);
      return;
    }

    if (!bootstrapOnMount || hasBootstrappedRef.current) return;
    hasBootstrappedRef.current = true;

    const bootstrap = async () => {
      try {
        const status = await fetchMfaStatus();
        if (!mfaVerificationRequired(status)) {
          await onVerified();
          return;
        }

        const mode = mfaIntentFromStatus(status);
        setMfaMode(mode);
        await sendCode(mode, { silent: true });
      } catch (error: unknown) {
        const message =
          error instanceof Error
            ? error.message
            : "Could not initialize two-factor verification.";
        toast.error("MFA error", { description: message });
      } finally {
        setIsLoading(false);
      }
    };

    void bootstrap();
  }, [bootstrapOnMount, initialIntent, onVerified, sendCode]);

  const isCodeComplete = /^\d{6}$/.test(code.trim());

  const verifyCode = async (value: string) => {
    const normalized = value.trim();
    if (!/^\d{6}$/.test(normalized) || verifyingRef.current) return;

    verifyingRef.current = true;
    setCodeError(null);
    try {
      setIsSubmitting(true);
      await verifyMfaCode(normalized, mfaMode);
      if (mfaMode === "SETUP") {
        captureEvent("mfa_enabled");
      } else {
        captureEvent("user_logged_in", { method: "mfa" });
      }
    } catch (error: unknown) {
      verifyingRef.current = false;
      setIsSubmitting(false);
      setCodeError(error instanceof Error ? error.message : "That code is not right. Try again.");
      setCode("");
      shake();
      window.requestAnimationFrame(() => otpRef.current?.focus());
      return;
    }

    setIsSubmitting(false);
    setIsVerified(true);
    await new Promise((resolve) => window.setTimeout(resolve, 450));
    await onVerified();
  };

  const overlay = isLoading
    ? { title: "Preparing verification", description: "Sending a code to your email.", tone: "loading" as const }
    : isVerified
      ? {
          title: mfaMode === "SETUP" ? "Two-step verification is on" : "Code verified",
          description: "Opening your nPanel dashboard.",
          tone: "success" as const,
        }
      : isSubmitting
        ? { title: "Verifying your code", description: "One moment.", tone: "loading" as const }
        : null;

  return (
    <>
    <div className="space-y-6">
      <div className="space-y-2 text-left">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Verify it's you</h1>
        <p className="text-sm text-muted-foreground">
          Enter the 6-digit code sent to your email. We&apos;ll sign you in as soon as it&apos;s complete.
        </p>
      </div>

      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!isCodeComplete || isSendingCode) return;
          void verifyCode(code);
        }}
      >
        <OtpExpiryCountdown expiresAt={otpExpiresAt} />
        <InputOTP
          ref={otpRef}
          value={code}
          onChange={(value) => {
            setCode(value.replace(/\D/g, ""));
            if (codeError) setCodeError(null);
          }}
          onComplete={(value: string) => {
            void verifyCode(value);
          }}
          maxLength={6}
          pattern={REGEXP_ONLY_DIGITS}
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus
          disabled={isSubmitting || isVerified}
          aria-label="6-digit code"
          aria-invalid={Boolean(codeError)}
          aria-describedby={codeError ? "mfa-code-error" : undefined}
          containerClassName="justify-between gap-2"
        >
          <InputOTPGroup className="w-full justify-between gap-2">
            {Array.from({ length: 6 }, (_, index) => (
              <InputOTPSlot
                key={index}
                index={index}
                aria-invalid={Boolean(codeError)}
                className="h-14 flex-1 rounded-xl border text-xl font-semibold first:rounded-xl first:border last:rounded-xl"
              />
            ))}
          </InputOTPGroup>
        </InputOTP>
        {codeError ? (
          <p id="mfa-code-error" role="alert" className="text-sm text-destructive">
            {codeError}
          </p>
        ) : null}
        <Button
          type="submit"
          className="h-12 w-full text-base"
          disabled={!isCodeComplete || isSubmitting || isSendingCode || isVerified}
        >
          Verify code
        </Button>
        <div className="text-center">
          <button
            type="button"
            className="text-sm text-primary hover:underline disabled:text-muted-foreground disabled:no-underline"
            onClick={() => {
              void sendCode(mfaMode);
            }}
            disabled={isSubmitting || isSendingCode}
          >
            {isSendingCode ? "Sending..." : "Resend code"}
          </button>
        </div>
      </form>

      {onBack ? (
        <div className="text-center text-sm">
          <button
            type="button"
            className="text-primary hover:underline"
            onClick={onBack}
          >
            Back to login
          </button>
        </div>
      ) : null}
    </div>
    {overlay ? (
      <AuthCardOverlay title={overlay.title} description={overlay.description} tone={overlay.tone} />
    ) : null}
    </>
  );
}
