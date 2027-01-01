import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { env } from "./env";
import { auth } from "./lib/auth";
import {
  attachSession,
  requireAuth,
  type AppVariables,
} from "./middleware/auth";
import { landingPageRoutes } from "./routes/landing-page";
import { mediaRoutes } from "./routes/media";
import { projectsRoutes } from "./routes/projects";
import { publicRoutes } from "./routes/public";
import { skillsRoutes } from "./routes/skills";
import { terminalRoutes } from "./routes/terminal";

const allowedOrigins = env.CORS_ORIGIN.split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

export const app = new Hono<{ Variables: AppVariables }>();

app.use("*", logger());
app.use(
  "*",
  cors({
    origin: allowedOrigins,
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    credentials: true,
  }),
);

app.get("/health", (c) => {
  return c.json({
    status: "ok",
    service: "@portfolio/api",
    timestamp: new Date().toISOString(),
  });
});

// Public read-only portfolio API (no session required)
app.route("/api/public", publicRoutes);

app.on(["POST", "GET"], "/api/auth/*", (c) => {
  return auth.handler(c.req.raw);
});

app.use("/api/*", attachSession);

app.get("/api/me", requireAuth, (c) => {
  return c.json({
    user: c.get("user"),
    session: c.get("session"),
  });
});

app.route("/api/landing-page", landingPageRoutes);
app.route("/api/media", mediaRoutes);
app.route("/api/projects", projectsRoutes);
app.route("/api/skills", skillsRoutes);
app.route("/api/terminal", terminalRoutes);

export type AppType = typeof app;
