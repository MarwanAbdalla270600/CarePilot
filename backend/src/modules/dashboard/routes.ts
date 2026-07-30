import { Hono } from "hono";
import { requireAuth } from "../../middleware/auth.middleware";
import type { AppEnv } from "../../types/hono";
import * as dashboardController from "./controller";

export const dashboardRoutes = new Hono<AppEnv>()
  .use("*", requireAuth)
  .get("/summary", dashboardController.getSummary)
  .get("/revenue-last-7-days", dashboardController.getRevenueLast7Days)
  .get("/appointment-status-distribution", dashboardController.getAppointmentStatusDistribution)
  .get("/latest-appointments", dashboardController.getLatestAppointments);
