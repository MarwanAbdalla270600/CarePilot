import { Hono } from "hono";
import { requireAuth } from "../../middleware/auth.middleware";
import type { AppEnv } from "../../types/hono";
import * as authController from "./controller";

export const authRoutes = new Hono<AppEnv>()
  .post("/login", authController.login)
  .post("/refresh", authController.refresh)
  .post("/logout", authController.logout)
  .get("/me", requireAuth, authController.me);
