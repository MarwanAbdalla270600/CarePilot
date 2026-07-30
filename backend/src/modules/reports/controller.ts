import type { Context } from "hono";
import type { AppEnv } from "../../types/hono";
import { ok } from "../../lib/response";
import * as reportsService from "./service";
import { dateRangeQuerySchema } from "./schema";

function parseRange(c: Context<AppEnv>) {
  return dateRangeQuerySchema.parse(c.req.query());
}

export async function getSummary(c: Context<AppEnv>) {
  const { dateFrom, dateTo } = parseRange(c);
  return c.json(ok(await reportsService.getSummary(dateFrom, dateTo)));
}

export async function getDailyRevenue(c: Context<AppEnv>) {
  const { dateFrom, dateTo } = parseRange(c);
  return c.json(ok(await reportsService.getDailyRevenue(dateFrom, dateTo)));
}

export async function getNewVsReturning(c: Context<AppEnv>) {
  const { dateFrom, dateTo } = parseRange(c);
  return c.json(ok(await reportsService.getNewVsReturning(dateFrom, dateTo)));
}

export async function getPaymentMethodBreakdown(c: Context<AppEnv>) {
  const { dateFrom, dateTo } = parseRange(c);
  return c.json(ok(await reportsService.getPaymentMethodBreakdown(dateFrom, dateTo)));
}

export async function getBusiestHours(c: Context<AppEnv>) {
  const { dateFrom, dateTo } = parseRange(c);
  return c.json(ok(await reportsService.getBusiestHours(dateFrom, dateTo)));
}
