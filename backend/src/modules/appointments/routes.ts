import { Hono } from "hono";
import { requireAuth } from "../../middleware/auth.middleware";
import type { AppEnv } from "../../types/hono";
import * as appointmentsController from "./controller";

export const appointmentsRoutes = new Hono<AppEnv>()
  .use("*", requireAuth)
  .get("/", appointmentsController.list)
  .post("/", appointmentsController.create)
  .get("/:id", appointmentsController.getById)
  .put("/:id", appointmentsController.update)
  .delete("/:id", appointmentsController.remove);
