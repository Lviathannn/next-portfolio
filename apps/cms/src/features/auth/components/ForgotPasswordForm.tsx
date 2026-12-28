import { useState } from "react";
import { useFormik } from "formik";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { validateWithZod } from "@/lib/formik-zod";
import { forgotPasswordSchema, type ForgotPasswordValues } from "../schemas";

type ForgotPasswordFormProps = {
  onBackToSignIn: () => void;
};

export function ForgotPasswordForm({
  onBackToSignIn,
}: ForgotPasswordFormProps) {
  const [sentEmail, setSentEmail] = useState<string | null>(null);

  const formik = useFormik<ForgotPasswordValues>({
    initialValues: {
      email: "",
    },
    validate: validateWithZod(forgotPasswordSchema),
    onSubmit: (values, { setSubmitting }) => {
      // Slicing mode: API integration comes in the next step.
      setSentEmail(values.email);
      setSubmitting(false);
    },
  });

  const emailError = formik.touched.email ? formik.errors.email : undefined;

  return (
    <div className="w-full space-y-8">
      <div className="space-y-4">
        <button
          type="button"
          onClick={onBackToSignIn}
          className="text-muted-foreground hover:text-foreground focus-visible:text-foreground inline-flex cursor-pointer items-center gap-2 text-xs font-medium transition-colors duration-150 focus-visible:outline-none"
        >
          <ArrowLeft size={14} strokeWidth={1.5} />
          Back to sign in
        </button>

        <header className="space-y-2">
          <h1 className="text-foreground text-2xl leading-tight font-medium tracking-[-0.025em] sm:text-[1.75rem]">
            Reset password
          </h1>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Enter your account email and we will send a password reset link.
          </p>
        </header>
      </div>

      {sentEmail ? (
        <div className="space-y-6">
          <div
            role="status"
            className="border-primary/30 bg-primary/[0.08] flex items-start gap-3 rounded-xl border p-4 text-sm text-slate-200"
          >
            <Check
              size={16}
              strokeWidth={1.75}
              className="text-primary mt-0.5 shrink-0"
            />
            <div className="space-y-1">
              <p className="text-foreground font-medium">Reset link queued</p>
              <p className="text-muted-foreground text-xs leading-relaxed">
                Validation passed for{" "}
                <span className="text-foreground font-mono">{sentEmail}</span>.
                Connect BetterAuth password reset to send emails.
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={onBackToSignIn}
          >
            Return to sign in
          </Button>
        </div>
      ) : (
        <form onSubmit={formik.handleSubmit} noValidate className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="forgot-email">Email</Label>
            <Input
              id="forgot-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="work.asrul@gmail.com"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              aria-invalid={Boolean(emailError)}
              aria-describedby={emailError ? "forgot-email-error" : undefined}
            />
            {emailError && (
              <p
                id="forgot-email-error"
                role="alert"
                className="text-destructive text-xs"
              >
                {emailError}
              </p>
            )}
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={formik.isSubmitting}
          >
            Send reset link
            <ArrowRight size={16} strokeWidth={1.75} />
          </Button>
        </form>
      )}
    </div>
  );
}
