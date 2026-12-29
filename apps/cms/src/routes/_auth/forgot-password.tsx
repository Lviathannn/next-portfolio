import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ForgotPasswordForm } from "@/features/auth/components/ForgotPasswordForm";

export const Route = createFileRoute("/_auth/forgot-password")({
  component: ForgotPasswordRoute,
});

function ForgotPasswordRoute() {
  const navigate = useNavigate();

  return (
    <ForgotPasswordForm
      onBackToSignIn={() => {
        void navigate({ to: "/login" });
      }}
    />
  );
}
