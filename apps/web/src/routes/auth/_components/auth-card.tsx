import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

type AuthCardContextValue = {
  /** Shake the whole card, e.g. after a wrong verification code. */
  shake: () => void;
};

const AuthCardContext = createContext<AuthCardContextValue>({ shake: () => undefined });

export function useAuthCard() {
  return useContext(AuthCardContext);
}

type AuthCardProps = {
  children: ReactNode;
  busy?: boolean;
  className?: string;
};

/** Sign-in surface. An `AuthCardOverlay` rendered anywhere inside covers the whole card. */
export function AuthCard({ children, busy = false, className }: AuthCardProps) {
  const [shaking, setShaking] = useState(false);

  const shake = useCallback(() => {
    setShaking(false);
    requestAnimationFrame(() => setShaking(true));
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate?.(120);
    }
  }, []);

  const value = useMemo(() => ({ shake }), [shake]);

  return (
    <AuthCardContext.Provider value={value}>
      <div
        aria-busy={busy}
        onAnimationEnd={(event) => {
          if (event.target === event.currentTarget) setShaking(false);
        }}
        className={cn(
          "relative isolate w-full overflow-hidden rounded-2xl border border-border/70 bg-card p-6 text-card-foreground",
          "shadow-[0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-12px_rgb(0_0_0/0.14)] dark:shadow-[0_1px_2px_rgb(0_0_0/0.3),0_16px_40px_-16px_rgb(0_0_0/0.6)]",
          shaking && "motion-safe:animate-auth-shake",
          className,
        )}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent"
        />
        {children}
      </div>
    </AuthCardContext.Provider>
  );
}

type AuthCardOverlayProps = {
  title: string;
  description?: string;
  tone?: "loading" | "success";
};

export function AuthCardOverlay({ title, description, tone = "loading" }: AuthCardOverlayProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 rounded-[inherit] bg-card/80 px-6 text-center backdrop-blur-md motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200"
    >
      {tone === "success" ? (
        <span
          key="success"
          className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_8px_24px_-8px_var(--primary)] motion-safe:animate-in motion-safe:zoom-in-50 motion-safe:duration-300"
        >
          <Check aria-hidden className="size-6" strokeWidth={3} />
        </span>
      ) : (
        <span key="loading" className="relative flex size-12 items-center justify-center">
          <span aria-hidden className="absolute inset-0 rounded-full border-2 border-primary/15" />
          <span
            aria-hidden
            className="absolute inset-0 rounded-full border-2 border-transparent border-t-primary motion-safe:animate-spin"
          />
          <span aria-hidden className="size-2 rounded-full bg-primary" />
        </span>
      )}
      <div className="space-y-1">
        <p className="text-base font-semibold tracking-tight text-foreground">{title}</p>
        {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
      </div>
    </div>
  );
}
