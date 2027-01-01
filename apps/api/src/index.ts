import "dotenv/config";
import { serve } from "@hono/node-server";
import { app } from "./app";
import { env } from "./env";

if (!process.env.VERCEL) {
  serve(
    {
      fetch: app.fetch,
      port: env.PORT,
    },
    (info) => {
      console.log(`API running at http://localhost:${info.port}`);
    },
  );
}

export default app;
