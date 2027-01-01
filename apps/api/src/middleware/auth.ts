import type { MiddlewareHandler } from "hono";
import { auth, type AuthSession } from "../lib/auth.js";

export type AppVariables = {
  user: AuthSession["user"] | null;
  session: AuthSession["session"] | null;
};

export const attachSession: MiddlewareHandler<{
  Variables: AppVariables;
}> = async (c, next) => {
  const session = await auth.api.getSession({
    headers: new Headers(c.req.header()),
  });

  c.set("user", session?.user ?? null);
  c.set("session", session?.session ?? null);

  await next();
};

export const requireAuth: MiddlewareHandler<{
  Variables: AppVariables;
}> = async (c, next) => {
  const user = c.get("user");

  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  await next();
};
