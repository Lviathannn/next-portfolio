import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Form, Formik } from "formik";
import { ArrowLeft, ArrowRight, Loader2, RotateCw } from "lucide-react";
import { toast } from "sonner";
import {
  FormFieldInput,
  FormFieldOtp,
  FormFieldPassword,
} from "@/components/form";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { validateWithZod } from "@/lib/formik-zod";
import {
  requestOtpSchema,
  resetPasswordSchema,
  verifyOtpSchema,
  type RequestOtpValues,
  type ResetPasswordValues,
  type VerifyOtpValues,
} from "../schemas";

type ResetStep = "email" | "otp" | "password";

type ForgotPasswordFormProps = {
  onBackToSignIn: () => void;
};

const RESEND_COOLDOWN_SECONDS = 60;

export function ForgotPasswordForm({
  onBackToSignIn,
}: ForgotPasswordFormProps) {
  const [step, setStep] = useState<ResetStep>("email");
  const [email, setEmail] = useState("");
  const [verifiedOtp, setVerifiedOtp] = useState("");
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const requestOtpMutation = useMutation({
    mutationFn: async ({
      targetEmail,
    }: {
      targetEmail: string;
      isResend?: boolean;
    }) => {
      const { data, error } = await authClient.emailOtp.requestPasswordReset({
        email: targetEmail,
      });

      if (error) {
        throw new Error(error.message || "Failed to send verification code");
      }

      return data;
    },
    onMutate: ({ isResend }) => {
      const toastId = toast.loading(
        isResend ? "Resending verification code" : "Sending verification code",
        { description: "Delivering 6-digit OTP via Resend..." },
      );
      return { toastId };
    },
    onSuccess: (_data, { targetEmail, isResend }, context) => {
      toast.success(
        isResend ? "Verification code resent" : "Verification code sent",
        {
          id: context?.toastId,
          description: `Check ${targetEmail} for your 6-digit OTP.`,
        },
      );
    },
    onError: (error, _vars, context) => {
      toast.error("Could not send code", {
        id: context?.toastId,
        description:
          error instanceof Error
            ? error.message
            : "Failed to send verification code",
      });
    },
  });

  const verifyOtpMutation = useMutation({
    mutationFn: async ({
      targetEmail,
      otp,
    }: {
      targetEmail: string;
      otp: string;
    }) => {
      const { data, error } = await authClient.emailOtp.checkVerificationOtp({
        email: targetEmail,
        type: "forget-password",
        otp,
      });

      if (error) {
        throw new Error(
          error.message || "Invalid or expired verification code",
        );
      }

      return data;
    },
    onMutate: () => {
      const toastId = toast.loading("Verifying code", {
        description: "Checking your 6-digit OTP...",
      });
      return { toastId };
    },
    onSuccess: (_data, _vars, context) => {
      toast.success("Code verified", {
        id: context?.toastId,
        description: "Enter your new password to complete the reset.",
      });
    },
    onError: (error, _vars, context) => {
      toast.error("Verification failed", {
        id: context?.toastId,
        description:
          error instanceof Error
            ? error.message
            : "Invalid or expired verification code",
      });
    },
  });

  const resetPasswordMutation = useMutation({
    mutationFn: async ({
      targetEmail,
      otp,
      password,
    }: {
      targetEmail: string;
      otp: string;
      password: string;
    }) => {
      const { data, error } = await authClient.emailOtp.resetPassword({
        email: targetEmail,
        otp,
        password,
      });

      if (error) {
        throw new Error(error.message || "Failed to reset password");
      }

      return data;
    },
    onMutate: () => {
      const toastId = toast.loading("Updating password", {
        description: "Saving your new credentials...",
      });
      return { toastId };
    },
    onSuccess: (_data, _vars, context) => {
      toast.success("Password updated", {
        id: context?.toastId,
        description: "Sign in with your new password.",
      });
    },
    onError: (error, _vars, context) => {
      toast.error("Password reset failed", {
        id: context?.toastId,
        description:
          error instanceof Error ? error.message : "Failed to reset password",
      });
    },
  });

  const handleVerifyOtp = async (otp: string) => {
    if (verifyOtpMutation.isPending) return;
    try {
      await verifyOtpMutation.mutateAsync({
        targetEmail: email,
        otp,
      });
      setVerifiedOtp(otp);
      setStep("password");
    } catch {
      // Error surfaced via Sonner toast update
    }
  };

  const handleResendOtp = async () => {
    if (cooldown > 0 || requestOtpMutation.isPending) return;
    try {
      await requestOtpMutation.mutateAsync({
        targetEmail: email,
        isResend: true,
      });
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch {
      // Error surfaced via Sonner toast update
    }
  };

  const stepNumber = step === "email" ? 1 : step === "otp" ? 2 : 3;

  return (
    <div className="w-full space-y-8">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={
              step === "email"
                ? onBackToSignIn
                : () => setStep(step === "password" ? "otp" : "email")
            }
            className="text-muted-foreground hover:text-foreground focus-visible:text-foreground inline-flex cursor-pointer items-center gap-2 text-xs font-medium transition-colors duration-150 focus-visible:outline-none"
          >
            <ArrowLeft size={14} strokeWidth={1.5} />
            {step === "email" ? "Back to sign in" : "Previous step"}
          </button>

          <span className="text-muted-foreground font-mono text-xs tabular-nums">
            Step {stepNumber} of 3
          </span>
        </div>

        <header className="space-y-2">
          <h1 className="text-foreground text-2xl leading-tight font-medium tracking-tight sm:text-[1.75rem]">
            {step === "email"
              ? "Reset password"
              : step === "otp"
                ? "Enter verification code"
                : "Set new password"}
          </h1>
          <p className="text-muted-foreground text-sm leading-relaxed">
            {step === "email" ? (
              "Enter your admin email to receive a 6-digit verification code via Resend."
            ) : step === "otp" ? (
              <>
                We sent a 6-digit code to{" "}
                <span className="text-foreground font-mono">{email}</span>. The
                code expires in 5 minutes.
              </>
            ) : (
              "Choose a new password with at least 8 characters."
            )}
          </p>
        </header>
      </div>

      {step === "email" && (
        <Formik<RequestOtpValues>
          key="step-email"
          initialValues={{ email }}
          validate={validateWithZod(requestOtpSchema)}
          onSubmit={async (values) => {
            try {
              await requestOtpMutation.mutateAsync({
                targetEmail: values.email,
              });
              setEmail(values.email);
              setCooldown(RESEND_COOLDOWN_SECONDS);
              setStep("otp");
            } catch {
              // Error surfaced via Sonner toast update
            }
          }}
        >
          {({ isSubmitting }) => {
            const busy = isSubmitting || requestOtpMutation.isPending;

            return (
              <Form noValidate className="space-y-5">
                <FormFieldInput
                  name="email"
                  label="Email"
                  type="email"
                  autoComplete="email"
                  placeholder="Enter your email"
                  disabled={busy}
                />

                <Button type="submit" className="w-full" disabled={busy}>
                  {busy ? (
                    <>
                      <Loader2
                        size={16}
                        strokeWidth={1.75}
                        className="animate-spin"
                      />
                      Sending code
                    </>
                  ) : (
                    <>
                      Send verification code
                      <ArrowRight size={16} strokeWidth={1.75} />
                    </>
                  )}
                </Button>
              </Form>
            );
          }}
        </Formik>
      )}

      {step === "otp" && (
        <Formik<VerifyOtpValues>
          key="step-otp"
          initialValues={{ otp: "" }}
          validate={validateWithZod(verifyOtpSchema)}
          onSubmit={async (values) => {
            await handleVerifyOtp(values.otp);
          }}
        >
          {({ values, isSubmitting }) => {
            const busy = isSubmitting || verifyOtpMutation.isPending;

            return (
              <Form noValidate className="space-y-6">
                <FormFieldOtp
                  name="otp"
                  label="6-digit code"
                  disabled={busy}
                  onComplete={(otp) => {
                    void handleVerifyOtp(otp);
                  }}
                />

                <Button
                  type="submit"
                  className="w-full"
                  disabled={busy || values.otp.length < 6}
                >
                  {busy ? (
                    <>
                      <Loader2
                        size={16}
                        strokeWidth={1.75}
                        className="animate-spin"
                      />
                      Verifying code
                    </>
                  ) : (
                    <>
                      Verify code
                      <ArrowRight size={16} strokeWidth={1.75} />
                    </>
                  )}
                </Button>

                <div className="border-border text-muted-foreground flex items-center justify-between border-t pt-5 text-xs">
                  <span>Did not receive the code?</span>
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={cooldown > 0 || requestOtpMutation.isPending}
                    className="text-foreground hover:text-primary disabled:text-muted-foreground inline-flex cursor-pointer items-center gap-1.5 font-mono transition-colors duration-150 disabled:cursor-not-allowed"
                  >
                    <RotateCw size={12} strokeWidth={1.5} />
                    {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
                  </button>
                </div>
              </Form>
            );
          }}
        </Formik>
      )}

      {step === "password" && (
        <Formik<ResetPasswordValues>
          key="step-password"
          initialValues={{ password: "", confirmPassword: "" }}
          validate={validateWithZod(resetPasswordSchema)}
          onSubmit={async (values) => {
            try {
              await resetPasswordMutation.mutateAsync({
                targetEmail: email,
                otp: verifiedOtp,
                password: values.password,
              });
              onBackToSignIn();
            } catch {
              // Error surfaced via Sonner toast update
            }
          }}
        >
          {({ isSubmitting }) => {
            const busy = isSubmitting || resetPasswordMutation.isPending;

            return (
              <Form noValidate className="space-y-5">
                <FormFieldPassword
                  name="password"
                  label="New password"
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
                  disabled={busy}
                />

                <FormFieldPassword
                  name="confirmPassword"
                  label="Confirm new password"
                  autoComplete="new-password"
                  placeholder="Repeat new password"
                  disabled={busy}
                />

                <Button type="submit" className="w-full" disabled={busy}>
                  {busy ? (
                    <>
                      <Loader2
                        size={16}
                        strokeWidth={1.75}
                        className="animate-spin"
                      />
                      Updating password
                    </>
                  ) : (
                    <>
                      Update password
                      <ArrowRight size={16} strokeWidth={1.75} />
                    </>
                  )}
                </Button>
              </Form>
            );
          }}
        </Formik>
      )}
    </div>
  );
}
