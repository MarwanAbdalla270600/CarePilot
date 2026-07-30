import type { Context } from "hono";
import { badRequest } from "../../lib/http-error";
import { paginate, parsePagination } from "../../lib/pagination";
import { ok } from "../../lib/response";
import type { AppEnv } from "../../types/hono";
import * as prescriptionsService from "./service";
import { listPrescriptionsQuerySchema, prescriptionInputSchema, updatePrescriptionSchema } from "./schema";

function parseId(c: Context<AppEnv>): number {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id) || id <= 0) throw badRequest("Invalid prescription id");
  return id;
}

export async function list(c: Context<AppEnv>) {
  const query = listPrescriptionsQuerySchema.parse(c.req.query());
  const pagination = parsePagination(c.req.query());
  const { items, total } = await prescriptionsService.list(query, pagination);
  return c.json(ok(paginate(items, total, pagination)));
}

export async function getById(c: Context<AppEnv>) {
  const prescription = await prescriptionsService.getById(parseId(c));
  return c.json(ok(prescription));
}

export async function create(c: Context<AppEnv>) {
  const body = prescriptionInputSchema.parse(await c.req.json());
  const prescription = await prescriptionsService.create(body);
  return c.json(ok(prescription), 201);
}

export async function update(c: Context<AppEnv>) {
  const body = updatePrescriptionSchema.parse(await c.req.json());
  const prescription = await prescriptionsService.update(parseId(c), body);
  return c.json(ok(prescription));
}

export async function remove(c: Context<AppEnv>) {
  await prescriptionsService.remove(parseId(c));
  return c.json(ok(null));
}
