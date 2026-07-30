import { Hono } from "hono";
import { requireAuth } from "../../middleware/auth.middleware";
import type { AppEnv } from "../../types/hono";
import * as patientsController from "./controller";

export const patientsRoutes = new Hono<AppEnv>()
  .use("*", requireAuth)
  .get("/", patientsController.list)
  .post("/", patientsController.create)
  .get("/:id", patientsController.getById)
  .put("/:id", patientsController.update)
  .delete("/:id", patientsController.remove);
