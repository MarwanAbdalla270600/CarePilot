import { Hono } from "hono";
import { requireAuth } from "../../middleware/auth.middleware";
import type { AppEnv } from "../../types/hono";
import * as settingsController from "./controller";

export const settingsRoutes = new Hono<AppEnv>()
  .use("*", requireAuth)
  .get("/", settingsController.getSettings)
  .put("/", settingsController.updateSettings)
  .post("/reset-all-data", settingsController.resetAllData);
