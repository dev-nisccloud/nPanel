"use client";

import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";

import { authPathWithRedirect, redirectToTarget } from "@/lib/auth-redirect";
import { fetchReauthStatus, submitReauthPassword } from "@/lib/reauth-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/sonner";
import { AuthCard, AuthCardOverlay } from "@/routes/auth/_components/auth-card";
import { PasswordVisibilityToggle } from "@/routes/auth/_components/password-visibility-toggle";

export default function ReauthPage() {
  const navigate = useNavigate();
  const loginHref = authPathWithRedirect("/auth/login");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const status = await fetchReauthStatus();
        if (cancelled) return;
        if (!status.required) {
          await redirectToTarget(0, navigate);
          return;
        }
        setEmail(status.email ?? null);
      } catch (error: unknown) {
        if (cancelled) return;
        const message =
          error instanceof Error ? error.message : "Unable to verify session";
        toast.error(message);
        navigate(loginHref, { replace: true });
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [navigate, loginHref]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!password.trim()) {
      toast.error("Enter your password to continue");
      return;
    }
    try {
      setIsSubmitting(true);
      await submitReauthPassword(password);
      toast.success("Identity confirmed");
      await redirectToTarget(0, navigate);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Re-authentication failed";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const overlay = isLoading
    ? { title: "Checking your session", description: "One moment." }
    : isSubmitting
      ? { title: "Confirming it's you", description: "Checking your password." }
      : null;

  return (
    <AuthCard busy={isLoading || isSubmitting}>
      <div className="flex w-full flex-col gap-6">
        <div className="space-y-2 text-left">
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">Confirm it&apos;s you</h1>
          <p className="text-sm text-muted-foreground">
            We noticed a change in your network location. Enter your password to continue
            {email ? (
              <>
                {" "}as <span className="font-medium text-foreground">{email}</span>
              </>
            ) : null}
            .
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <fieldset disabled={isLoading || isSubmitting} className="min-w-0 space-y-3">
            <Label htmlFor="reauth-password" className="sr-only">
              Password
            </Label>
            <div className="relative">
              <Input
                id="reauth-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Password"
                className="h-12 pr-12"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
                required
              />
              <PasswordVisibilityToggle shown={showPassword} onToggle={() => setShowPassword((visible) => !visible)} />
            </div>
            <Button type="submit" className="h-12 w-full text-base">
              Continue
            </Button>
          </fieldset>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          Not you?{" "}
          <Link className="font-medium text-primary underline underline-offset-4" to={loginHref}>
            Sign in with another account
          </Link>
        </p>
      </div>
      {overlay ? <AuthCardOverlay title={overlay.title} description={overlay.description} /> : null}
    </AuthCard>
  );
}
