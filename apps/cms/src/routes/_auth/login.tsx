import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { SignInForm } from "@/features/auth/components/SignInForm";
import { sessionQueryKey, sessionQueryOptions } from "@/lib/session-query";

const loginSearchSchema = z.object({
  redirect: z.string().optional(),
});

export const Route = createFileRoute("/_auth/login")({
  validateSearch: loginSearchSchema,
  component: LoginRoute,
});

function LoginRoute() {
  const { queryClient } = Route.useRouteContext();
  const { redirect: redirectTo } = Route.useSearch();
  const navigate = useNavigate();

  return (
    <SignInForm
      onSwitchToForgot={() => {
        void navigate({ to: "/forgot-password" });
      }}
      onSignedIn={async () => {
        queryClient.removeQueries({ queryKey: sessionQueryKey });
        await queryClient.fetchQuery(sessionQueryOptions);

        const target =
          redirectTo &&
          redirectTo.startsWith("/") &&
          !redirectTo.startsWith("/login") &&
          !redirectTo.startsWith("/forgot-password")
            ? redirectTo
            : "/";

        await navigate({ to: target as "/", replace: true });
      }}
    />
  );
}
