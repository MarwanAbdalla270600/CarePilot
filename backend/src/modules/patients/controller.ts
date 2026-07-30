import type { Context } from "hono";
import { badRequest } from "../../lib/http-error";
import { paginate, parsePagination } from "../../lib/pagination";
import { ok } from "../../lib/response";
import type { AppEnv } from "../../types/hono";
import * as patientsService from "./service";
import { listPatientsQuerySchema, patientInputSchema, updatePatientSchema } from "./schema";

function parseId(c: Context<AppEnv>): number {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id) || id <= 0) throw badRequest("Invalid patient id");
  return id;
}

export async function list(c: Context<AppEnv>) {
  const query = listPatientsQuerySchema.parse(c.req.query());
  const pagination = parsePagination(c.req.query());
  const { items, total } = await patientsService.list(query, pagination);
  return c.json(ok(paginate(items, total, pagination)));
}

export async function getById(c: Context<AppEnv>) {
  const patient = await patientsService.getById(parseId(c));
  return c.json(ok(patient));
}

export async function create(c: Context<AppEnv>) {
  const body = patientInputSchema.parse(await c.req.json());
  const patient = await patientsService.create(body);
  return c.json(ok(patient), 201);
}

export async function update(c: Context<AppEnv>) {
  const body = updatePatientSchema.parse(await c.req.json());
  const patient = await patientsService.update(parseId(c), body);
  return c.json(ok(patient));
}

export async function remove(c: Context<AppEnv>) {
  await patientsService.remove(parseId(c));
  return c.json(ok(null));
}
