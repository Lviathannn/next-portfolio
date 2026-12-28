import { useState } from "react";
import { useFormik } from "formik";
import { ArrowRight, Check, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { validateWithZod } from "@/lib/formik-zod";
import { signInSchema, type SignInValues } from "../schemas";

type SignInFormProps = {
  onSwitchToForgot: () => void;
};

export function SignInForm({ onSwitchToForgot }: SignInFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  const formik = useFormik<SignInValues>({
    initialValues: {
      email: "",
      password: "",
      rememberMe: true,
    },
    validate: validateWithZod(signInSchema),
    onSubmit: (values, { setSubmitting }) => {
      // Slicing mode: API integration with BetterAuth comes in the next step.
      setSubmittedEmail(values.email);
      setSubmitting(false);
    },
  });

  const emailError = formik.touched.email ? formik.errors.email : undefined;
  const passwordError = formik.touched.password
    ? formik.errors.password
    : undefined;

  return (
    <div className="w-full space-y-8">
      <header className="space-y-2">
        <h1 className="text-foreground text-2xl leading-tight font-medium tracking-[-0.025em] sm:text-[1.75rem]">
          Sign in to Asrul CMS
        </h1>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Enter your admin credentials to manage portfolio content.
        </p>
      </header>

      <form onSubmit={formik.handleSubmit} noValidate className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="signin-email">Email</Label>
          <Input
            id="signin-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="work.asrul@gmail.com"
            value={formik.values.email}
            onChange={(e) => {
              setSubmittedEmail(null);
              formik.handleChange(e);
            }}
            onBlur={formik.handleBlur}
            aria-invalid={Boolean(emailError)}
            aria-describedby={emailError ? "signin-email-error" : undefined}
          />
          {emailError && (
            <p
              id="signin-email-error"
              role="alert"
              className="text-destructive text-xs"
            >
              {emailError}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="signin-password">Password</Label>
            <button
              type="button"
              onClick={onSwitchToForgot}
              className="text-muted-foreground hover:text-foreground focus-visible:text-foreground cursor-pointer text-xs transition-colors duration-150 focus-visible:outline-none"
            >
              Forgot password?
            </button>
          </div>

          <div className="relative">
            <Input
              id="signin-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={formik.values.password}
              onChange={(e) => {
                setSubmittedEmail(null);
                formik.handleChange(e);
              }}
              onBlur={formik.handleBlur}
              aria-invalid={Boolean(passwordError)}
              aria-describedby={
                passwordError ? "signin-password-error" : undefined
              }
              className="pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="text-muted-foreground hover:text-foreground focus-visible:ring-ring absolute top-1/2 right-2.5 flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none"
            >
              {showPassword ? (
                <EyeOff size={16} strokeWidth={1.5} />
              ) : (
                <Eye size={16} strokeWidth={1.5} />
              )}
            </button>
          </div>

          {passwordError && (
            <p
              id="signin-password-error"
              role="alert"
              className="text-destructive text-xs"
            >
              {passwordError}
            </p>
          )}
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 select-none">
          <input
            type="checkbox"
            name="rememberMe"
            checked={formik.values.rememberMe}
            onChange={formik.handleChange}
            className="accent-primary border-input bg-background h-4 w-4 cursor-pointer rounded border"
          />
          <span className="text-muted-foreground text-sm">
            Keep me signed in on this device
          </span>
        </label>

        {submittedEmail && (
          <div
            role="status"
            className="border-primary/30 bg-primary/[0.08] flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-xs text-slate-200"
          >
            <Check
              size={15}
              strokeWidth={1.75}
              className="text-primary mt-0.5 shrink-0"
            />
            <span>
              Validation passed for{" "}
              <span className="text-foreground font-mono">
                {submittedEmail}
              </span>
              . Ready to connect BetterAuth sign-in.
            </span>
          </div>
        )}

        <Button type="submit" className="w-full" disabled={formik.isSubmitting}>
          Sign in
          <ArrowRight size={16} strokeWidth={1.75} />
        </Button>
      </form>
    </div>
  );
}
