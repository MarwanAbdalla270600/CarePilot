import type { Context } from "hono";
import { ok } from "../../lib/response";
import type { AppEnv } from "../../types/hono";
import * as dashboardService from "./service";

export async function getSummary(c: Context<AppEnv>) {
  return c.json(ok(await dashboardService.getSummary()));
}

export async function getRevenueLast7Days(c: Context<AppEnv>) {
  return c.json(ok(await dashboardService.getRevenueLast7Days()));
}

export async function getAppointmentStatusDistribution(c: Context<AppEnv>) {
  return c.json(ok(await dashboardService.getAppointmentStatusDistribution()));
}

export async function getLatestAppointments(c: Context<AppEnv>) {
  const limit = Math.min(20, Math.max(1, Number(c.req.query("limit") ?? 5)));
  return c.json(ok(await dashboardService.getLatestAppointments(limit)));
}
