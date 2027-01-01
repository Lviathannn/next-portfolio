import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { env } from "./env.js";
import { auth } from "./lib/auth.js";
import {
  attachSession,
  requireAuth,
  type AppVariables,
} from "./middleware/auth.js";
import { landingPageRoutes } from "./routes/landing-page.js";
import { mediaRoutes } from "./routes/media.js";
import { projectsRoutes } from "./routes/projects.js";
import { publicRoutes } from "./routes/public.js";
import { skillsRoutes } from "./routes/skills.js";
import { terminalRoutes } from "./routes/terminal.js";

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

app.get("/", (c) => {
  return c.json({
    status: "ok",
    service: "@portfolio/api",
  });
});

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
export default app;
