import { Outlet, isRouteErrorResponse } from "react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import { AuthRightPanelCarousel } from "@/routes/auth/_components/auth-right-panel-carousel";

export default function Layout() {
  return (
    <main>
      <div className="grid min-h-dvh bg-background lg:grid-cols-[minmax(0,1fr)_minmax(420px,0.92fr)]">
        <div className="relative order-1 flex min-h-dvh flex-col bg-[radial-gradient(70%_50%_at_50%_45%,color-mix(in_oklch,var(--primary)_7%,transparent),transparent_75%)] px-6 py-2 sm:px-10">
          <header className="flex items-center">
            <a href="https://nisccloud.com" aria-label="Nisc Cloud home" className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <img src="/nisclogooriginal.png" alt="Nisc Cloud" width={148} height={40} className="h-7 w-auto" />
            </a>
          </header>
          <div className="mx-auto my-auto w-full max-w-[420px] py-1">
            <Outlet />
          </div>
          <footer className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span>© {new Date().getFullYear()} Nisc Cloud. All rights reserved.</span>
            <nav aria-label="Legal" className="flex items-center gap-3">
              <a href="https://nisccloud.com/privacy" target="_blank" rel="noreferrer" className="hover:text-foreground">
                Privacy Policy
              </a>
              <span aria-hidden>·</span>
              <a href="https://nisccloud.com/terms" target="_blank" rel="noreferrer" className="hover:text-foreground">
                Terms and Conditions
              </a>
            </nav>
          </footer>
        </div>
        <div className="relative order-2 hidden min-h-dvh p-3 lg:block">
          <AuthRightPanelCarousel />
        </div>
      </div>
    </main>
  );
}

export function ErrorBoundary({ error }: { error: any }) {
  let message = "An error occurred while processing your request";
  let details = "Please try again or contact support if the problem persists.";

  if (isRouteErrorResponse(error)) {
    if (error.status === 404) {
      details = "The page you are looking for does not exist.";
    } else {
      details = error.statusText || details;
    }
  } else if (error instanceof Error) {
    details = error.message;
  }

  return (
    <div className="flex min-h-dvh items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-900">
            <AlertCircle className="h-6 w-6 text-red-600 dark:text-red-400" />
          </div>
          <CardTitle className="text-center">Something went wrong</CardTitle>
          <CardDescription className="text-center">{message}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-center text-sm text-muted-foreground">{details}</p>
          <div className="flex flex-col gap-2">
            <Button onClick={() => window.location.reload()} className="h-12 w-full">
              Try Again
            </Button>
            <Button
              variant="outline"
              onClick={() => (window.location.href = "/auth/login")}
              className="w-full"
            >
              Back to Login
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

