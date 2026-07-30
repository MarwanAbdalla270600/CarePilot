import { Hono } from "hono";
import { requireAuth } from "../../middleware/auth.middleware";
import type { AppEnv } from "../../types/hono";
import * as prescriptionsController from "./controller";

export const prescriptionsRoutes = new Hono<AppEnv>()
  .use("*", requireAuth)
  .get("/", prescriptionsController.list)
  .post("/", prescriptionsController.create)
  .get("/:id", prescriptionsController.getById)
  .put("/:id", prescriptionsController.update)
  .delete("/:id", prescriptionsController.remove);
