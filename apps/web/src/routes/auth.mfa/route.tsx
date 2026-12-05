"use client";

import { useNavigate } from "react-router";

import { authPathWithRedirect, redirectToTarget } from "@/lib/auth-redirect";
import { AuthCard } from "@/routes/auth/_components/auth-card";
import { MfaVerifyStep } from "@/routes/auth/_components/mfa-verify-step";

export default function MfaVerifyPage() {
  const navigate = useNavigate();
  const loginHref = authPathWithRedirect("/auth/login");

  return (
    <AuthCard>
      <MfaVerifyStep
        bootstrapOnMount
        onBack={() => {
          void navigate(loginHref);
        }}
        onVerified={async () => {
          await redirectToTarget(0, navigate);
        }}
      />
    </AuthCard>
  );
}
