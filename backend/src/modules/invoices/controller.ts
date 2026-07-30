import type { Context } from "hono";
import { badRequest } from "../../lib/http-error";
import { paginate, parsePagination } from "../../lib/pagination";
import { ok } from "../../lib/response";
import type { AppEnv } from "../../types/hono";
import * as invoicesService from "./service";
import {
  invoiceInputSchema,
  listInvoicesQuerySchema,
  updateInvoiceSchema,
  updateInvoiceStatusSchema,
} from "./schema";

function parseId(c: Context<AppEnv>): number {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id) || id <= 0) throw badRequest("Invalid invoice id");
  return id;
}

function currentMonthRange(): { dateFrom: string; dateTo: string } {
  const now = new Date();
  const dateFrom = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
  const dateTo = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().slice(0, 10);
  return { dateFrom, dateTo };
}

export async function list(c: Context<AppEnv>) {
  const query = listInvoicesQuerySchema.parse(c.req.query());
  const pagination = parsePagination(c.req.query());
  const { items, total } = await invoicesService.list(query, pagination);
  return c.json(ok(paginate(items, total, pagination)));
}

export async function getById(c: Context<AppEnv>) {
  const invoice = await invoicesService.getById(parseId(c));
  return c.json(ok(invoice));
}

export async function create(c: Context<AppEnv>) {
  const body = invoiceInputSchema.parse(await c.req.json());
  const invoice = await invoicesService.create(body);
  return c.json(ok(invoice), 201);
}

export async function update(c: Context<AppEnv>) {
  const body = updateInvoiceSchema.parse(await c.req.json());
  const invoice = await invoicesService.update(parseId(c), body);
  return c.json(ok(invoice));
}

export async function updateStatus(c: Context<AppEnv>) {
  const body = updateInvoiceStatusSchema.parse(await c.req.json());
  const invoice = await invoicesService.updateStatus(parseId(c), body);
  return c.json(ok(invoice));
}

export async function remove(c: Context<AppEnv>) {
  await invoicesService.remove(parseId(c));
  return c.json(ok(null));
}

export async function getSummary(c: Context<AppEnv>) {
  const { dateFrom, dateTo } = currentMonthRange();
  const summary = await invoicesService.getSummary(dateFrom, dateTo);
  return c.json(ok(summary));
}
