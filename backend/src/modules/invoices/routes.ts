import { Hono } from "hono";
import { requireAuth } from "../../middleware/auth.middleware";
import type { AppEnv } from "../../types/hono";
import * as invoicesController from "./controller";

export const invoicesRoutes = new Hono<AppEnv>()
  .use("*", requireAuth)
  .get("/", invoicesController.list)
  .post("/", invoicesController.create)
  .get("/summary", invoicesController.getSummary)
  .get("/:id", invoicesController.getById)
  .put("/:id", invoicesController.update)
  .patch("/:id/status", invoicesController.updateStatus)
  .delete("/:id", invoicesController.remove);
