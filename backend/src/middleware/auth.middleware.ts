import type { MiddlewareHandler } from "hono";
import { unauthorized } from "../lib/http-error";
import { verifyAccessToken } from "../lib/jwt";
import type { AppEnv } from "../types/hono";

/** Protects clinic-data routes: 401s on a missing/invalid/expired access JWT, no silent fallback. */
export const requireAuth: MiddlewareHandler<AppEnv> = async (c, next) => {
  const header = c.req.header("Authorization");
  if (!header?.startsWith("Bearer ")) {
    throw unauthorized("Missing access token");
  }

  const token = header.slice("Bearer ".length);
  try {
    const payload = await verifyAccessToken(token);
    c.set("userId", Number(payload.sub));
    c.set("role", payload.role);
  } catch {
    throw unauthorized("Invalid or expired access token");
  }

  await next();
};
