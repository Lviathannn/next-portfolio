import { useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { AuthPreviewPanel } from "../components/AuthPreviewPanel";
import { ForgotPasswordForm } from "../components/ForgotPasswordForm";
import { SignInForm } from "../components/SignInForm";

type AuthView = "sign-in" | "forgot-password";

export function AuthPage() {
  const [view, setView] = useState<AuthView>("forgot-password");

  return (
    <div className="bg-background text-foreground grid min-h-screen w-full grid-cols-1 lg:grid-cols-12">
      <AuthPreviewPanel />

      <main className="relative flex min-h-screen flex-col justify-between px-6 py-8 sm:px-10 lg:col-span-5 lg:px-14 lg:py-12">
        <div className="flex items-center justify-between gap-4">
          <div className="lg:hidden">
            <BrandLogo label="CMS" />
          </div>
          <span className="text-muted-foreground hidden font-mono text-xs lg:inline">
            Private workspace
          </span>
        </div>

        <div className="mx-auto my-12 w-full max-w-95">
          {view === "sign-in" && (
            <SignInForm onSwitchToForgot={() => setView("forgot-password")} />
          )}

          {view === "forgot-password" && (
            <ForgotPasswordForm onBackToSignIn={() => setView("sign-in")} />
          )}
        </div>

        <footer className="text-muted-foreground flex items-center justify-center pt-6 font-mono text-xs">
          &copy; 2026 Muhammad Asrul. All rights reserved.
        </footer>
      </main>
    </div>
  );
}
