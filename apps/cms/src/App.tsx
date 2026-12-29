import { useMutation } from "@tanstack/react-query";
import { Loader2, LogOut } from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/BrandLogo";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AuthPage } from "@/features/auth/pages/AuthPage";
import { authClient } from "@/lib/auth-client";

export default function App() {
  const { data: session, isPending } = authClient.useSession();

  const signOutMutation = useMutation({
    mutationFn: async () => {
      const { error } = await authClient.signOut();
      if (error) {
        throw new Error(error.message || "Failed to sign out");
      }
    },
    onMutate: () => {
      const toastId = toast.loading("Signing out", {
        description: "Ending your active session...",
      });
      return { toastId };
    },
    onSuccess: (_data, _vars, context) => {
      toast.success("Signed out", {
        id: context?.toastId,
        description: "You have been logged out safely.",
      });
    },
    onError: (error, _vars, context) => {
      toast.error("Sign out failed", {
        id: context?.toastId,
        description:
          error instanceof Error ? error.message : "Please try again",
      });
    },
  });

  if (isPending) {
    return (
      <main className="bg-background flex min-h-screen flex-col items-center justify-center gap-4 p-6">
        <BrandLogo label="CMS" />
        <div className="text-muted-foreground inline-flex items-center gap-2 font-mono text-xs">
          <Loader2 size={14} strokeWidth={1.5} className="animate-spin" />
          Checking session
        </div>
      </main>
    );
  }

  if (!session) {
    return <AuthPage />;
  }

  return (
    <div className="bg-background text-foreground min-h-screen">
      <header className="border-border border-b">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
          <BrandLogo label="CMS" />

          <div className="flex items-center gap-4">
            <span className="text-muted-foreground hidden font-mono text-xs sm:inline">
              {session.user.email}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={signOutMutation.isPending}
              onClick={() => signOutMutation.mutate()}
            >
              {signOutMutation.isPending ? (
                <Loader2 size={14} strokeWidth={1.5} className="animate-spin" />
              ) : (
                <LogOut size={14} strokeWidth={1.5} />
              )}
              Sign out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-12">
        <Card>
          <CardHeader>
            <CardTitle>Signed in as {session.user.name}</CardTitle>
            <CardDescription>
              Authentication is active. Content modules (Projects, Skills,
              Experience) can be added here next.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="border-border grid grid-cols-1 gap-4 border-t pt-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground text-xs">Account email</dt>
                <dd className="text-foreground mt-1 font-mono text-xs">
                  {session.user.email}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground text-xs">User ID</dt>
                <dd className="text-muted-foreground mt-1 font-mono text-xs">
                  {session.user.id}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
