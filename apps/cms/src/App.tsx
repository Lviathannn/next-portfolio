import { useQuery } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { api } from "@/lib/api";

type HealthResponse = {
  status: string;
  service: string;
  timestamp: string;
};

export default function App() {
  const healthQuery = useQuery({
    queryKey: ["api-health"],
    queryFn: async () => {
      const { data } = await api.get<HealthResponse>("/health");
      return data;
    },
  });

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>Portfolio CMS</CardTitle>
          <CardDescription>
            Starter boilerplate connected to Hono, Drizzle, PostgreSQL, and
            BetterAuth.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="border-border flex items-center justify-between rounded-lg border px-4 py-3 text-sm">
            <span className="text-muted-foreground">API Status</span>
            <span className="font-mono text-xs">
              {healthQuery.isPending
                ? "Checking..."
                : healthQuery.isError
                  ? "Offline (start apps/api)"
                  : `${healthQuery.data.status} · ${healthQuery.data.service}`}
            </span>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => healthQuery.refetch()}
            disabled={healthQuery.isFetching}
          >
            <RefreshCw className="size-3.5" />
            Recheck API
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
