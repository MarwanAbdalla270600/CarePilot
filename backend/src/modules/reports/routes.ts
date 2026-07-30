import { Hono } from "hono";
import { requireAuth } from "../../middleware/auth.middleware";
import type { AppEnv } from "../../types/hono";
import * as reportsController from "./controller";

export const reportsRoutes = new Hono<AppEnv>()
  .use("*", requireAuth)
  .get("/summary", reportsController.getSummary)
  .get("/daily-revenue", reportsController.getDailyRevenue)
  .get("/new-vs-returning", reportsController.getNewVsReturning)
  .get("/payment-methods", reportsController.getPaymentMethodBreakdown)
  .get("/busiest-hours", reportsController.getBusiestHours);
